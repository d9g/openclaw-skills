/**
 * 配置解析器
 * 读取和校验团队配置文件
 */

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const Ajv = require('ajv');

class ConfigParser {
  constructor(schemaPath) {
    this.ajv = new Ajv();
    this.schema = schemaPath ? require(schemaPath) : null;
  }

  /**
   * 解析配置文件
   * @param {string} configPath - 配置文件路径
   * @returns {Object} 解析后的配置
   */
  parse(configPath) {
    const content = fs.readFileSync(configPath, 'utf8');
    const ext = path.extname(configPath);
    
    let config;
    if (ext === '.yaml' || ext === '.yml') {
      config = yaml.load(content);
    } else if (ext === '.json') {
      config = JSON.parse(content);
    } else {
      throw new Error(`不支持的配置文件格式: ${ext}`);
    }

    // Schema 校验
    if (this.schema) {
      const validate = this.ajv.compile(this.schema);
      const valid = validate(config);
      if (!valid) {
        throw new Error(`配置校验失败: ${JSON.stringify(validate.errors, null, 2)}`);
      }
    }

    return config;
  }

  /**
   * 合并默认配置
   * @param {Object} config - 用户配置
   * @param {Object} defaults - 默认配置
   * @returns {Object} 合并后的配置
   */
  mergeWithDefaults(config, defaults) {
    return {
      team: { ...defaults.team, ...config.team },
      inheritance: { ...defaults.inheritance, ...config.inheritance },
      roles: config.roles || defaults.roles,
      collaboration: { ...defaults.collaboration, ...config.collaboration }
    };
  }

  /**
   * 加载角色模板
   * @param {string} roleType - 角色类型
   * @param {string} templatesDir - 模板目录
   * @returns {Object} 角色模板
   */
  loadRoleTemplate(roleType, templatesDir) {
    const templatePath = path.join(templatesDir, 'roles', `${roleType}.yaml`);
    if (fs.existsSync(templatePath)) {
      return yaml.load(fs.readFileSync(templatePath, 'utf8'));
    }
    return null;
  }
}

module.exports = ConfigParser;