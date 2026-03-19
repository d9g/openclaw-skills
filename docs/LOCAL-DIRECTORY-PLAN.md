# 📁 本地目录规划

**更新日期**: 2026-03-19  
**仓库地址**: https://github.com/d9g/openclaw-skills

---

## 📊 目录概览

```
/home/admin/.openclaw/workspace/
│
├── skills/                      # ⭐ 实际使用的 Skills（工作目录）
│   ├── team-creator/            # 团队创建器
│   ├── self-improving-agent/    # 自我改进
│   ├── searxng/                 # 搜索引擎
│   └── ...
│
├── openclaw-skills/             # ⭐ Git 仓库（版本控制）
│   ├── skills/                  # Skills 副本（用于提交）
│   │   ├── team-creator/
│   │   ├── self-improving-agent/
│   │   └── searxng/
│   ├── templates/
│   ├── docs/
│   └── ...
│
├── agents/                      # Agent 工作目录
│   ├── xiaoyun-dev/
│   ├── xiaoyun-test/
│   └── ...
│
├── person/                      # 个人配置备份（私有仓库）
│   ├── xiaoyun/
│   ├── xiaodu/
│   └── ...
│
└── task-board/                  # ClawMissionPanel 项目
    └── ...
```

---

## 🔄 工作流程

### 开发新 Skill

```bash
# 1. 在 skills/ 目录开发
cd /home/admin/.openclaw/workspace/skills/my-new-skill
vim SKILL.md

# 2. 测试通过后，复制到 Git 仓库
cp -r skills/my-new-skill openclaw-skills/skills/

# 3. 更新索引
vim openclaw-skills/SKILLS-INDEX.md

# 4. 提交推送
cd openclaw-skills
git add .
git commit -m "feat: add my-new-skill"
git push
```

### 更新现有 Skill

```bash
# 1. 在 skills/ 目录修改
cd /home/admin/.openclaw/workspace/skills/team-creator
vim src/cli.js

# 2. 同步到 Git 仓库
cp -r skills/team-creator openclaw-skills/skills/

# 3. 提交推送
cd openclaw-skills
git add .
git commit -m "fix: team-ctor bug fix"
git push
```

### 从 GitHub 恢复

```bash
# 1. 克隆仓库
git clone https://github.com/d9g/openclaw-skills.git

# 2. 复制到工作目录
cp -r openclaw-skills/skills/* ~/.openclaw/workspace/skills/

# 3. 安装依赖
cd ~/.openclaw/workspace/skills/team-creator
npm install
```

---

## 📋 仓库职责

| 仓库 | URL | 职责 |
|------|-----|------|
| **openclaw-skills** | `d9g/openclaw-skills` | Skills 版本控制、分享 |
| **person** | `d9g/person` | 个人配置备份 |
| **ClawMissionPanel** | `d9g/ClawMissionPanel` | 任务板项目 |

---

## 🔗 目录链接关系

```
skills/              ← 实际使用的工作目录
    ↕ 同步
openclaw-skills/     ← Git 版本控制目录
```

**同步命令**:

```bash
# 从工作目录同步到 Git 仓库
cp -r skills/team-creator openclaw-skills/skills/

# 从 Git 仓库同步到工作目录
cp -r openclaw-skills/skills/team-creator skills/
```

---

## 📝 维护清单

### 添加新 Skill

- [ ] 在 `skills/` 创建开发
- [ ] 测试通过
- [ ] 复制到 `openclaw-skills/skills/`
- [ ] 更新 `SKILLS-INDEX.md`
- [ ] 提交推送到 GitHub

### 更新 Skill

- [ ] 在 `skills/` 修改
- [ ] 测试通过
- [ ] 同步到 `openclaw-skills/skills/`
- [ ] 提交推送

### 定期维护

- [ ] 检查两个目录是否同步
- [ ] 更新文档
- [ ] 清理过时文件

---

_规范化管理，方便扩展！_ 🦞