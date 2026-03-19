# 🦞 OpenClaw Skills

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![OpenClaw](https://img.shields.io/badge/OpenClaw-Compatible-blue.svg)](https://github.com/openclaw/openclaw)

自制的 OpenClaw Skills 集合，提供各种实用的 Agent 技能扩展。

## 📦 Skills 列表

| Skill | 版本 | 描述 | 状态 |
|-------|------|------|------|
| [team-creator](./skills/team-creator) | 1.0.0 | 一键创建 Agent 团队，支持角色模板、配置校验、自动注册 | ✅ 可用 |
| [self-improving-agent](./skills/self-improving-agent) | 1.0.0 | 自我改进工作流，记录错误和学习 | ✅ 可用 |
| [searxng](./skills/searxng) | 1.0.1 | 隐私优先的元搜索引擎集成 | ✅ 可用 |

> 更多 Skills 持续开发中...

---

## 🚀 快速开始

### 安装 Skill

```bash
# 克隆仓库
git clone https://github.com/d9g/openclaw-skills.git

# 复制 Skill 到 OpenClaw
cp -r openclaw-skills/skills/team-creator ~/.openclaw/workspace/skills/

# 安装依赖
cd ~/.openclaw/workspace/skills/team-creator
npm install
```

### 使用 Skill

```bash
# 创建团队
cd ~/.openclaw/workspace/skills/team-creator
node src/cli.js create config/default-team.yaml
```

---

## 📁 项目结构

```
openclaw-skills/
├── README.md                    # 仓库说明
├── SKILLS-INDEX.md              # Skills 详细索引
├── LICENSE                      # MIT 许可证
│
├── skills/                      # Skills 目录
│   ├── team-creator/            # 团队创建器
│   ├── self-improving-agent/    # 自我改进
│   └── searxng/                 # 搜索引擎
│
├── templates/                   # Skill 开发模板
│   └── skill-template/
│
└── docs/                        # 文档
    ├── HOW-TO-CONTRIBUTE.md
    └── SKILL-DEVELOPMENT.md
```

---

## 🛠️ 开发新 Skill

### 使用模板创建

```bash
# 复制模板
cp -r templates/skill-template skills/my-new-skill

# 编辑 SKILL.md
vim skills/my-new-skill/SKILL.md
```

### Skill 文件结构

```
my-skill/
├── SKILL.md              # 必需：Skill 描述文件
├── package.json          # Node.js 依赖（可选）
├── src/                  # 源代码
├── templates/            # 模板文件
├── config/               # 配置文件
└── README.md             # 使用文档
```

---

## 🤝 贡献指南

欢迎贡献新的 Skill 或改进现有 Skill！

1. Fork 本仓库
2. 创建新分支 (`git checkout -b feature/new-skill`)
3. 添加 Skill 到 `skills/` 目录
4. 更新 `SKILLS-INDEX.md`
5. 提交 PR

详见 [贡献指南](./docs/HOW-TO-CONTRIBUTE.md)

---

## 📄 许可证

[MIT License](./LICENSE)

---

## 🔗 相关链接

- [OpenClaw 官网](https://openclaw.ai)
- [OpenClaw GitHub](https://github.com/openclaw/openclaw)
- [ClawHub Skills 市场](https://clawhub.com)
- [文档](https://docs.openclaw.ai)

---

_让 Agent 更强大！_ 🦞