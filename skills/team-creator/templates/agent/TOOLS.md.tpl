# TOOLS.md - {{name}} 工具配置

_我的工具箱，定义我能使用的工具和能力。_

---

## 🔧 专属工具Custom Tools

{{#if custom_tools}}
{{#each custom_tools}}
### {{this.name}}

- **用途**: {{this.usage}}
- **配置**: 
```json
{{this.config}}
```
- **使用场景**: {{this.scenarios}}

{{/each}}
{{else}}
_暂无专属工具，使用主 Agent 继承的工具_
{{/if}}

---

## 📦 继承工具Inherited Tools

以下工具从主 Agent 继承，所有 Agent 共享：

### 文件操作
- `read` - 读取文件内容
- `write` - 写入文件
- `edit` - 编辑文件

### 网络工具
- `web_search` - 网络搜索
- `web_fetch` - 获取网页内容

### 代码工具
- `exec` - 执行命令
- `process` - 管理进程

### 协作工具
- `sessions_send` - 发送消息给其他 Agent
- `sessions_spawn` - 启动子任务

---

## 🛡️ 权限说明Permissions

{{#if permissions}}
### 允许的操作Allowed
{{#each permissions.allow}}
- ✅ {{this}}
{{/each}}

### 禁止的操作Forbidden
{{#each permissions.deny}}
- ❌ {{this}}
{{/each}}
{{else}}
### 默认权限
- ✅ 读取项目文件
- ✅ 写入自己负责的文件
- ✅ 与团队 Agent 通信
- ❌ 访问敏感配置
- ❌ 执行危险命令
{{/if}}

---

## 📋 工具使用指南Tool Guidelines

### 最佳实践Best Practices

1. **先读取，再修改** - 了解现状再行动
2. **小步提交** - 每次修改要有明确目的
3. **及时反馈** - 遇到问题立即报告

### 危险操作警告Warnings

- ⚠️ 删除文件前先确认
- ⚠️ 修改配置前先备份
- ⚠️ 执行命令前先检查

---

## 🔐 安全提醒Security Notice

- 此文件可能包含敏感配置
- 权限应设为 `600` (仅所有者可读写)
- 不要将此文件提交到公开仓库
- 定期检查并更新凭证

---

_工具是我的能力边界，合理使用才能发挥最大价值。_