/**
 * 错误处理器
 * 
 * 统一的错误码系统和友好的错误消息
 */

const chalk = require('chalk');

/**
 * 错误码定义
 */
const ErrorCodes = {
  // 配置相关 (1000-1999)
  CONFIG_NOT_FOUND: { code: 1001, level: 'error', message: '配置文件不存在' },
  CONFIG_INVALID: { code: 1002, level: 'error', message: '配置文件格式无效' },
  CONFIG_PARSE_ERROR: { code: 1003, level: 'error', message: '配置文件解析失败' },
  CONFIG_MISSING_FIELD: { code: 1004, level: 'error', message: '配置缺少必要字段' },
  
  // 文件系统相关 (2000-2999)
  FILE_NOT_FOUND: { code: 2001, level: 'error', message: '文件不存在' },
  FILE_READ_ERROR: { code: 2002, level: 'error', message: '文件读取失败' },
  FILE_WRITE_ERROR: { code: 2003, level: 'error', message: '文件写入失败' },
  FILE_PERMISSION_DENIED: { code: 2004, level: 'error', message: '文件权限不足' },
  DIR_NOT_FOUND: { code: 2005, level: 'error', message: '目录不存在' },
  DIR_CREATE_ERROR: { code: 2006, level: 'error', message: '目录创建失败' },
  
  // Agent 相关 (3000-3999)
  AGENT_NOT_FOUND: { code: 3001, level: 'error', message: 'Agent 不存在' },
  AGENT_CREATE_ERROR: { code: 3002, level: 'error', message: 'Agent 创建失败' },
  AGENT_REGISTER_ERROR: { code: 3003, level: 'error', message: 'Agent 注册失败' },
  AGENT_ID_INVALID: { code: 3004, level: 'error', message: 'Agent ID 格式无效' },
  AGENT_DUPLICATE: { code: 3005, level: 'error', message: 'Agent ID 已存在' },
  
  // 模板相关 (4000-4999)
  TEMPLATE_NOT_FOUND: { code: 4001, level: 'error', message: '模板文件不存在' },
  TEMPLATE_RENDER_ERROR: { code: 4002, level: 'error', message: '模板渲染失败' },
  TEMPLATE_INVALID: { code: 4003, level: 'error', message: '模板格式无效' },
  
  // 验证相关 (5000-5999)
  VALIDATION_FAILED: { code: 5001, level: 'error', message: '验证失败' },
  VALIDATION_WARNING: { code: 5002, level: 'warn', message: '验证警告' },
  
  // 回滚相关 (6000-6999)
  BACKUP_NOT_FOUND: { code: 6001, level: 'error', message: '备份不存在' },
  BACKUP_CREATE_ERROR: { code: 6002, level: 'error', message: '备份创建失败' },
  ROLLBACK_ERROR: { code: 6003, level: 'error', message: '回滚失败' },
  
  // 系统相关 (9000-9999)
  UNKNOWN_ERROR: { code: 9001, level: 'error', message: '未知错误' },
  NETWORK_ERROR: { code: 9002, level: 'error', message: '网络错误' },
  TIMEOUT_ERROR: { code: 9003, level: 'error', message: '操作超时' }
};

/**
 * 错误恢复建议
 */
const RecoverySuggestions = {
  1001: ['检查配置文件路径是否正确', '使用 `team-creator init` 创建配置模板'],
  1002: ['检查 YAML/JSON 格式是否正确', '使用在线 YAML 验证器检查语法'],
  1003: ['确保配置文件使用 UTF-8 编码', '检查是否有特殊字符'],
  1004: ['参考配置模板补充必要字段', '运行 `team-creator init` 查看完整模板'],
  
  2001: ['检查文件路径是否正确', '确认文件是否被移动或删除'],
  2002: ['检查文件权限', '确认文件未被其他进程占用'],
  2003: ['检查磁盘空间是否充足', '确认目录有写入权限'],
  2004: ['使用 sudo 或管理员权限运行', '检查文件所有者权限'],
  2005: ['检查目录路径是否正确', '使用 `mkdir -p` 创建目录'],
  2006: ['检查父目录是否存在', '确认有创建目录的权限'],
  
  3001: ['确认 Agent 名称拼写正确', '运行 `ls workspace/agents` 查看现有 Agent'],
  3002: ['检查模板文件是否完整', '查看错误日志获取详细信息'],
  3003: ['检查 OpenClaw 配置是否正确', '确认 workspace 路径配置'],
  3004: ['Agent ID 只能包含小写字母、数字和连字符', '示例：xiaoyun-dev, xiaoyun-tester'],
  3005: ['选择其他 Agent ID', '删除已存在的 Agent 后重试'],
  
  4001: ['检查模板目录是否存在', '运行 `team-creator init` 初始化模板'],
  4002: ['检查模板变量是否正确', '查看模板语法是否有误'],
  4003: ['参考模板文档修正格式', '使用默认模板替代'],
  
  5001: ['根据验证错误修正配置', '运行 `team-creator validate` 查看详细问题'],
  5002: ['检查警告项是否影响使用', '可以添加 `--skip-validation` 跳过验证'],
  
  6001: ['运行 `team-creator rollback` 查看可用备份', '备份可能被清理或移动'],
  6002: ['检查备份目录权限', '确认磁盘空间充足'],
  6003: ['查看备份元数据是否完整', '尝试手动恢复配置文件'],
  
  9001: ['查看详细错误日志', '联系技术支持或查看文档'],
  9002: ['检查网络连接', '确认代理服务可用'],
  9003: ['重试操作', '检查系统资源是否充足']
};

/**
 * 日志级别
 */
const LogLevel = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3
};

/**
 * 团队创建器错误类
 */
class TeamCreatorError extends Error {
  constructor(errorCode, details = {}, cause = null) {
    const errorDef = ErrorCodes[errorCode] || ErrorCodes.UNKNOWN_ERROR;
    const message = details.message || errorDef.message;
    
    super(message);
    
    this.name = 'TeamCreatorError';
    this.errorCode = errorCode;
    this.code = errorDef.code;
    this.level = errorDef.level;
    this.details = details;
    this.cause = cause;
    this.timestamp = new Date().toISOString();
    
    // 捕获堆栈
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, TeamCreatorError);
    }
  }
  
  /**
   * 获取恢复建议
   */
  getSuggestions() {
    return RecoverySuggestions[this.code] || ['查看详细错误日志', '联系技术支持'];
  }
  
  /**
   * 格式化错误输出
   */
  formatOutput(verbose = false) {
    const errorDef = ErrorCodes[this.errorCode] || ErrorCodes.UNKNOWN_ERROR;
    
    let output = '';
    output += chalk.red(`\n❌ 错误：${this.message}\n`);
    output += chalk.gray(`   错误码：${errorDef.code} (${this.errorCode})\n`);
    
    if (Object.keys(this.details).length > 0) {
      output += chalk.gray(`   详细信息:\n`);
      for (const [key, value] of Object.entries(this.details)) {
        output += chalk.gray(`     - ${key}: ${value}\n`);
      }
    }
    
    if (this.cause && verbose) {
      output += chalk.gray(`   根本原因：${this.cause.message}\n`);
    }
    
    const suggestions = this.getSuggestions();
    output += chalk.yellow(`\n💡 建议操作:\n`);
    suggestions.forEach((suggestion, index) => {
      output += chalk.yellow(`   ${index + 1}. ${suggestion}\n`);
    });
    
    return output;
  }
}

/**
 * 错误处理器
 */
class ErrorHandler {
  constructor(options = {}) {
    this.verbose = options.verbose || false;
    this.logLevel = options.logLevel || LogLevel.INFO;
    this.errorHistory = [];
  }
  
  /**
   * 创建错误
   */
  createError(errorCode, details = {}, cause = null) {
    const error = new TeamCreatorError(errorCode, details, cause);
    this.errorHistory.push(error);
    return error;
  }
  
  /**
   * 抛出错误
   */
  throw(errorCode, details = {}, cause = null) {
    throw this.createError(errorCode, details, cause);
  }
  
  /**
   * 安全执行函数，捕获错误并返回标准格式
   */
  async safeExecute(fn, context = 'operation') {
    try {
      const result = await fn();
      return { success: true, data: result };
    } catch (error) {
      if (error instanceof TeamCreatorError) {
        return { success: false, error };
      }
      
      // 包装未知错误
      const wrappedError = this.createError(
        'UNKNOWN_ERROR',
        { context, originalMessage: error.message },
        error
      );
      return { success: false, error: wrappedError };
    }
  }
  
  /**
   * 打印错误
   */
  printError(error) {
    if (error instanceof TeamCreatorError) {
      console.error(error.formatOutput(this.verbose));
    } else {
      console.error(chalk.red(`\n❌ 未知错误：${error.message}`));
      if (this.verbose) {
        console.error(error.stack);
      }
    }
  }
  
  /**
   * 获取错误历史
   */
  getHistory() {
    return this.errorHistory;
  }
  
  /**
   * 清除错误历史
   */
  clearHistory() {
    this.errorHistory = [];
  }
}

/**
 * 验证错误码是否存在
 */
function validateErrorCode(code) {
  if (!ErrorCodes[code]) {
    console.warn(chalk.yellow(`⚠️  未知错误码：${code}`));
    return false;
  }
  return true;
}

module.exports = {
  TeamCreatorError,
  ErrorHandler,
  ErrorCodes,
  RecoverySuggestions,
  LogLevel,
  validateErrorCode
};
