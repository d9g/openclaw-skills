# 🛠️ Skill 开发指南

本指南帮助你开发 OpenClaw Skill。

---

## 📋 什么是 Skill？

Skill 是 OpenClaw Agent 的能力扩展模块，可以：
- 添加新的工具和功能
- 定义工作流程和规则
- 提供模板和配置

---

## 🏗️ Skill 结构

### 必需文件

| 文件 | 说明 |
|------|------|
| `SKILL.md` | Skill 描述文件，定义名称、版本、功能 |

### 推荐文件

| 文件 | 说明 |
|------|------|
| `README.md` | 使用文档 |
| `package.json` | Node.js 依赖配置 |
| `src/` | 源代码目录 |
| `templates/` | 模板文件目录 |
| `config/` | 配置文件目录 |

---

## 📝 SKILL.md 详解

### 元数据

```yaml
---
name: skill-name           # Skill 名称（唯一）
version: 1.0.0             # 版本号
description: "描述"        # 简短描述
author: 作者名             # 作者
---
```

### 正文结构

```markdown
# 🦞 Skill 名称

## 🚀 快速开始

### 安装
### 使用

## 📋 功能

## 🔧 配置

## 📁 文件结构

## 🔗 相关链接
```

---

## 🔧 开发流程

### 1. 创建 Skill 目录

```bash
mkdir -p skills/my-skill/src
cd skills/my-skill
```

### 2. 创建 SKILL.md

```bash
cat > SKILL.md << 'EOF'
---
name: my-skill
version: 1.0.0
description: "我的 Skill"
author: 小云
---

# 🦞 My Skill

功能描述...
EOF
```

### 3. 编写代码

```bash
# 创建源代码
vim src/index.js
```

### 4. 测试

```bash
# 本地测试
node src/index.js
```

### 5. 文档

```bash
# 创建 README
vim README.md
```

---

## 📦 最佳实践

### 版本管理

使用语义化版本：
- `1.0.0` - 初始版本
- `1.1.0` - 新增功能
- `1.1.1` - Bug 修复

### 依赖管理

```json
{
  "dependencies": {
    "js-yaml": "^4.1.0"
  },
  "devDependencies": {
    "jest": "^29.0.0"
  }
}
```

### 错误处理

```javascript
try {
  // 操作
} catch (error) {
  console.error('错误:', error.message);
  process.exit(1);
}
```

### 配置验证

```javascript
function validateConfig(config) {
  const required = ['name', 'version'];
  for (const field of required) {
    if (!config[field]) {
      throw new Error(`缺少必填字段: ${field}`);
    }
  }
}
```

---

## 🧪 测试

### 单元测试

```javascript
// tests/index.test.js
const assert = require('assert');
const mySkill = require('../src/index');

describe('My Skill', () => {
  it('should work correctly', () => {
    assert.strictEqual(mySkill.run(), 'success');
  });
});
```

### 运行测试

```bash
npm test
```

---

## 📚 参考

- [OpenClaw 文档](https://docs.openclaw.ai)
- [ClawHub](https://clawhub.com)
- [已有 Skills](../SKILLS-INDEX.md)

---

_开始开发你的 Skill！_ 🦞