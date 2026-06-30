# pick-car-skill · 买车评测决策 Skill

> 基于公开数据的智能购车参考工具，帮你做更聪明的买车决策。
> **不做裁判，做情报官。** 呈现数据+场景权衡，不替用户拍板。

---

## 项目介绍

**pick-car-skill** 是一个面向 Claude Code / OpenClaw / Codex 等 AI 编程助手的 skill（技能包），用于 **新车选购评测决策**（≤30万价位）。

核心能力：
- **需求收集**：自动引导用户说出预算、用车场景、关注优先级
- **车型筛选**：按画像查内置知识库，快速定位候选车型
- **专业分析**：6 个 sub-skill 覆盖价格、续航、空间、智驾、品牌口碑、综合对比
- **数据驱动**：内置车型知识库（含完整配置对比表），引用公开数据，标注来源
- **法律风控**：基于真实车评人诉讼案例，避免侵权风险

---

## 目录结构

```
pick-car/
├── SKILL.md                      ← 主 skill（需求收集器 + 路由器）
├── sub-skills/                   ← 专业分析模块
│   ├── price-analysis.md         # 价格/落地分析
│   ├── range-battery.md          # 续航/电池分析
│   ├── space-comfort.md          # 空间/舒适性分析
│   ├── intelligent-driving.md    # 智驾分析
│   ├── brand-reputation.md       # 品牌口碑分析
│   └── comparison-decision.md    # 综合对比决策
├── knowledge/                    ← 知识库
│   ├── risk-control.md           # 法律风控指南
│   ├── brand-insights.md         # 品牌深度洞察
│   ├── common-knowledge.md       # 汽车常识库
│   ├── disclaimer.md             # 免责声明
│   ├── vehicle-data/             # 车型数据知识库
│   │   ├── README.md             # 数据维护指南
│   │   ├── schema.md             # 数据字段定义
│   │   └── brands/               # 品牌目录
│   │       ├── TEMPLATE.md       # 新建车型模板
│   │       ├── byd/              # 比亚迪
│   │       │   ├── README.md     # 车型概览速查表
│   │       │   └── *.md          # 各车型数据
│   │       ├── aion/             # 埃安
│   │       └── ...               # 更多品牌
├── bin/install.js                # 安装脚本
├── package.json
└── README.md                     ← 本文件
```

---

## 安装与使用

### 前置条件

- 已安装对应 CLI 工具（Claude Code / OpenClaw / Codex 之一）
- 节点环境正常

### 方式一：Claude Code 安装

```bash
# 1. 进入项目目录
cd /path/to/pick-car

# 2. 创建软链接到 Claude Code 的 skills 目录
# Linux / macOS:
mkdir -p ~/.claude/skills
ln -sf "$(pwd)" ~/.claude/skills/pick-car

# 3. 检查是否生效
ls -la ~/.claude/skills/pick-car
# 应显示: pick-car -> /path/to/pick-car
```

**注意事项：**
- 软链接必须在 Claude Code **启动前**创建好，否则需要重启才能识别
- 软链接路径直接指向项目根目录（SKILL.md 所在的目录）
- 如果 `~/.claude/skills/` 不存在，先创建
- 软链接名称 `pick-car` 必须和 SKILL.md 中的 `name` 字段一致

### 方式二：OpenClaw 安装

```bash
# 1. 安装 openclaw（如果尚未安装）
npm install -g openclaw

# 2. 添加 skill
openclaw skill add /path/to/pick-car

# 3. 列出已安装的 skill
openclaw skill list
```

**注意事项：**
- OpenClaw 会自动处理 skill 发现路径，不需要手动创建软链接
- 如果 SKILL.md 中 `name` 字段名被占用，用 `--force` 覆盖

### 方式三：Codex 安装

```bash
# 1. 将 skill 复制或链接到 Codex 的 skills 目录
# Codex 默认读取 ~/.agents/skills/ 下的技能
mkdir -p ~/.agents/skills
ln -sf "$(pwd)" ~/.agents/skills/pick-car

# 2. 验证
ls -la ~/.agents/skills/pick-car
```

**注意事项：**
- Codex 的 skill 目录因版本不同可能为 `~/.codex/skills/` 或 `~/.agents/skills/`，请查阅对应版本文档
- 部分 Codex 版本需要重启终端会话才能识别新 skill

### 验证安装是否成功

```bash
# 检查 skill 文件结构是否完整
ls ~/.claude/skills/pick-car/
# 应至少有: SKILL.md  sub-skills/  knowledge/
```

然后在对应的 CLI 中触发 skill：

```
"帮我选辆车，预算15万左右，纯电SUV，家用"
"对比海狮06EV和宋PLUS EV"
"埃安i60值得买吗"
```

---

## 数据维护

### 车型数据位置

```
knowledge/vehicle-data/brands/
  ├── byd/           # 比亚迪
  │   ├── README.md  # 品牌车型概览表（按预算/能源/车型快速筛选）
  │   ├── seagull.md # 单个车型完整数据
  │   └── ...
  ├── aion/          # 埃安（待填充）
  ├── netauto/       # 零跑（待填充）
  └── ...            # 按需添加更多品牌
```

### 添加新车数据

参考 `knowledge/vehicle-data/brands/TEMPLATE.md` 模板：

```bash
cp brands/TEMPLATE.md brands/[品牌]/[车型].md
# 按模板填写：基本信息 → 共用参数 → 配置对比表 → 版本解读 → 实测数据 → 用户反馈 → 风险关注点
```

### 数据更新频率

| 数据类型 | 建议周期 |
|---------|---------|
| 指导价/优惠 | 月度更新 |
| 车型配置 | 季度更新 |
| 实测数据 | 季度更新 |
| 用户投诉数据 | 月度更新 |

文件头 `last-updated` 超 3 个月的，skill 会标注"可能已过时"。

---

## 开发指南

### 添加新 sub-skill

1. 在 `sub-skills/` 下创建 `[功能名].md`
2. 在 `SKILL.md` 的"路由选择矩阵"表中注册
3. 确保遵守 `risk-control.md` 中的表达规范

### 添加新品牌

1. 在 `brands/` 下创建 `[品牌名]/` 目录
2. 创建 `README.md`（车型概览表，参考 byd/README.md）
3. 逐车型按 TEMPLATE.md 填充数据
4. 确保 `last-updated` 日期准确

### 法律合规

所有包含品牌评价的输出**必须**遵守 `knowledge/risk-control.md`：
- ✅ 数据标注来源，用"据XXX"转述
- ❌ 禁止"千万别买""智商税"等绝对化否定
- ✅ 呈现权衡，不替用户判罚
- ❌ 禁止未经实测下定论
- ✅ 每轮输出末尾附免责声明

---

## 常见问题

**Q：为什么在 Claude Code 中看不到这个 skill？**
A：软链接必须在启动前创建好。如果启动后创建，需要重启会话。另外确保软链接路径完整且 SKILL.md 语法正确。

**Q：车型数据不够准确怎么办？**
A：数据来源包括官网、工信部申报、懂车帝、车质网等。如果发现错误，可以直接编辑对应车型文件修正，并更新 `last-updated` 日期。

**Q：可以用于二手车评估吗？**
A：本 skill 专注于 **新车** 评测（≤30万），没有维护二手车数据。

**Q：数据好久没更新了，会不会过时？**
A：文件头标注了 `last-updated`。超 3 个月未更新的数据，skill 会标注"可能已过时"。建议按更新频率表定期维护。

---

## 待完善

当前车型信息仅完成了 **比亚迪系的基础初始化**（含海洋网/王朝网主力车型），其他品牌数据有待后续补充：

| 品牌 | 状态 |
|------|------|
| 比亚迪（BYD） | ✅ 已完成基础数据（海鸥、海豚、海狮系列、宋系列、元PLUS、驱逐舰05等） |
| 埃安（Aion） | ⚠️ 部分填充（Aion Y 系列基础数据） |
| 零跑、长安、吉利、特斯拉、小鹏、极氪等 | ❌ 待添加 |

**后续优化方向：**
- 补充更多品牌车型数据（零跑、长安深蓝、吉利银河、特斯拉等）
- 增加实测数据覆盖（续航达成率、充电速度、能耗等）
- 完善用户投诉/口碑数据
- 数据时效性持续维护

## License

MIT
