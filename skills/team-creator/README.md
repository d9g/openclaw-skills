# team-creator

🦞 **一键创建 Agent 团队**

基于配置文件自动创建多 Agent 协作团队。

## 功能

- ✅ 配置文件驱动
- ✅ 模板化 Agent 结构
- ✅ 自动注册到 OpenClaw
- ✅ 权限自动设置
- ✅ 创建后验证

## 快速开始

```bash
# 使用默认配置创建团队
node src/cli.js create config/default-team.yaml

# 使用自定义配置
node src/cli.js create my-team.yaml
```

## 配置文件格式

```yaml
team:
  name: "我的团队"
  version: "1.0.0"

roles:
  - id: "my-dev"
    name: "开发者"
    emoji: "💻"
    role_type: "developer"
    model: "alibaba-cloud/qwen3.5-plus"

collaboration:
  task_assignment: "auto"
```

## 目录结构

```
team-creator/
├── src/
│   ├── cli.js        # 命令行入口
│   ├── parser.js     # 配置解析器
│   ├── generator.js  # 文件生成器
│   ├── registrar.js  # OpenClaw 注册器
│   └── validator.js  # 验证器
├── templates/
│   ├── agent/        # Agent 模板文件
│   └── roles/        # 角色模板
├── config/
│   ├── schema.json   # 配置 Schema
│   └── default-team.yaml
└── README.md
```

## 支持的角色类型

| 角色 | ID | 说明 |
|------|-----|------|
| 开发者 | developer | 功能开发、Bug 修复 |
| 测试者 | tester | 测试、质量保障 |
| 记录员 | recorder | 文档、知识管理 |

---

_Made with ☁️ by 小云团队_