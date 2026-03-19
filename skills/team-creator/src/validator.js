/**
 * 验证器
 * 验证创建结果
 */

const fs = require('fs');
const path = require('path');

class Validator {
  constructor() {
    this.requiredFiles = [
      'IDENTITY.md',
      'SOUL.md',
      'AGENTS.md',
      'HEARTBEAT.md',
      'MEMORY.md'
    ];
    this.requiredDirs = ['inbox', 'sessions', 'memory'];
  }

  /**
   * 验证 Agent 目录
   * @param {string} agentDir - Agent 目录路径
   * @returns {Object} 验证结果
   */
  async validateAgent(agentDir) {
    const result = {
      valid: true,
      errors: [],
      warnings: [],
      files: [],
      dirs: []
    };

    // 检查目录存在
    if (!fs.existsSync(agentDir)) {
      result.valid = false;
      result.errors.push(`Agent 目录不存在: ${agentDir}`);
      return result;
    }

    // 检查必需文件
    for (const file of this.requiredFiles) {
      const filePath = path.join(agentDir, file);
      if (fs.existsSync(filePath)) {
        result.files.push(file);
      } else {
        result.warnings.push(`缺少文件: ${file}`);
      }
    }

    // 检查必需目录
    for (const dir of this.requiredDirs) {
      const dirPath = path.join(agentDir, dir);
      if (fs.existsSync(dirPath)) {
        result.dirs.push(dir);
      } else {
        result.warnings.push(`缺少目录: ${dir}`);
      }
    }

    // 检查权限
    const stat = fs.statSync(agentDir);
    const mode = (stat.mode & 0o777).toString(8);
    if (mode !== '700') {
      result.warnings.push(`目录权限不正确: ${mode} (建议 700)`);
    }

    return result;
  }

  /**
   * 验证团队配置
   * @param {Object} config - 团队配置
   * @returns {Object} 验证结果
   */
  validateConfig(config) {
    const result = {
      valid: true,
      errors: [],
      warnings: []
    };

    // 检查 roles
    if (!config.roles || config.roles.length === 0) {
      result.valid = false;
      result.errors.push('缺少角色定义');
    }

    // 检查角色 ID 格式
    for (const role of config.roles || []) {
      if (!role.id) {
        result.errors.push('角色缺少 id');
      } else if (!/^[a-z0-9-]+$/.test(role.id)) {
        result.errors.push(`角色 ID 格式不正确: ${role.id} (只允许小写字母、数字、连字符)`);
      }
    }

    return result;
  }

  /**
   * 生成验证报告
   * @param {Array} results - 验证结果数组
   * @returns {string} 报告内容
   */
  generateReport(results) {
    let report = '# 验证报告\n\n';
    report += `生成时间: ${new Date().toISOString()}\n\n`;
    
    for (const result of results) {
      report += `## ${result.agent_id || result.name || '未知'}\n`;
      report += `- 状态: ${result.valid ? '✅ 有效' : '❌ 无效'}\n`;
      
      if (result.errors.length > 0) {
        report += '- 错误:\n';
        result.errors.forEach(e => report += `  - ${e}\n`);
      }
      
      if (result.warnings.length > 0) {
        report += '- 警告:\n';
        result.warnings.forEach(w => report += `  - ${w}\n`);
      }
      
      report += '\n';
    }

    return report;
  }
}

module.exports = Validator;