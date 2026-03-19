# 🤝 贡献指南

感谢你对 OpenClaw Skills 项目的兴趣！

---

## 📋 贡献方式

### 1. 报告问题

如果你发现 Bug 或有功能建议：

1. 在 [Issues](https://github.com/d9g/openclaw-skills/issues) 中搜索是否已有相关问题
2. 如果没有，创建新的 Issue，包含：
   - 问题描述
   - 复现步骤（如适用）
   - 预期结果
   - 实际结果

### 2. 提交代码

#### Fork 并克隆

```bash
# Fork 后克隆你的仓库
git clone https://github.com/YOUR_USERNAME/openclaw-skills.git
cd openclaw-skills
```

#### 创建分支

```bash
git checkout -b feature/my-new-skill
```

#### 添加 Skill

```bash
# 复制模板
cp -r templates/skill-template skills/my-skill

# 编辑文件
vim skills/my-skill/SKILL.md
```

#### 提交代码

```bash
git add .
git commit -m "feat: add my-skill"
git push origin feature/my-new-skill
```

#### 创建 Pull Request

1. 在 GitHub 上创建 Pull Request
2. 描述你的更改
3. 等待审核

---

## 📝 代码规范

### 目录结构

```
skills/my-skill/
├── SKILL.md              # 必需
├── README.md             # 推荐
├── package.json          # Node.js 项目必需
├── src/                  # 源代码
├── templates/            # 模板文件
├── config/               # 配置文件
└── tests/                # 测试文件
```

### SKILL.md 规范

```markdown
---
name: skill-name
version: 1.0.0
description: "简短描述"
author: 作者名
---

# 标题

## 功能描述
## 快速开始
## 配置说明
```

### 提交信息规范

```
feat: 添加新功能
fix: 修复 Bug
docs: 文档更新
refactor: 代码重构
test: 测试相关
chore: 其他更改
```

---

## ✅ PR 检查清单

- [ ] 代码可正常运行
- [ ] 包含必要的文档
- [ ] 更新了 SKILLS-INDEX.md
- [ ] 遵循代码规范
- [ ] 添加了测试（如适用）

---

## 📄 许可证

提交代码即表示你同意将代码以 MIT 许可证开源。

---

_感谢你的贡献！_ 🦞