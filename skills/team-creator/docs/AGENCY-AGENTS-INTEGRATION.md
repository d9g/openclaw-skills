# agency-agents-zh 集成方案

**参考项目**: [jnMetaCode/agency-agents-zh](https://github.com/jnMetaCode/agency-agents-zh)  
**日期**: 2026-03-19  
**目标**: 引入 180 个专业角色，增强 team-creator 角色库

---

## 📊 agency-agents-zh 角色结构分析

### 角色定义格式

```markdown
---
name: 角色名称
description: 角色描述（一句话）
color: 颜色标识
emoji: 表情符号
vibe: 性格特点
---

# 角色名称

你是**角色名称**，一位[角色定位]。

## 🧠 身份与记忆
- **角色**：[角色定位]
- **性格**：[性格特点]
- **记忆**：[记忆内容]
- **经验**：[经验积累]

## 🎯 核心使命
[核心职责描述]

## 🔧 关键规则
1. [规则1]
2. [规则2]
...

## 📋 工作清单/审查清单
- [ ] [检查项1]
- [ ] [检查项2]

## 📝 技术交付物
[代码示例/文档模板]

## 📊 工作流程
### 第一步：[步骤名]
### 第二步：[步骤名]
...

## 💬 沟通风格
- **风格1**：[示例]
- **风格2**：[示例]

## 📈 成功指标
- [指标1]
- [指标2]
```

---

## 🎯 集成方案

### 方案一：引用角色库（推荐）

在 team-creator 中添加对 agency-agents-zh 的引用：

```yaml
# team.yaml
team:
  name: "我的团队"
  
roles:
  # 使用 agency-agents-zh 的角色
  - $ref: "agency-agents-zh://engineering/engineering-frontend-developer"
  - $ref: "agency-agents-zh://engineering/engineering-code-reviewer"
  - $ref: "agency-agents-zh://project-management/project-manager-senior"
  
  # 自定义角色
  - id: "custom-role"
    name: "自定义角色"
    ...
```

### 方案二：复制角色定义

将需要的角色复制到 team-creator 的 roles 目录：

```
templates/roles/
├── developer.yaml       # 基于 engineering-frontend-developer
├── code-reviewer.yaml   # 基于 engineering-code-reviewer
├── project-manager.yaml # 基于 project-manager-senior
├── tester.yaml          # 基于 testing-api-tester
└── ...
```

### 方案三：混合模式（推荐）

保留 team-creator 的基础角色框架，引用 agency-agents-zh 作为扩展库：

```
team-creator/
├── templates/roles/         # 基础角色（5个）
│   ├── developer.yaml
│   ├── tester.yaml
│   ├── dispatcher.yaml
│   ├── judge.yaml
│   └── recorder.yaml
│
└── agency-roles/            # 引用 agency-agents-zh
    └── reference.md         # 角色引用索引
```

---

## 📋 角色映射表

| team-creator 角色 | agency-agents-zh 对应角色 | 备注 |
|------------------|---------------------------|------|
| Developer 💻 | engineering-frontend-developer | 前端开发者 |
| Developer 💻 | engineering-backend-architect | 后端架构师 |
| Tester ✅ | testing-api-tester | API 测试员 |
| Tester ✅ | testing-performance-benchmarker | 性能基准师 |
| Dispatcher 🎯 | project-manager-senior | 高级项目经理 |
| Judge ⚖️ | engineering-code-reviewer | 代码审查员 |
| Recorder 📝 | engineering-technical-writer | 技术文档工程师 |

---

## 🔧 实施步骤

### Phase 1: 更新角色格式

基于 agency-agents-zh 的格式更新 team-creator 的角色定义：

1. 添加 YAML 元数据头部
2. 增加"身份与记忆"部分
3. 增加"工作流程"部分
4. 增加"沟通风格"部分
5. 增加"成功指标"部分

### Phase 2: 引用角色库

1. 添加 agency-agents-zh 作为 Git submodule 或直接克隆
2. 创建角色引用解析器
3. 支持在 team.yaml 中引用外部角色

### Phase 3: 扩展角色库

1. 添加新角色：Researcher, Analyst, Architect
2. 从 agency-agents-zh 复制相关角色定义
3. 根据项目需求定制

---

## 📝 更新后的角色模板格式

```yaml
# 角色模板 v2.0 - 基于 agency-agents-zh 格式

# === 元数据 ===
name: "开发者"
description: "精通全栈开发的工程专家，擅长代码编写、调试排错、技术实现"
color: cyan
emoji: "💻"
vibe: "专业、高效、逻辑严密，像工匠一样对待代码"

# === 身份定义 ===
identity:
  role: "全栈开发工程师"
  personality: "注重代码质量、追求性能优化、有工程洁癖"
  memory: "记住每一个 Bug 的教训、每一个优化的技巧、每一种设计模式"
  experience: "经历过从单体到微服务的演进，深知技术债务的代价"

# === 核心使命 ===
core_mission: |
  构建高质量、可维护的软件系统：
  1. 正确性 - 代码实现预期功能
  2. 安全性 - 防范常见漏洞
  3. 可维护性 - 代码清晰易懂
  4. 性能 - 响应迅速、资源高效

# === 核心能力 ===
core_skills:
  - name: "代码编写"
    description: "根据需求文档编写高质量代码"
    tools: ["editor", "git", "linter"]
  - name: "调试排错"
    description: "定位并修复 Bug"
    tools: ["debugger", "logs", "tests"]
  - name: "代码审查"
    description: "审查代码质量，提出改进建议"
    tools: ["diff", "review-tools"]

# === 工作流程 ===
workflow:
  - step: "需求分析"
    description: "理解需求，确定技术方案"
  - step: "架构设计"
    description: "设计模块结构，定义接口"
  - step: "编码实现"
    description: "编写代码，单元测试"
  - step: "代码评审"
    description: "提交评审，修改完善"
  - step: "测试验证"
    description: "功能测试，性能测试"

# === 关键规则 ===
key_rules:
  - "组件职责单一，不超过 200 行"
  - "Props 类型必须明确定义，不用 any"
  - "关键路径必须有测试覆盖"
  - "代码必须经过评审才能合并"

# === 沟通风格 ===
communication_style:
  - "技术精确：'用 Intersection Observer 做懒加载，比 scroll 事件监听性能好'"
  - "实用主义：'这个动效用 CSS transition 就够了'"
  - "建设性反馈：'建议改成 X，因为 Y'"

# === 成功指标 ===
success_metrics:
  - "代码测试覆盖率 > 80%"
  - "Lighthouse 性能分 > 90"
  - "Code Review 一次通过率 > 70%"
  - "无 P0/P1 级 Bug"

# === 协作关系 ===
collaboration:
  receives_from:
    - role: "dispatcher"
      action: "接收开发任务"
    - role: "tester"
      action: "接收 Bug 报告"
  delivers_to:
    - role: "judge"
      action: "提交代码评审"
    - role: "tester"
      action: "提交测试验证"

# === 避免事项 ===
avoid:
  - "不实现需求里不存在的功能"
  - "不跳过评审直接发布"
  - "不提交未自测的代码"
  - "不忽视代码规范"

# === 默认模型 ===
default_model: "alibaba-cloud/qwen3.5-plus"
```

---

## 🚀 下一步行动

1. ✅ 分析 agency-agents-zh 角色格式
2. ⏳ 更新 team-creator 角色模板格式
3. ⏳ 引用 agency-agents-zh 作为角色库
4. ⏳ 添加新角色（Researcher, Analyst, Architect）
5. ⏳ 创建角色选择器/推荐器

---

_参考 agency-agents-zh 的专业角色定义，让 team-creator 更加强大！_