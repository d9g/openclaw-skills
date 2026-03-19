/**
 * Team Creator Skills - 文件生成器测试
 */

const path = require('path');
const fs = require('fs-extra');
const Generator = require('../src/generator');

describe('Generator', () => {
  const testOutputDir = path.join(__dirname, 'output');
  const templateDir = path.join(__dirname, '../templates');
  const generator = new Generator(templateDir);

  beforeEach(async () => {
    await fs.ensureDir(testOutputDir);
  });

  afterEach(async () => {
    await fs.remove(testOutputDir);
  });

  describe('generateAgent()', () => {
    test('应该创建 Agent 目录结构', async () => {
      const agent = {
        id: 'test-agent',
        name: '测试 Agent',
        emoji: '🧪',
        role_type: 'developer'
      };

      const result = await generator.generateAgent(agent, testOutputDir);

      expect(result).toBeTruthy(); // 返回 agentDir
      expect(await fs.pathExists(path.join(testOutputDir, 'test-agent'))).toBe(true);
    });

    test('应该生成 IDENTITY.md', async () => {
      const agent = {
        id: 'test-agent',
        name: '测试 Agent',
        emoji: '🧪',
        role_type: 'developer'
      };

      await generator.generateAgent(agent, testOutputDir);

      const identityPath = path.join(testOutputDir, 'test-agent', 'IDENTITY.md');
      expect(await fs.pathExists(identityPath)).toBe(true);

      const content = await fs.readFile(identityPath, 'utf8');
      expect(content).toContain('测试 Agent');
    });

    test('应该创建必要的子目录', async () => {
      const agent = {
        id: 'test-agent',
        name: '测试 Agent',
        role_type: 'developer'
      };

      await generator.generateAgent(agent, testOutputDir);

      expect(await fs.pathExists(path.join(testOutputDir, 'test-agent', 'inbox'))).toBe(true);
      expect(await fs.pathExists(path.join(testOutputDir, 'test-agent', 'tasks'))).toBe(true);
      expect(await fs.pathExists(path.join(testOutputDir, 'test-agent', 'memory'))).toBe(true);
    });
  });

  describe('renderTemplate()', () => {
    test('应该正确渲染模板', () => {
      const template = 'Hello, {{name}}!';
      const data = { name: 'World' };

      const result = generator.renderTemplate(template, data);

      expect(result).toBe('Hello, World!');
    });

    test('应该处理循环', () => {
      const template = '{{#each items}}{{this}},{{/each}}';
      const data = { items: ['a', 'b', 'c'] };

      const result = generator.renderTemplate(template, data);

      expect(result).toBe('a,b,c,');
    });
  });
});