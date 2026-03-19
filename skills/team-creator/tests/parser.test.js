/**
 * Team Creator Skills - 配置解析器测试
 */

const path = require('path');
const fs = require('fs-extra');
const Parser = require('../src/parser');

describe('ConfigParser', () => {
  const testConfigDir = path.join(__dirname, 'fixtures');
  const parser = new Parser();

  beforeAll(async () => {
    await fs.ensureDir(testConfigDir);
  });

  afterAll(async () => {
    await fs.remove(testConfigDir);
  });

  describe('parse()', () => {
    test('应该正确解析有效的 YAML 配置', async () => {
      const configPath = path.join(testConfigDir, 'valid-team.yaml');
      await fs.writeFile(configPath, `
team:
  name: "测试团队"
  version: "1.0.0"

roles:
  - id: "test-agent"
    name: "测试 Agent"
    emoji: "🧪"
    role_type: "developer"
`);
      const config = await parser.parse(configPath);

      expect(config.team.name).toBe('测试团队');
      expect(config.roles).toHaveLength(1);
      expect(config.roles[0].id).toBe('test-agent');
    });

    test('应该拒绝无效的 Agent ID', async () => {
      const configPath = path.join(testConfigDir, 'invalid-id.yaml');
      await fs.writeFile(configPath, `
team:
  name: "测试团队"

roles:
  - id: "Invalid_ID"
    name: "测试"
    role_type: "developer"
`);

      await expect(parser.parse(configPath)).rejects.toThrow();
    });

    test('应该拒绝缺少必填字段的配置', async () => {
      const configPath = path.join(testConfigDir, 'missing-fields.yaml');
      await fs.writeFile(configPath, `
team:
  name: "测试团队"
`);

      await expect(parser.parse(configPath)).rejects.toThrow();
    });
  });

  describe('validateSchema()', () => {
    test('应该验证有效的配置', () => {
      const config = {
        team: { name: '测试团队' },
        roles: [{ id: 'test-agent', name: '测试', role_type: 'developer' }]
      };

      const result = parser.validateSchema(config);
      expect(result.valid).toBe(true);
    });

    test('应该拒绝无效的 role_type', () => {
      const config = {
        team: { name: '测试团队' },
        roles: [{ id: 'test-agent', name: '测试', role_type: 'invalid' }]
      };

      const result = parser.validateSchema(config);
      expect(result.valid).toBe(false);
    });
  });
});