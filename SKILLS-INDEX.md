# 📚 Skills 索引

OpenClaw Skills 详细索引，包含每个 Skill 的功能、使用方法和配置说明。

---

## 🦞 team-creator

**版本**: 1.0.0  
**状态**: ✅ 可用  
**路径**: `skills/team-creator/`

### 功能描述

一键创建 Agent 团队，支持：
- 📝 YAML/JSON 配置解析与 Schema 校验
- 📁 Agent 目录结构与模板文件生成
- 🔗 OpenClaw 自动注册
- ✅ 创建后验证
- ↩️ 失败自动回滚

### 安装

```bash
cp -r skills/team-creator ~/.openclaw/workspace/skills/
cd ~/.openclaw/workspace/skills/team-creator
npm install
```

### 使用方法

```bash
# 使用默认配置创建团队
node src/cli.js create config/default-team.yaml

# 使用自定义配置
node src/cli.js create my-team.yaml

# 验证配置文件
node src/cli.js validate my-team.yaml

# 列出可用角色
node src/cli.js list-roles
```

### 配置示例

```yaml
# my-team.yaml
team:
  name: "我的团队"

roles:
  - id: "my-developer"
    name: "开发工程师"
    emoji: "💻"
    role_type: "developer"
    model: "alibaba-cloud/qwen3.5-plus"
```

### 支持的角色

| 角色 | ID | Emoji | 描述 |
|------|-----|-------|------|
| 开发者 | developer | 💻 | 功能开发、Bug 修复 |
| 测试者 | tester | ✅ | 测试验证、质量保障 |
| 调度者 | dispatcher | 🎯 | 任务分配、进度追踪 |
| 评委 | judge | ⚖️ | 方案评审、代码审查 |
| 记录员 | recorder | 📝 | 文档编写、知识管理 |
| 研究员 | researcher | 🔬 | 趋势分析、竞品调研 |
| 编排者 | orchestrator | 🎭 | 多智能体协调 |
| 架构师 | architect | 🏗️ | 系统架构、技术决策 |

---

## 🔄 self-improving-agent

**版本**: 1.0.0  
**状态**: ✅ 可用  
**路径**: `skills/self-improving-agent/`

### 功能描述

自我改进工作流，支持：
- 📝 记录错误和纠正
- 💡 捕获学习经验
- 📋 功能请求跟踪
- 🔍 定期回顾改进

### 安装

```bash
cp -r skills/self-improving-agent ~/.openclaw/workspace/skills/
```

### 使用方法

在 Agent 工作过程中自动触发：
- 操作失败时记录错误
- 用户纠正时记录学习
- 发现更好的方法时记录改进

### 文件结构

```
workspace/.learnings/
├── LEARNINGS.md         # 学习经验
├── ERRORS.md            # 错误记录
└── FEATURE_REQUESTS.md  # 功能请求
```

---

## 🔍 searxng

**版本**: 1.0.1  
**状态**: ✅ 可用  
**路径**: `skills/searxng/`

### 功能描述

隐私优先的元搜索引擎集成，支持：
- 🔍 多搜索引擎聚合
- 🔒 隐私保护
- 📊 结构化搜索结果
- ⚙️ 自定义搜索引擎

### 安装

```bash
cp -r skills/searxng ~/.openclaw/workspace/skills/
```

### 配置

在 `TOOLS.md` 中配置：

```markdown
### 搜索偏好
- **联网搜索**: 优先使用 searxng skill（隐私优先的元搜索引擎）
```

---

## 📋 待添加 Skills

以下 Skills 正在开发或计划中：

| Skill | 状态 | 描述 |
|-------|------|------|
| agent-monitor | 🟡 开发中 | Agent 健康监控 |
| agent-status | 🟡 开发中 | Agent 状态报告 |
| sync-http | 🟡 开发中 | HTTP 同步工具 |
| team-crew | 🟡 开发中 | 团队协作工具 |

---

## 📝 添加新 Skill

要添加新的 Skill，请确保包含以下文件：

```
my-skill/
├── SKILL.md              # 必需：Skill 描述文件
├── README.md             # 使用文档
├── package.json          # Node.js 依赖（如需要）
├── src/                  # 源代码
├── templates/            # 模板文件
└── config/               # 配置文件
```

然后更新本索引文件。

---

_持续扩展中..._ 🦞