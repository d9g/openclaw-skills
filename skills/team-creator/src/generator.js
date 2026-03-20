/**
 * 文件生成器 v2.0
 * 创建 Agent 目录结构和文件（完整版）
 */

const fs = require('fs-extra');
const path = require('path');
const Handlebars = require('handlebars');

class FileGenerator {
  constructor(templatesDir, openclawDir) {
    this.templatesDir = templatesDir;
    this.openclawDir = openclawDir;
    this.compiledTemplates = {};
    
    // 注册 Handlebars helpers
    Handlebars.registerHelper('json', function(context) {
      return JSON.stringify(context);
    });
  }

  /**
   * 生成 Agent 完整目录结构
   * @param {Object} agentConfig - Agent 配置
   * @param {string} workspaceDir - 工作空间目录
   * @returns {Object} 生成的目录路径
   */
  async generateAgent(agentConfig, workspaceDir) {
    const agentWorkspaceDir = path.join(workspaceDir, 'agents', agentConfig.id);
    const agentDir = path.join(this.openclawDir, 'agents', agentConfig.id);
    const agentAgentDir = path.join(agentDir, 'agent');
    
    // 1. 创建 Workspace 目录结构
    await fs.ensureDir(agentWorkspaceDir);
    await fs.ensureDir(path.join(agentWorkspaceDir, 'inbox'));
    await fs.ensureDir(path.join(agentWorkspaceDir, 'sessions'));
    await fs.ensureDir(path.join(agentWorkspaceDir, 'memory'));
    
    // 2. 创建 agentDir 目录结构
    await fs.ensureDir(agentDir);
    await fs.ensureDir(agentAgentDir);
    await fs.ensureDir(path.join(agentDir, 'sessions'));
    
    // 3. 准备模板数据
    const templateData = {
      ...agentConfig,
      workspace: agentWorkspaceDir,
      maxConcurrent: agentConfig.maxConcurrent || 3,
      description: agentConfig.description || agentConfig.name,
      specialties: agentConfig.specialties || [],
      skills: agentConfig.skills || {}
    };
    
    // 4. 生成 Workspace 文件
    const workspaceFiles = [
      'SOUL.md',
      'IDENTITY.md',
      'MEMORY.md',
      'TOOLS.md',
      'AGENTS.md',
      'HEARTBEAT.md',
      'USER.md'
    ];
    
    for (const filename of workspaceFiles) {
      await this.generateFile(filename, templateData, agentWorkspaceDir);
    }
    
    // 5. 生成 agentDir/agent 文件
    const agentFiles = [
      'agent.json',
      'config.json'
    ];
    
    for (const filename of agentFiles) {
      await this.generateFile(filename, templateData, agentAgentDir);
    }
    
    // 6. 生成 agentDir 根目录文件
    const agentRootFiles = [
      'auth-profiles.json',
      'models.json'
    ];
    
    for (const filename of agentRootFiles) {
      await this.generateFile(filename, templateData, agentDir);
    }
    
    // 7. 设置权限
    await this.setPermissions(agentWorkspaceDir);
    await this.setPermissions(agentDir);
    
    return {
      workspaceDir: agentWorkspaceDir,
      agentDir: agentDir
    };
  }

  /**
   * 生成单个文件
   * @param {string} filename - 文件名
   * @param {Object} config - 配置
   * @param {string} targetDir - 目标目录
   */
  async generateFile(filename, config, targetDir) {
    // 尝试不同的模板扩展名
    const templateExtensions = ['.tpl', '.hbs', ''];
    let templateContent = null;
    let templatePath = null;
    
    for (const ext of templateExtensions) {
      const tryPath = path.join(this.templatesDir, 'agent', filename + ext);
      if (fs.existsSync(tryPath)) {
        templatePath = tryPath;
        templateContent = fs.readFileSync(tryPath, 'utf8');
        break;
      }
    }
    
    if (templateContent) {
      const template = this.compileTemplate(filename, templateContent);
      const content = template(config);
      await fs.writeFile(path.join(targetDir, filename), content);
    } else {
      // 如果没有模板，根据文件类型生成默认内容
      const defaultContent = this.getDefaultContent(filename, config);
      if (defaultContent) {
        await fs.writeFile(path.join(targetDir, filename), defaultContent);
      }
    }
  }

  /**
   * 获取默认文件内容
   * @param {string} filename - 文件名
   * @param {Object} config - 配置
   * @returns {string|null}
   */
  getDefaultContent(filename, config) {
    const defaults = {
      'SOUL.md': `# ${config.name}\n\n_TODO: 添加角色定义_\n`,
      'IDENTITY.md': `# ${config.name}\n\n- **名称**: ${config.name}\n- **Emoji**: ${config.emoji || '🤖'}\n`,
      'MEMORY.md': `# ${config.name} 记忆\n\n_初始化记忆_\n`,
      'TOOLS.md': `# ${config.name} 工具\n\n_工具配置_\n`,
      'AGENTS.md': `# 工作指南\n\n_此文件记录工作规范_\n`,
      'USER.md': `# 用户信息\n\n_此文件记录用户偏好_\n`,
      'HEARTBEAT.md': `# 心跳任务\n\nHEARTBEAT_OK\n`
    };
    return defaults[filename] || null;
  }

  /**
   * 编译模板
   * @param {string} name - 模板名称
   * @param {string} content - 模板内容
   * @returns {Function} 编译后的模板函数
   */
  compileTemplate(name, content) {
    if (!this.compiledTemplates[name]) {
      this.compiledTemplates[name] = Handlebars.compile(content);
    }
    return this.compiledTemplates[name];
  }

  /**
   * 设置目录权限
   * @param {string} dir - 目录路径
   */
  async setPermissions(dir) {
    try {
      // 目录权限 755
      await fs.chmod(dir, 0o755);
      
      // 遍历设置文件权限
      const files = await fs.readdir(dir);
      for (const file of files) {
        const filePath = path.join(dir, file);
        const stat = await fs.stat(filePath);
        if (stat.isFile()) {
          // JSON 文件 600，其他 644
          const perm = file.endsWith('.json') ? 0o600 : 0o644;
          await fs.chmod(filePath, perm);
        }
      }
    } catch (error) {
      // 权限设置失败不影响主流程
      console.warn(`权限设置警告: ${error.message}`);
    }
  }
}

module.exports = FileGenerator;