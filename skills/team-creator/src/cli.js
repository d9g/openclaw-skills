#!/usr/bin/env node
/**
 * team-creator CLI 入口
 * 一键创建 Agent 团队
 */

const fs = require('fs');
const path = require('path');
const ConfigParser = require('./parser');
const FileGenerator = require('./generator');
const OpenClawRegistrar = require('./registrar');
const Validator = require('./validator');

const SKILLS_DIR = path.join(__dirname, '..');
const TEMPLATES_DIR = path.join(SKILLS_DIR, 'templates');
const WORKSPACE_DIR = '/home/admin/.openclaw/workspace';
const OPENCLAW_CONFIG = '/home/admin/.openclaw/agents/main/agent/openclaw.json';

class TeamCreator {
  constructor() {
    this.parser = new ConfigParser(path.join(SKILLS_DIR, 'config/schema.json'));
    this.generator = new FileGenerator(TEMPLATES_DIR);
    this.registrar = new OpenClawRegistrar(OPENCLAW_CONFIG);
    this.validator = new Validator();
  }

  /**
   * 创建团队
   * @param {string} configPath - 配置文件路径
   * @param {Object} options - 选项
   */
  async create(configPath, options = {}) {
    console.log('🚀 team-creator 开始执行...\n');
    
    // 1. 解析配置
    console.log('📋 解析配置文件...');
    let config = this.parser.parse(configPath);
    
    // 合并默认配置
    const defaultPath = path.join(SKILLS_DIR, 'config/default-team.yaml');
    if (fs.existsSync(defaultPath)) {
      const defaults = this.parser.parse(defaultPath);
      config = this.parser.mergeWithDefaults(config, defaults);
    }
    
    // 2. 验证配置
    console.log('✅ 验证配置...');
    const configResult = this.validator.validateConfig(config);
    if (!configResult.valid) {
      console.error('❌ 配置验证失败:');
      configResult.errors.forEach(e => console.error(`  - ${e}`));
      process.exit(1);
    }
    
    // 3. 创建每个 Agent
    console.log(`\n👥 创建 ${config.roles.length} 个 Agent...\n`);
    const results = [];
    
    for (const role of config.roles) {
      console.log(`  📦 创建: ${role.name} (${role.id})`);
      
      // 准备配置
      const agentConfig = {
        ...role,
        team_name: config.team?.name || '默认团队',
        created_at: new Date().toISOString(),
        core_responsibilities: role.custom?.core_responsibilities || []
      };
      
      // 生成目录
      const agentDir = await this.generator.generateAgent(agentConfig, WORKSPACE_DIR);
      
      // 注册 Agent
      await this.registrar.registerAgent(agentConfig);
      
      // 验证
      const validationResult = await this.validator.validateAgent(agentDir);
      results.push({
        agent_id: role.id,
        ...validationResult
      });
      
      console.log(`     ✅ 完成: ${agentDir}`);
    }
    
    // 4. 生成报告
    console.log('\n📊 验证报告:');
    const report = this.validator.generateReport(results);
    console.log(report);
    
    console.log('✨ 团队创建完成！\n');
    console.log('下一步:');
    console.log('  1. 重启 Gateway 使配置生效: openclaw gateway restart');
    console.log('  2. 与新 Agent 对话，验证功能');
    
    return results;
  }
}

// CLI 入口
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.length === 0 || args[0] === '--help') {
    console.log(`
team-creator - 一键创建 Agent 团队

用法:
  node cli.js create <config.yaml>   创建团队
  node cli.js init                   生成默认配置

选项:
  --dry-run    预览模式，不实际创建
  --help       显示帮助信息
`);
    process.exit(0);
  }
  
  const command = args[0];
  const creator = new TeamCreator();
  
  if (command === 'create' && args[1]) {
    creator.create(args[1]).catch(err => {
      console.error('❌ 创建失败:', err.message);
      process.exit(1);
    });
  } else if (command === 'init') {
    console.log('生成默认配置...');
    // TODO: 生成默认配置
  }
}

module.exports = TeamCreator;