/**
 * OpenClaw 注册器
 * 注册新 Agent 到 OpenClaw 系统
 */

const fs = require('fs');
const path = require('path');

class OpenClawRegistrar {
  constructor(openclawConfigPath) {
    this.configPath = openclawConfigPath;
  }

  /**
   * 注册 Agent
   * @param {Object} agentConfig - Agent 配置
   * @returns {Object} 注册结果
   */
  async registerAgent(agentConfig) {
    const config = JSON.parse(fs.readFileSync(this.configPath, 'utf8'));
    
    // 确保 agents 对象存在
    if (!config.agents) {
      config.agents = {};
    }
    
    // 添加 Agent 配置
    config.agents[agentConfig.id] = {
      model: agentConfig.model || 'alibaba-cloud/qwen3.5-plus',
      workspace: `workspace/agents/${agentConfig.id}`,
      inbox: `workspace/agents/${agentConfig.id}/inbox`,
      enabled: true,
      created_at: new Date().toISOString()
    };
    
    // 写回配置
    fs.writeFileSync(this.configPath, JSON.stringify(config, null, 2));
    
    return {
      agent_id: agentConfig.id,
      registered: true,
      config_path: this.configPath
    };
  }

  /**
   * 注销 Agent
   * @param {string} agentId - Agent ID
   * @returns {Object} 注销结果
   */
  async unregisterAgent(agentId) {
    const config = JSON.parse(fs.readFileSync(this.configPath, 'utf8'));
    
    if (config.agents && config.agents[agentId]) {
      delete config.agents[agentId];
      fs.writeFileSync(this.configPath, JSON.stringify(config, null, 2));
      return { agent_id: agentId, unregistered: true };
    }
    
    return { agent_id: agentId, unregistered: false, reason: 'not_found' };
  }

  /**
   * 检查 Agent 是否已注册
   * @param {string} agentId - Agent ID
   * @returns {boolean}
   */
  isRegistered(agentId) {
    const config = JSON.parse(fs.readFileSync(this.configPath, 'utf8'));
    return !!(config.agents && config.agents[agentId]);
  }
}

module.exports = OpenClawRegistrar;