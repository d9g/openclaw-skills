# 🦞 Skill 开发模板

此模板用于快速创建新的 OpenClaw Skill。

---

## 📁 目录结构

```
my-skill/
├── SKILL.md              # 必需：Skill 描述文件
├── README.md             # 使用文档
├── package.json          # Node.js 依赖（如需要）
├── src/                  # 源代码
│   └── index.js
├── templates/            # 模板文件
│   └── example.tpl
├── config/               # 配置文件
│   └── default.yaml
└── tests/                # 测试文件
    └── index.test.js
```

---

## 📝 SKILL.md 模板

```markdown
---
name: my-skill
version: 1.0.0
description: "Skill 简短描述"
author: 你的名字
---

# 🦞 My Skill

**功能**: 一句话描述 Skill 的功能

## 🚀 快速开始

### 安装

\`\`\`bash
cp -r skills/my-skill ~/.openclaw/workspace/skills/
\`\`\`

### 使用

\`\`\`bash
# 使用方法
\`\`\`

## 📋 功能列表

- 功能 1
- 功能 2

## 🔧 配置

配置说明...
```

---

## 📦 package.json 模板

```json
{
  "name": "my-skill",
  "version": "1.0.0",
  "description": "Skill 描述",
  "main": "src/index.js",
  "scripts": {
    "test": "node tests/index.test.js"
  },
  "dependencies": {},
  "keywords": ["openclaw", "skill"],
  "author": "你的名字",
  "license": "MIT"
}
```

---

## ✅ 开发检查清单

- [ ] 创建 SKILL.md 文件
- [ ] 创建 README.md 文档
- [ ] 编写核心代码
- [ ] 添加配置文件
- [ ] 编写测试用例
- [ ] 更新 SKILLS-INDEX.md

---

_快速创建你的 Skill！_ 🦞