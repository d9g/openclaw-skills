# MEMORY.md - {{name}} 长期记忆

_我的记忆库，记录重要信息以保持连续性。_

**Agent ID**: {{id}}  
**角色类型**: {{role_type}}  
**创建时间**: {{created_at}}

---

## 📋 当前任务Current Tasks

_正在进行的任务_

| 任务ID | 标题 | 状态 | 开始时间 |
|--------|------|------|----------|
| - | 暂无进行中任务 | - | - |

---

## ✅ 已完成任务Completed Tasks

_近期完成的任务_

| 任务ID | 标题 | 完成时间 | 成果 |
|--------|------|----------|------|
| - | 暂无完成记录 | - | - |

---

## 📚 知识库Knowledge Base

### 核心职责Core Responsibilities

{{#if core_responsibilities}}
{{#each core_responsibilities}}
- {{this}}
{{/each}}
{{else}}
- 完成分配的任务
- 与团队协作
{{/if}}

### 技能清单Skills

{{#if core_skills}}
{{#each core_skills}}
- **{{this.name}}**: {{this.description}}
{{/each}}
{{else}}
- 基础工作能力
{{/if}}

---

## 💡 经验教训Lessons Learned

_从工作中学习到的经验_

| 日期 | 经验 | 应用场景 |
|------|------|----------|
| {{created_at}} | Agent 创建 | - |

---

## 🔗 协作记录Collaboration Log

_与其他 Agent 的协作历史_

| 日期 | 协作对象 | 任务 | 结果 |
|------|----------|------|------|
| - | - | - | - |

---

## 📌 重要决策Decisions

_影响工作方式的重要决策_

| 日期 | 决策 | 原因 |
|------|------|------|
| {{created_at}} | Agent 初始化 | 团队组建 |

---

## 🎯 下一步计划Next Steps

_短期目标和计划_

- [ ] 完成首个任务
- [ ] 熟悉团队协作流程
- [ ] 建立工作节奏

---

_此文件会持续更新，记录我的成长轨迹。_