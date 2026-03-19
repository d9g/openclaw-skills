/**
 * 文档生成器
 * 
 * 为创建的团队自动生成说明文档
 */

const fs = require('fs-extra');
const path = require('path');
const Handlebars = require('handlebars');

class DocGenerator {
  constructor() {
    this.templateDir = path.join(__dirname, '../templates/team');
  }

  /**
   * 生成团队文档
   * @param {Object} config - 解析后的配置
   * @param {String} outputDir - 输出目录
   * @param {Object} options - 选项
   */
  async generate(config, outputDir, options = {}) {
    const {
      teamName = config.teamName || 'Agent Team',
      configFile = config.configFile || 'team.yaml',
      version = '1.0.0'
    } = options;

    // 准备模板数据
    const templateData = {
      teamName,
      teamDescription: config.teamDescription || '',
      createdAt: new Date().toISOString(),
      generatedAt: new Date().toLocaleString('zh-CN'),
      configFile,
      agentCount: config.roles ? config.roles.length : 0,
      firstAgentId: config.roles && config.roles[0] ? config.roles[0].id : '',
      roles: this._formatRoles(config.roles),
      configContent: config.rawConfig || '',
      configDescription: config.configDescription || '',
      version
    };

    // 读取并渲染模板
    const templatePath = path.join(this.templateDir, 'README.hbs');
    const templateContent = await fs.readFile(templatePath, 'utf8');
    const template = Handlebars.compile(templateContent);
    const readmeContent = template(templateData);

    // 写入 README.md
    const readmePath = path.join(outputDir, 'README.md');
    await fs.writeFile(readmePath, readmeContent, 'utf8');

    console.log(`   ✅ 已生成团队文档：${readmePath}`);

    return readmePath;
  }

  /**
   * 格式化角色信息
   */
  _formatRoles(roles = []) {
    return roles.map(role => ({
      id: role.id,
      name: role.name || role.id,
      role_type: role.role_type || 'agent',
      description: this._getRoleDescription(role.role_type),
      model: role.model || 'alibaba-cloud/qwen3.5-plus',
      tasks: this._getRoleTasks(role.role_type)
    }));
  }

  /**
   * 获取角色描述
   */
  _getRoleDescription(roleType) {
    const descriptions = {
      developer: '负责功能开发、代码实现、技术问题解决',
      tester: '负责质量保障、测试用例编写、Bug 验证',
      recorder: '负责文档管理、会议记录、知识整理',
      judge: '负责质量评审、方案审核、代码审查',
      dispatcher: '负责任务调度、进度追踪、团队协调',
      researcher: '负责信息收集、市场调研、竞品分析',
      designer: '负责产品设计、用户体验、界面设计'
    };

    return descriptions[roleType] || 'Agent 角色';
  }

  /**
   * 获取角色典型任务
   */
  _getRoleTasks(roleType) {
    const tasks = {
      developer: [
        '功能开发',
        '代码审查',
        'Bug 修复',
        '技术调研'
      ],
      tester: [
        '编写测试用例',
        '执行测试',
        'Bug 验证',
        '质量报告'
      ],
      recorder: [
        '文档编写',
        '会议记录',
        '知识整理',
        '归档管理'
      ],
      judge: [
        '方案评审',
        '代码审查',
        '质量验收',
        '风险评估'
      ],
      dispatcher: [
        '任务分配',
        '进度追踪',
        '资源协调',
        '风险预警'
      ],
      researcher: [
        '信息收集',
        '市场调研',
        '竞品分析',
        '趋势研究'
      ],
      designer: [
        '产品设计',
        '用户体验优化',
        '界面设计',
        '交互设计'
      ]
    };

    return tasks[roleType] || ['执行任务', '更新状态'];
  }

  /**
   * 生成角色说明文档（可选）
   */
  async generateRoleDocs(config, outputDir) {
    const roleDocs = [];

    for (const role of config.roles) {
      const roleDocPath = await this._generateRoleDoc(role, outputDir);
      roleDocs.push(roleDocPath);
    }

    return roleDocs;
  }

  /**
   * 生成单个角色文档
   */
  async _generateRoleDoc(role, outputDir) {
    const roleDoc = `# ${role.name || role.id} - 角色说明

## 基本信息

- **Agent ID**: ${role.id}
- **角色类型**: ${role.role_type || 'agent'}
- **工作空间**: \`agents/${role.id}/\`
- **模型**: ${role.model || 'alibaba-cloud/qwen3.5-plus'}

## 职责

${this._getRoleDescription(role.role_type)}

## 典型任务

${this._getRoleTasks(role.role_type).map(t => `- ${t}`).join('\n')}

## 工作流程

1. 读取 inbox 通知
2. 执行分配的任务
3. 更新任务状态
4. 记录工作日志

## 相关文件

- \`IDENTITY.md\` - 身份信息
- \`SOUL.md\` - 核心信念
- \`HEARTBEAT.md\` - 心跳任务
- \`MEMORY.md\` - 长期记忆

---

_专注职责，高效协作！_ ☁️
`;

    const docPath = path.join(outputDir, `${role.id}-role.md`);
    await fs.writeFile(docPath, roleDoc, 'utf8');

    return docPath;
  }
}

module.exports = DocGenerator;
