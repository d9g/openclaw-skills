---
name: team-creator
version: 1.0.0
description: "Agent 团队创建器技能。一键部署多 Agent 团队，支持角色模板、配置校验、自动注册。"
author: 小云团队
---

# 🦞 Agent 团队创建器技能

**功能**: 一键创建完整的 Agent 团队工作空间

**核心能力**:
- 📝 YAML/JSON 配置解析与 Schema 校验
- 📁 Agent 目录结构与模板文件生成
- 🔗 OpenClaw 自动注册
- ✅ 创建后验证
- ↩️ 失败自动回滚

---

## 🚀 快速开始

### 初始化配置

```bash
cd /home/admin/.openclaw/workspace/skills/team-creator
node src/cli.js init my-team
```

### 创建团队

```bash
node src/cli.js create team.yaml
```

### 添加单个 Agent

```bash
node src/cli.js add --role developer --id xiaoyun-backend
```

---

## 📁 项目结构

```
skills/team-creator/
├── SKILL.md              # 技能描述
├── package.json          # 依赖配置
├── src/
│   ├── cli.js           # 命令行入口
│   ├── parser.js        # 配置解析器
│   ├── generator.js     # 文件生成器
│   ├── registrar.js     # OpenClaw 注册器
│   ├── validator.js     # 验证器
│   ├── rollback.js      # 回滚器
│   ├── error-handler.js # 错误处理
│   └── logger.js        # 日志模块
├── templates/
│   ├── agent/           # Agent 模板文件
│   ├── roles/           # 角色模板
│   └── team/            # 团队文档模板
├── config/
│   └── schema.json      # 配置校验 Schema
└── tests/               # 测试文件
```

---

## 🎯 支持的角色模板

| 角色 | ID | Emoji | 职责 |
|------|-----|-------|------|
| 开发者 | developer | 💻 | 功能开发、Bug 修复、代码审查 |
| 测试者 | tester | ✅ | 测试用例、质量保障 |
| 记录者 | recorder | 📝 | 文档编写、知识管理 |
| 评委 | judge | ⚖️ | 需求评审、方案评审 |
| 调度 | dispatcher | 📡 | 任务分配、进度跟踪 |

---

## 📝 配置文件示例

```yaml
# team.yaml
team:
  name: "小云开发团队"
  version: "1.0.0"
  description: "多 Agent 协作开发团队"

roles:
  - id: "xiaoyun-dev"
    name: "小云开发"
    emoji: "💻"
    role_type: "developer"
    model: "alibaba-cloud/qwen3.5-plus"
    custom:
      core_responsibilities:
        - "功能开发"
        - "Bug 修复"
      work_rules:
        - "严格按照评审通过的需求执行"

collaboration:
  task_assignment: "auto"
  communication_channel: "inbox"
```

---

## 🔧 CLI 命令

| 命令 | 说明 |
|------|------|
| `init [name]` | 初始化团队配置文件 |
| `create <config>` | 根据配置创建团队 |
| `add --role <type>` | 添加单个 Agent |
| `validate <config>` | 验证配置文件 |
| `list-roles` | 列出可用角色模板 |
| `backups` | 列出备份 |
| `rollback [id]` | 回滚到备份 |

---

## ✅ 验证机制

创建后自动验证:
- [ ] 目录结构完整性
- [ ] 配置文件格式正确
- [ ] OpenClaw 注册成功
- [ ] Agent 可启动性

---

## ↩️ 回滚支持

- 创建前自动备份
- 失败自动回滚
- 手动回滚命令
- 增量备份支持

---

## 📚 相关文档

- [架构设计](https://yun.webyoung.cn/docs/TEAM-CREATOR-DESIGN.html)
- [API 文档](./docs/API.md)
- [开发指南](./docs/DEVELOPMENT.md)

---

_让创建 Agent 团队像搭积木一样简单！_ 🦞