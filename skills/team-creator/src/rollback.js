/**
 * 回滚器
 * 
 * 创建备份并在失败时回滚
 * 支持：选择性恢复、增量备份、元数据管理
 */

const fs = require('fs-extra');
const path = require('path');
const crypto = require('crypto');
const { ErrorHandler, ErrorCodes } = require('./error-handler');
const { Logger, LogLevel } = require('./logger');

class Rollback {
  constructor(options = {}) {
    this.backupDir = path.join(
      process.env.OPENCLAW_WORKSPACE || '/home/admin/.openclaw/workspace',
      '.backups/team-creator'
    );
    
    // 支持测试环境覆盖
    if (process.env.TEST_BACKUP_DIR) {
      this.backupDir = process.env.TEST_BACKUP_DIR;
    }
    
    this.errorHandler = new ErrorHandler({ verbose: options.verbose });
    this.logger = new Logger({ 
      verbose: options.verbose,
      level: options.verbose ? LogLevel.DEBUG : LogLevel.INFO
    });
    
    // 增量备份配置
    this.incrementalEnabled = options.incremental !== false;
    this.lastBackupHash = null;
  }

  /**
   * 创建备份
   */
  async createBackup(options = {}) {
    const {
      tag = null,
      description = null,
      configOnly = false,
      agentsOnly = false,
      incremental = this.incrementalEnabled
    } = options;
    
    this.logger.startOperation('创建备份', { 
      backupDir: this.backupDir,
      tag,
      incremental 
    });
    
    try {
      const timestamp = Date.now();
      const backupId = tag ? `backup-${tag}-${timestamp}` : `backup-${timestamp}`;
      const backupPath = path.join(this.backupDir, backupId);
      
      this.logger.debug(`创建备份目录：${backupPath}`);
      await fs.ensureDir(backupPath);
      
      const metadata = {
        backupId,
        timestamp,
        createdAt: new Date().toISOString(),
        tag: tag || null,
        description: description || null,
        type: 'full',
        incremental: false,
        parentBackup: null,
        changes: []
      };
      
      // 增量备份：比较与上次备份的差异
      if (incremental) {
        const lastBackup = await this.getLastBackup();
        if (lastBackup && lastBackup.backupId) {
          try {
            const changes = await this.detectChanges(lastBackup);
            if (changes.length > 0) {
              metadata.type = 'incremental';
              metadata.incremental = true;
              metadata.parentBackup = lastBackup.backupId;
              metadata.changes = changes;
              this.logger.info(`增量备份：检测到 ${changes.length} 个变更`);
            }
          } catch (err) {
            this.logger.warn('增量检测失败，使用完整备份', err.message);
            metadata.type = 'full';
          }
        } else {
          this.logger.debug('无父备份，使用完整备份');
          metadata.type = 'full';
        }
      }
      
      // 备份 openclaw.json（除非只备份 agents）
      if (!agentsOnly) {
        const configPath = path.join(process.env.HOME, '.openclaw/openclaw.json');
        if (await fs.pathExists(configPath)) {
          this.logger.debug('备份 openclaw.json...');
          await fs.copy(configPath, path.join(backupPath, 'openclaw.json'));
          this.logger.debug('✅ openclaw.json 备份完成');
          metadata.configBackedUp = true;
        } else {
          this.logger.warn('⚠️  openclaw.json 不存在，跳过备份');
          metadata.configBackedUp = false;
        }
      }
      
      // 备份 agents 目录（除非只备份配置）
      if (!configOnly) {
        const agentsDir = path.join(
          process.env.OPENCLAW_WORKSPACE || '/home/admin/.openclaw/workspace',
          'agents'
        );
        
        if (await fs.pathExists(agentsDir)) {
          this.logger.debug('备份 agents 目录...');
          const agents = await fs.readdir(agentsDir);
          
          // 增量备份：只备份变更的 Agent
          if (metadata.type === 'incremental') {
            const changedAgents = metadata.changes
              .filter(c => c.type === 'agent_modified' || c.type === 'agent_added')
              .map(c => c.agentId);
            
            for (const agent of changedAgents) {
              const agentSrc = path.join(agentsDir, agent);
              const agentDst = path.join(backupPath, 'agents', agent);
              await fs.copy(agentSrc, agentDst);
              this.logger.debug(`✅ 增量备份：${agent}`);
            }
            
            metadata.agentsBackedUp = changedAgents;
            this.logger.info(`增量备份完成：${changedAgents.length} 个 Agent`);
          } else {
            // 完整备份
            await fs.writeFile(
              path.join(backupPath, 'agents-list.json'),
              JSON.stringify(agents, null, 2)
            );
            metadata.agentsCount = agents.length;
            metadata.agentsBackedUp = agents;
            this.logger.debug(`✅ agents 列表备份完成 (${agents.length} 个 Agent)`);
          }
        } else {
          this.logger.warn('⚠️  agents 目录不存在，跳过备份');
          metadata.agentsBackedUp = false;
        }
      }
      
      // 计算备份哈希（用于增量比较）
      metadata.hash = await this.calculateBackupHash(backupPath);
      
      // 保存备份元数据
      await fs.writeFile(
        path.join(backupPath, 'metadata.json'),
        JSON.stringify(metadata, null, 2)
      );
      
      // 更新索引文件
      await this.updateIndex(metadata);
      
      this.logger.complete('创建备份');
      this.logger.success(`备份 ID: ${backupId} (${metadata.type})`);
      
      if (tag) {
        this.logger.info(`标签：${tag}`);
      }
      if (description) {
        this.logger.info(`描述：${description}`);
      }
      
      return backupId;
      
    } catch (error) {
      this.logger.error('备份创建失败', error.message);
      throw this.errorHandler.createError('BACKUP_CREATE_ERROR', {
        backupDir: this.backupDir,
        originalError: error.message
      }, error);
    }
  }

  /**
   * 检测变更（用于增量备份）
   */
  async detectChanges(lastBackup) {
    const changes = [];
    const agentsDir = path.join(
      process.env.OPENCLAW_WORKSPACE || '/home/admin/.openclaw/workspace',
      'agents'
    );
    
    if (!await fs.pathExists(agentsDir)) {
      return changes;
    }
    
    const currentAgents = await fs.readdir(agentsDir);
    const lastBackupPath = path.join(this.backupDir, lastBackup.backupId);
    const lastMetadata = await fs.readJson(path.join(lastBackupPath, 'metadata.json'));
    const lastAgents = lastMetadata.agentsBackedUp || [];
    
    // 检测新增的 Agent
    for (const agent of currentAgents) {
      if (!lastAgents.includes(agent)) {
        changes.push({ type: 'agent_added', agentId: agent, timestamp: Date.now() });
      }
    }
    
    // 检测删除的 Agent
    for (const agent of lastAgents) {
      if (!currentAgents.includes(agent)) {
        changes.push({ type: 'agent_removed', agentId: agent, timestamp: Date.now() });
      }
    }
    
    // 检测修改的 Agent（通过文件修改时间）
    for (const agent of currentAgents) {
      if (lastAgents.includes(agent)) {
        const agentPath = path.join(agentsDir, agent);
        const files = await this.getAgentFiles(agentPath);
        
        for (const file of files) {
          const stat = await fs.stat(file);
          if (stat.mtimeMs > lastBackup.timestamp) {
            changes.push({ 
              type: 'agent_modified', 
              agentId: agent,
              file: path.relative(agentPath, file),
              timestamp: stat.mtimeMs
            });
            break; // 一个 Agent 有一个变更就够
          }
        }
      }
    }
    
    return changes;
  }

  /**
   * 获取 Agent 所有文件
   */
  async getAgentFiles(dir) {
    const files = [];
    
    async function walk(currentDir) {
      const entries = await fs.readdir(currentDir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(currentDir, entry.name);
        if (entry.isDirectory()) {
          await walk(fullPath);
        } else {
          files.push(fullPath);
        }
      }
    }
    
    await walk(dir);
    return files;
  }

  /**
   * 计算备份哈希
   */
  async calculateBackupHash(backupPath) {
    const hash = crypto.createHash('sha256');
    
    const metadataPath = path.join(backupPath, 'metadata.json');
    if (await fs.pathExists(metadataPath)) {
      const content = await fs.readFile(metadataPath, 'utf8');
      hash.update(content);
    }
    
    const configPath = path.join(backupPath, 'openclaw.json');
    if (await fs.pathExists(configPath)) {
      const content = await fs.readFile(configPath, 'utf8');
      hash.update(content);
    }
    
    const agentsListPath = path.join(backupPath, 'agents-list.json');
    if (await fs.pathExists(agentsListPath)) {
      const content = await fs.readFile(agentsListPath, 'utf8');
      hash.update(content);
    }
    
    return hash.digest('hex').substring(0, 16);
  }

  /**
   * 更新索引文件
   */
  async updateIndex(metadata) {
    const indexPath = path.join(this.backupDir, 'index.json');
    let index = { backups: [], lastUpdate: new Date().toISOString() };
    
    if (await fs.pathExists(indexPath)) {
      index = await fs.readJson(indexPath);
    }
    
    // 添加新备份
    index.backups.push({
      backupId: metadata.backupId,
      timestamp: metadata.timestamp,
      createdAt: metadata.createdAt,
      tag: metadata.tag,
      description: metadata.description,
      type: metadata.type,
      parentBackup: metadata.parentBackup
    });
    
    // 按时间排序
    index.backups.sort((a, b) => a.timestamp - b.timestamp);
    
    await fs.writeJson(indexPath, index, { spaces: 2 });
  }

  /**
   * 获取最后一次备份
   */
  async getLastBackup() {
    const backups = await this.listBackupsDetailed();
    return backups.length > 0 ? backups[backups.length - 1] : null;
  }

  /**
   * 回滚到最后一次备份
   */
  async rollbackLast(options = {}) {
    this.logger.info('查找最近的备份...');
    
    const backups = await this.listBackups();
    
    if (backups.length === 0) {
      const error = this.errorHandler.createError('BACKUP_NOT_FOUND', {
        backupDir: this.backupDir,
        message: '没有找到备份，无法回滚'
      });
      this.logger.error('没有可用备份');
      throw error;
    }
    
    const lastBackup = backups[backups.length - 1];
    this.logger.info(`找到最近备份：${lastBackup}`);
    
    return this.rollback(lastBackup, options);
  }

  /**
   * 回滚到指定备份（支持选择性恢复）
   */
  async rollback(backupId, options = {}) {
    const {
      configOnly = false,
      agentsOnly = false,
      specificAgents = null // 指定恢复的 Agent 列表
    } = options;
    
    this.logger.startOperation('回滚操作', { 
      backupId, 
      mode: configOnly ? 'config-only' : agentsOnly ? 'agents-only' : 'full'
    });
    
    try {
      const backupPath = path.join(this.backupDir, backupId);
      
      if (!await fs.pathExists(backupPath)) {
        const error = this.errorHandler.createError('BACKUP_NOT_FOUND', {
          backupId,
          backupPath,
          message: `备份不存在：${backupId}`
        });
        this.logger.error(`备份不存在：${backupId}`);
        throw error;
      }
      
      // 读取备份元数据
      const metadataPath = path.join(backupPath, 'metadata.json');
      const metadata = await fs.readJson(metadataPath);
      
      this.logger.info(`备份创建时间：${metadata.createdAt}`);
      this.logger.info(`备份类型：${metadata.type}`);
      if (metadata.tag) {
        this.logger.info(`标签：${metadata.tag}`);
      }
      if (metadata.description) {
        this.logger.info(`描述：${metadata.description}`);
      }
      
      const rollbackResult = {
        backupId,
        timestamp: new Date().toISOString(),
        configRestored: false,
        agentsRestored: [],
        errors: []
      };
      
      // 恢复 openclaw.json（除非只恢复 agents）
      if (!agentsOnly && metadata.configBackedUp !== false) {
        const configPath = path.join(process.env.HOME, '.openclaw/openclaw.json');
        const backupConfig = path.join(backupPath, 'openclaw.json');
        
        if (await fs.pathExists(backupConfig)) {
          this.logger.info('恢复 openclaw.json...');
          await fs.copy(backupConfig, configPath);
          this.logger.success('✅ 已恢复 openclaw.json');
          rollbackResult.configRestored = true;
        } else {
          this.logger.warn('⚠️  备份中没有 openclaw.json，跳过恢复');
          rollbackResult.errors.push('openclaw.json 不存在');
        }
      }
      
      // 恢复 agents 目录（除非只恢复配置）
      if (!configOnly) {
        const agentsDir = path.join(
          process.env.OPENCLAW_WORKSPACE || '/home/admin/.openclaw/workspace',
          'agents'
        );
        
        if (metadata.type === 'incremental' && metadata.parentBackup) {
          // 增量备份需要先恢复父备份
          this.logger.info('增量备份，先恢复父备份...');
          await this.rollback(metadata.parentBackup, { agentsOnly: true });
        }
        
        if (specificAgents) {
          // 选择性恢复特定 Agent
          this.logger.info(`选择性恢复 ${specificAgents.length} 个 Agent...`);
          
          for (const agentId of specificAgents) {
            const agentBackup = path.join(backupPath, 'agents', agentId);
            const agentTarget = path.join(agentsDir, agentId);
            
            if (await fs.pathExists(agentBackup)) {
              this.logger.info(`恢复 Agent: ${agentId}`);
              await fs.copy(agentBackup, agentTarget);
              this.logger.success(`✅ ${agentId} 恢复完成`);
              rollbackResult.agentsRestored.push(agentId);
            } else if (metadata.agentsBackedUp?.includes(agentId)) {
              // 完整备份中的 Agent 需要从 agents-list.json 判断
              this.logger.warn(`⚠️  ${agentId} 在备份中但无独立目录，跳过`);
            } else {
              this.logger.warn(`⚠️  ${agentId} 不在备份中`);
              rollbackResult.errors.push(`Agent ${agentId} 不存在`);
            }
          }
        } else if (Array.isArray(metadata.agentsBackedUp)) {
          // 增量备份：恢复变更的 Agent
          this.logger.info(`恢复 ${metadata.agentsBackedUp.length} 个 Agent...`);
          
          for (const agentId of metadata.agentsBackedUp) {
            const agentBackup = path.join(backupPath, 'agents', agentId);
            const agentTarget = path.join(agentsDir, agentId);
            
            if (await fs.pathExists(agentBackup)) {
              await fs.copy(agentBackup, agentTarget);
              this.logger.debug(`✅ ${agentId} 恢复完成`);
              rollbackResult.agentsRestored.push(agentId);
            }
          }
          
          this.logger.success(`✅ 恢复 ${rollbackResult.agentsRestored.length} 个 Agent`);
        } else {
          this.logger.warn('⚠️  备份中没有 agents 数据，跳过恢复');
          rollbackResult.errors.push('agents 数据不存在');
        }
      }
      
      this.logger.complete('回滚操作');
      
      if (rollbackResult.agentsRestored.length > 0) {
        this.logger.info(`💡 提示：请重启 OpenClaw 使更改生效`);
      }
      
      return rollbackResult;
      
    } catch (error) {
      this.logger.error('回滚失败', error.message);
      if (error instanceof Error && error.message.includes('备份不存在')) {
        throw error;
      }
      throw this.errorHandler.createError('ROLLBACK_ERROR', {
        backupId,
        originalError: error.message
      }, error);
    }
  }

  /**
   * 列出所有备份
   */
  async listBackups() {
    this.logger.debug('扫描备份目录...');
    
    if (!await fs.pathExists(this.backupDir)) {
      this.logger.debug('备份目录不存在');
      return [];
    }
    
    const backups = await fs.readdir(this.backupDir);
    const validBackups = backups.filter(b => b.startsWith('backup-')).sort();
    
    this.logger.debug(`找到 ${validBackups.length} 个备份`);
    
    return validBackups;
  }

  /**
   * 列出备份详情
   */
  async listBackupsDetailed() {
    const backups = await this.listBackups();
    const details = [];
    
    for (const backupId of backups) {
      const backupPath = path.join(this.backupDir, backupId);
      const metadataPath = path.join(backupPath, 'metadata.json');
      
      if (await fs.pathExists(metadataPath)) {
        try {
          const metadata = await fs.readJson(metadataPath);
          details.push({
            backupId: metadata.backupId || backupId,
            type: metadata.type || 'full',
            createdAt: metadata.createdAt || '未知',
            timestamp: metadata.timestamp || 0,
            tag: metadata.tag || null,
            description: metadata.description || null,
            parentBackup: metadata.parentBackup || null,
            agentsCount: metadata.agentsCount || 0,
            agentsBackedUp: metadata.agentsBackedUp || null
          });
        } catch (err) {
          this.logger.debug(`读取备份 ${backupId} 元数据失败：${err.message}`);
          details.push({
            backupId,
            type: 'unknown',
            createdAt: '未知',
            timestamp: 0,
            tag: null,
            description: null,
            parentBackup: null,
            agentsCount: 0,
            agentsBackedUp: null
          });
        }
      } else {
        details.push({
          backupId,
          type: 'unknown',
          createdAt: '未知',
          timestamp: 0,
          tag: null,
          description: null,
          parentBackup: null,
          agentsCount: 0,
          agentsBackedUp: null
        });
      }
    }
    
    return details;
  }

  /**
   * 清理旧备份（保留最近 7 天）
   */
  async cleanup(oldDays = 7) {
    this.logger.info(`清理 ${oldDays} 天前的旧备份...`);
    
    const backups = await this.listBackups();
    const now = Date.now();
    const maxAge = oldDays * 24 * 60 * 60 * 1000;
    let deletedCount = 0;
    
    for (const backupId of backups) {
      const backupPath = path.join(this.backupDir, backupId);
      const metadataPath = path.join(backupPath, 'metadata.json');
      
      if (await fs.pathExists(metadataPath)) {
        const metadata = JSON.parse(await fs.readFile(metadataPath, 'utf8'));
        const age = now - metadata.timestamp;
        
        if (age > maxAge) {
          this.logger.debug(`删除旧备份：${backupId} (已 ${Math.round(age / (24 * 60 * 60 * 1000))} 天)`);
          await fs.remove(backupPath);
          deletedCount++;
          this.logger.success(`🗑️  已删除旧备份：${backupId}`);
        }
      }
    }
    
    this.logger.info(`清理完成，删除 ${deletedCount} 个旧备份`);
    return deletedCount;
  }
  
  /**
   * 获取备份统计信息
   */
  async getStats() {
    const backups = await this.listBackupsDetailed();
    const now = Date.now();
    
    const fullBackups = backups.filter(b => b.type === 'full');
    const incrementalBackups = backups.filter(b => b.type === 'incremental');
    
    return {
      total: backups.length,
      full: fullBackups.length,
      incremental: incrementalBackups.length,
      oldest: backups.length > 0 ? backups[0] : null,
      newest: backups.length > 0 ? backups[backups.length - 1] : null,
      totalSize: await this.calculateTotalSize(),
      retentionDays: 7
    };
  }

  /**
   * 计算总备份大小
   */
  async calculateTotalSize() {
    const backups = await this.listBackups();
    let totalSize = 0;
    
    for (const backupId of backups) {
      const backupPath = path.join(this.backupDir, backupId);
      const size = await this.getDirSize(backupPath);
      totalSize += size;
    }
    
    return this.formatSize(totalSize);
  }

  /**
   * 获取目录大小
   */
  async getDirSize(dir) {
    let size = 0;
    
    async function walk(currentDir) {
      const entries = await fs.readdir(currentDir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(currentDir, entry.name);
        if (entry.isDirectory()) {
          await walk(fullPath);
        } else {
          const stat = await fs.stat(fullPath);
          size += stat.size;
        }
      }
    }
    
    await walk(dir);
    return size;
  }

  /**
   * 格式化大小
   */
  formatSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
  }

  /**
   * 搜索备份（按标签、描述、时间）
   */
  async searchBackups(query) {
    const backups = await this.listBackupsDetailed();
    const results = [];
    
    const searchTerms = query.toLowerCase().split(' ');
    
    for (const backup of backups) {
      let match = false;
      
      // 搜索备份 ID
      if (backup.backupId.toLowerCase().includes(query.toLowerCase())) {
        match = true;
      }
      
      // 搜索标签
      if (backup.tag && backup.tag.toLowerCase().includes(query.toLowerCase())) {
        match = true;
      }
      
      // 搜索描述
      if (backup.description && backup.description.toLowerCase().includes(query.toLowerCase())) {
        match = true;
      }
      
      // 搜索时间（支持日期格式）
      if (backup.createdAt.includes(query)) {
        match = true;
      }
      
      if (match) {
        results.push(backup);
      }
    }
    
    this.logger.info(`搜索 "${query}"：找到 ${results.length} 个匹配`);
    return results;
  }

  /**
   * 按标签筛选备份
   */
  async filterByTag(tag) {
    const backups = await this.listBackupsDetailed();
    return backups.filter(b => b.tag === tag);
  }

  /**
   * 更新备份元数据（标签、描述）
   */
  async updateMetadata(backupId, updates) {
    const backupPath = path.join(this.backupDir, backupId);
    
    if (!await fs.pathExists(backupPath)) {
      throw this.errorHandler.createError('BACKUP_NOT_FOUND', { backupId });
    }
    
    const metadataPath = path.join(backupPath, 'metadata.json');
    const metadata = await fs.readJson(metadataPath);
    
    // 更新字段
    if (updates.tag !== undefined) {
      metadata.tag = updates.tag;
      this.logger.info(`更新标签：${updates.tag}`);
    }
    
    if (updates.description !== undefined) {
      metadata.description = updates.description;
      this.logger.info(`更新描述：${updates.description}`);
    }
    
    metadata.updatedAt = new Date().toISOString();
    
    await fs.writeJson(metadataPath, metadata, { spaces: 2 });
    await this.updateIndex(metadata);
    
    this.logger.success(`✅ 元数据已更新`);
    return metadata;
  }

  /**
   * 删除备份
   */
  async deleteBackup(backupId) {
    const backupPath = path.join(this.backupDir, backupId);
    
    if (!await fs.pathExists(backupPath)) {
      throw this.errorHandler.createError('BACKUP_NOT_FOUND', { backupId });
    }
    
    this.logger.info(`删除备份：${backupId}`);
    await fs.remove(backupPath);
    
    // 更新索引
    const indexPath = path.join(this.backupDir, 'index.json');
    if (await fs.pathExists(indexPath)) {
      const index = await fs.readJson(indexPath);
      index.backups = index.backups.filter(b => b.backupId !== backupId);
      await fs.writeJson(indexPath, index, { spaces: 2 });
    }
    
    this.logger.success(`✅ 已删除备份：${backupId}`);
    return true;
  }

  /**
   * 获取备份链（用于增量备份恢复）
   */
  async getBackupChain(backupId) {
    const chain = [];
    let currentId = backupId;
    
    while (currentId) {
      const backupPath = path.join(this.backupDir, currentId);
      if (!await fs.pathExists(backupPath)) {
        break;
      }
      
      const metadata = await fs.readJson(path.join(backupPath, 'metadata.json'));
      chain.push({
        backupId: metadata.backupId,
        type: metadata.type,
        createdAt: metadata.createdAt,
        tag: metadata.tag
      });
      
      currentId = metadata.parentBackup;
    }
    
    return chain.reverse(); // 从最早到最新
  }
}

module.exports = Rollback;
