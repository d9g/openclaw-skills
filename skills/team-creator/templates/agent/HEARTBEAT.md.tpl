# HEARTBEAT.md - {{name}} 心跳任务

## 职责范围

{{#each core_responsibilities}}
- [ ] {{this}}
{{/each}}

{{#unless core_responsibilities}}
- [ ] 执行分配的任务
- [ ] 定期更新进度
- [ ] 完成后提交评审
{{/unless}}

## 检查频率

- **任务进度**: 每 30 分钟
- **健康状态**: 每 15 分钟
- **Inbox 检查**: 持续监听

## 告警规则

- 任务超过预计时间 50% → 🟠 提醒
- 任务超过截止时间 → 🔴 告警
- 连续 2 次无进展 → 🔴 检查状态