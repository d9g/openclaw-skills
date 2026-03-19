/**
 * 日志处理器
 * 
 * 统一的日志输出和分级管理
 */

const chalk = require('chalk');
const fs = require('fs-extra');
const path = require('path');

/**
 * 日志级别
 */
const LogLevel = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3,
  SUCCESS: 4
};

/**
 * 日志级别样式
 */
const LogLevelStyles = {
  [LogLevel.DEBUG]: { prefix: 'DEBUG', color: chalk.gray, icon: '🔍' },
  [LogLevel.INFO]: { prefix: 'INFO', color: chalk.blue, icon: 'ℹ️' },
  [LogLevel.WARN]: { prefix: 'WARN', color: chalk.yellow, icon: '⚠️' },
  [LogLevel.ERROR]: { prefix: 'ERROR', color: chalk.red, icon: '❌' },
  [LogLevel.SUCCESS]: { prefix: 'SUCCESS', color: chalk.green, icon: '✅' }
};

/**
 * 日志操作类型
 */
const LogOperation = {
  START: 'start',
  PROGRESS: 'progress',
  COMPLETE: 'complete',
  STEP: 'step'
};

/**
 * 日志类
 */
class Logger {
  constructor(options = {}) {
    this.level = options.level ?? LogLevel.INFO;
    this.verbose = options.verbose || false;
    this.logFile = options.logFile || null;
    this.timestamp = options.timestamp !== false;
    this.indentLevel = 0;
    
    // 确保日志目录存在
    if (this.logFile) {
      fs.ensureDirSync(path.dirname(this.logFile));
    }
  }
  
  /**
   * 设置日志级别
   */
  setLevel(level) {
    this.level = level;
  }
  
  /**
   * 启用详细模式
   */
  enableVerbose() {
    this.verbose = true;
    this.level = LogLevel.DEBUG;
  }
  
  /**
   * 设置日志文件
   */
  setLogFile(filePath) {
    this.logFile = filePath;
    fs.ensureDirSync(path.dirname(filePath));
  }
  
  /**
   * 格式化时间戳
   */
  formatTimestamp() {
    if (!this.timestamp) return '';
    const now = new Date();
    return chalk.gray(`[${now.toISOString().split('T')[1].split('.')[0]}] `);
  }
  
  /**
   * 写入日志文件
   */
  writeToFile(message) {
    if (this.logFile) {
      const timestamp = new Date().toISOString();
      const plainMessage = message.replace(/\x1b\[[0-9;]*m/g, ''); // 移除 ANSI 颜色
      fs.appendFileSync(this.logFile, `[${timestamp}] ${plainMessage}\n`);
    }
  }
  
  /**
   * 基础日志方法
   */
  log(level, message, ...args) {
    if (level < this.level) return;
    
    const style = LogLevelStyles[level];
    const indent = '  '.repeat(this.indentLevel);
    const timestamp = this.formatTimestamp();
    
    let output = '';
    
    if (style) {
      output = `${timestamp}${indent}${style.color(`${style.icon} [${style.prefix}]`)} ${message}`;
    } else {
      output = `${timestamp}${indent}${message}`;
    }
    
    // 格式化参数
    if (args.length > 0) {
      const formattedArgs = args.map(arg => {
        if (typeof arg === 'object') {
          return JSON.stringify(arg, null, 2);
        }
        return String(arg);
      });
      output += ' ' + formattedArgs.join(' ');
    }
    
    console.log(output);
    this.writeToFile(output);
  }
  
  /**
   * 调试日志
   */
  debug(message, ...args) {
    this.log(LogLevel.DEBUG, message, ...args);
  }
  
  /**
   * 信息日志
   */
  info(message, ...args) {
    this.log(LogLevel.INFO, message, ...args);
  }
  
  /**
   * 警告日志
   */
  warn(message, ...args) {
    this.log(LogLevel.WARN, message, ...args);
  }
  
  /**
   * 错误日志
   */
  error(message, ...args) {
    this.log(LogLevel.ERROR, message, ...args);
  }
  
  /**
   * 成功日志
   */
  success(message, ...args) {
    this.log(LogLevel.SUCCESS, message, ...args);
  }
  
  /**
   * 增加缩进
   */
  indent() {
    this.indentLevel++;
  }
  
  /**
   * 减少缩进
   */
  unindent() {
    if (this.indentLevel > 0) {
      this.indentLevel--;
    }
  }
  
  /**
   * 记录操作开始
   */
  startOperation(operation, details = {}) {
    this.info(chalk.bold(`🚀 开始：${operation}`));
    if (this.verbose && Object.keys(details).length > 0) {
      this.indent();
      for (const [key, value] of Object.entries(details)) {
        this.debug(`${key}: ${value}`);
      }
      this.unindent();
    }
  }
  
  /**
   * 记录操作进度
   */
  progress(message, current, total) {
    const percentage = Math.round((current / total) * 100);
    const bar = this.createProgressBar(percentage);
    this.info(`${message} ${bar} ${percentage}%`);
  }
  
  /**
   * 记录操作完成
   */
  complete(operation, duration = null) {
    let message = chalk.bold(`✅ 完成：${operation}`);
    if (duration) {
      message += chalk.gray(` (${duration}ms)`);
    }
    this.success(message);
  }
  
  /**
   * 记录步骤
   */
  step(number, total, message) {
    const stepInfo = chalk.cyan(`步骤 ${number}/${total}`);
    this.info(`${stepInfo}: ${message}`);
  }
  
  /**
   * 创建进度条
   */
  createProgressBar(percentage, width = 20) {
    const filled = Math.round((width * percentage) / 100);
    const empty = width - filled;
    const bar = '█'.repeat(filled) + '░'.repeat(empty);
    return chalk.green(`[${bar}]`);
  }
  
  /**
   * 记录表格
   */
  table(headers, rows) {
    if (headers.length === 0 || rows.length === 0) return;
    
    // 计算每列宽度
    const columnWidths = headers.map((header, i) => {
      const maxWidthInColumn = Math.max(
        String(header).length,
        ...rows.map(row => String(row[i] || '').length)
      );
      return Math.min(maxWidthInColumn, 50); // 最大宽度 50
    });
    
    // 打印表头
    const headerLine = headers
      .map((h, i) => chalk.bold(String(h).padEnd(columnWidths[i])))
      .join(' │ ');
    this.info(headerLine);
    
    // 打印分隔线
    const separator = columnWidths.map(w => '─'.repeat(w)).join('─┼─');
    this.info(chalk.gray(separator));
    
    // 打印行
    rows.forEach(row => {
      const rowLine = row
        .map((cell, i) => String(cell || '').padEnd(columnWidths[i]))
        .join(' │ ');
      this.info(rowLine);
    });
  }
  
  /**
   * 记录任务列表
   */
  taskList(tasks) {
    tasks.forEach((task, index) => {
      const icon = task.done ? chalk.green('✅') : 
                   task.pending ? chalk.yellow('⏳') : 
                   chalk.gray('⚪');
      const status = task.done ? chalk.gray(' (完成)') : 
                     task.pending ? chalk.yellow(' (进行中)') : '';
      this.info(`${icon} ${index + 1}. ${task.text}${status}`);
    });
  }
}

/**
 * 创建默认日志器实例
 */
function createLogger(options = {}) {
  return new Logger(options);
}

module.exports = {
  Logger,
  LogLevel,
  LogOperation,
  createLogger
};
