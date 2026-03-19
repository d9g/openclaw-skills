/**
 * 文件生成器
 * 创建 Agent 目录结构和文件
 */

const fs = require('fs-extra');
const path = require('path');
const Handlebars = require('handlebars');

class FileGenerator {
  constructor(templatesDir) {
    this.templatesDir = templatesDir;
    this.compiledTemplates = {};
  }

  /**
   * 生成 Agent 目录结构
   * @param {Object} agentConfig - Agent 配置
   * @param {string} workspaceDir - 工作空间目录
   * @returns {string} Agent 目录路径
   */
  async generateAgent(agentConfig, workspaceDir) {
    const agentDir = path.join(workspaceDir, 'agents', agentConfig.id);
    
    // 创建目录结构
    await fs.ensureDir(agentDir);
    await fs.ensureDir(path.join(agentDir, 'inbox'));
    await fs.ensureDir(path.join(agentDir, 'sessions'));
    await fs.ensureDir(path.join(agentDir, 'memory'));
    
    // 生成文件
    await this.generateFile('IDENTITY.md', agentConfig, agentDir);
    await this.generateFile('SOUL.md', agentConfig, agentDir);
    await this.generateFile('AGENTS.md', agentConfig, agentDir);
    await this.generateFile('HEARTBEAT.md', agentConfig, agentDir);
    await this.generateFile('MEMORY.md', agentConfig, agentDir);
    await this.generateFile('TOOLS.md', agentConfig, agentDir);
    
    // 设置权限
    await this.setPermissions(agentDir);
    
    return agentDir;
  }

  /**
   * 生成单个文件
   * @param {string} filename - 文件名
   * @param {Object} config - 配置
   * @param {string} targetDir - 目标目录
   */
  async generateFile(filename, config, targetDir) {
    const templateName = filename + '.tpl';
    const templatePath = path.join(this.templatesDir, 'agent', templateName);
    
    if (fs.existsSync(templatePath)) {
      const templateContent = fs.readFileSync(templatePath, 'utf8');
      const template = this.compileTemplate(templateName, templateContent);
      const content = template(config);
      
      await fs.writeFile(path.join(targetDir, filename), content);
    }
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
    // 目录权限 700
    await fs.chmod(dir, 0o700);
    
    // 遍历设置文件权限
    const files = await fs.readdir(dir);
    for (const file of files) {
      const filePath = path.join(dir, file);
      const stat = await fs.stat(filePath);
      if (stat.isFile()) {
        await fs.chmod(filePath, 0o600);
      }
    }
  }
}

module.exports = FileGenerator;