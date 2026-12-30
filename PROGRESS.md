# ijhub 项目改造进度

> 最后更新：2026-12-30　首页总版本：2.6.0　全站 59 个内页 + 首页 1 个
> 本文件只记录「页面改造」进度，每轮改完由开发侧更新。

## 一、总览

| 模块 | 目录 | 页面数 | 双模式探究 | 画布主题适配 | 模块合并 | 版本 |
|---|---|---|---|---|---|---|
| 光学 | `optics/` | 7（原 10） | ✅ 已完成（探究卡已在实验区上方） | ✅ | ✅ 反射页、折射页内含多个模块 | 第 3 版 ×2，第 2 版 ×5 |
| 力学 | `mechanics/` | 20 | ⬜ 待改 | ✅ | ⬜ 待评估 | 第 1 版 |
| 运动学 | `motion/` | 8 | ⬜ 待改 | ✅ | ⬜ 待评估 | 第 1 版 |
| 电与磁 | `electricity/` | 4 | ⬜ 待改 | ✅ | ⬜ 待评估 | 第 1 版 |
| 生物 | `biology/` | 7 | ⬜ 待改 | ✅（透明背景透出面板色） | ⬜ 待评估 | 第 1 版 |
| 地球与宇宙 | `earth/` | 4 | ✅ 已完成（探究卡已在实验区上方） | ✅ 4 页均为 three.js WebGL 3D 场景（深空固定色，程序化纹理） | — | 第 3 版 ×3（day-night / moon-phase / seasons），第 2 版 ×1（solar_system） |
| 数学 | `math/` | 1 | ⬜ 待改 | ✅ | — | 第 1 版 |
| 历史 | `history/` | 1 | ⬜ 待改 | ✅ | — | 第 1 版 |
| 习题 / 资源下载 / 工具页 | `exercises/` `download/` 根目录 | 7 | — 非实验页 | ✅ | — | 第 1 版 |

**探究式改造进度：11 / 52 个实验页（21%）**

## 二、已完成：光学 7 页

### 2.1 合并关系（10 → 7）

| 现在的页面 | 版本 | 合并进来的旧页 | 页内模块（tab） |
|---|---|---|---|
| `reflection.html` 光的反射与平面镜成像 | 第 3 版 | `plane-mirror.html`（已删除） | ① 光的反射定律　② 平面镜成像 |
| `refraction.html` 光的折射与全反射 | 第 3 版 | `total-reflection.html`、`water-fish.html`（已删除） | ① 折射规律　② 全反射　③ 水中鱼虚像 |
| `convex-lens.html` 凸透镜成像 | 第 2 版 | — | 单模块 |
| `concave-lens.html` 凹透镜成像 | 第 2 版 | — | 单模块 |
| `pinhole.html` 小孔成像 | 第 2 版 | — | 单模块 |
| `eye-correction.html` 眼睛与视力矫正 | 第 2 版 | — | 单模块 |
| `dispersion.html` 光的色散 | 第 2 版 | — | 单模块 |

合并页用法：标题下方先是一排模块 tab（`IJLab.tabs()` 生成），再是「学习模式」开关；
模块切换用 hash 记忆（`reflection.html#mirror`、`refraction.html#total`、`#fish`），切到隐藏模块时会自动触发一次 resize 重绘画布。
旧链接 `plane-mirror.html` / `total-reflection.html` / `water-fish.html` 已删除（站内已无引用）。

### 2.2 双模式（全部 7 页）

每页标题下方有 `学习模式 [探究模式] [作业模式]` 分段开关，偏好存 `localStorage.ijhub_lab_mode`，全站共用。
探究模式下隐藏左栏定理表（`.case-table`）与读数里的结论句（`.hw-only`），只在「得出正确结论」后给出定律原文；作业模式反之。

| 页面 / 模块 | 探究问题核心 |
|---|---|
| 凸透镜成像 | u 由大到小经过 2f、f 时像的倒正/大小/虚实变化 |
| 凹透镜成像 | 是否恒为正立缩小虚像 |
| 反射定律 | 反射角与入射角的关系 |
| 平面镜成像 | 物距改变时像距、像高、正倒的变化 |
| 小孔成像 | 像高 h 与 H、u、v 的关系（h/H = v/u） |
| 折射规律 | 光疏↔光密时折射角与入射角的大小关系 |
| 全反射 | 全反射条件、临界角 C |
| 水中鱼虚像 | 视深小于实深的原因、临界角全反射 |
| 眼睛与视力矫正 | 近视/远视成像位置与矫正透镜 |
| 光的色散 | 各色光折射率与偏折顺序 |

### 2.3 地球与宇宙 4 页（全部 3D 化）

| 页面 | 版本 | 探究问题核心 | 备注 |
|---|---|---|---|
| `day-night.html` 地球自转与昼夜交替 | 第 3 版 | 同一时刻是否各地都是白天？自转周期与晨昏线 | 改为 three.js 3D 地球：程序化大陆纹理、地轴倾斜 23.5°、经纬网、晨昏线、太阳直射点与北京参考经线标记；拖动时间滑块改地方时，显示直射点经度与北京昼夜；拖动旋转 / 缩放 / 底部状态条 |
| `moon-phase.html` 月相变化与日月食 | 第 3 版 | 月相成因与周期、日食月食三球位置 | 改为 three.js 3D 日地月：月球轨道、日地月连线、日食月球本影锥 / 月食地球本影锥（月全食时月球变暗红）；保留「月相变化 / 日食演示 / 月食演示」三 tab；右上角新增「从地球看」2D 实时预览；拖动旋转 / 缩放 / 底部状态条 |
| `seasons.html` 地球公转与四季变化 | 第 3 版 | 直射点在南北回归线间往返、四季成因 | 改为 three.js 3D 公转：太阳、公转轨道、四大节气标记、固定倾斜地轴与纬线（赤道 / 回归线 / 极圈）、晨昏线、直射点、太阳光线；「公转全景 / 地球特写」视角切换；拖动旋转 / 缩放 / 底部状态条 |
| `solar_system.html` 太阳系 3D 尺度模型 | 第 2 版 | 真实比例下行星有多小、太阳系有多空 | **仿照资料库 `solar-system-3d-explainer` 重做**：three.js（`shared/three.min.js`，UMD 非模块）+ WebGL 程序化行星纹理、轨道、小行星带、星空、土星环；「可读比例 / 真实比例」对数插值切换；拖动旋转、滚轮/双指缩放、点击或侧栏按钮聚焦行星并显示资料卡；画布左下实时显示「地球此刻宽 X px」；无 WebGL 时给降级提示 |

> 3D 页统一模式：自带 `shared/three.min.js`（UMD），WebGL 不可用时降级提示；星空背景、程序化纹理、HTML 标签投影、左下状态条（`.gl-pill`）与 `solar_system.html` 一致；页面不含 emoji，不依赖 `canvas-theme.js`。

## 三、待改清单（还剩 41 个实验页）

### 力学 `mechanics/` 20 页 —— 第 1 版，待改
`lever`（杠杆平衡）、`pulley`（滑轮与滑轮组）、`inclined-plane`（斜面）、`buoyancy`（浮力）、`archimedes`（阿基米德原理）、`floating-sinking`（浮沉条件）、`submarine`（潜水艇）、`hot-air-balloon`（热气球）、`pressure`（压强）、`liquid-pressure`（液体压强）、`communicating-vessels`（连通器）、`atmospheric-pressure`（大气压）、`friction`（摩擦力）、`force-balance`（二力平衡）、`inertia`（惯性）、`rocket`（反冲运动）、`free-fall`（自由落体）、`pendulum`（单摆）、`roller-coaster`（过山车）、`spring-oscillator`（弹簧振子）

### 运动学 `motion/` 8 页 —— 第 1 版，待改
`motion-graph`、`accelerated-motion`、`braking`、`relative-motion`、`projectile`、`circular-motion`、`train-bridge`、`chase-meeting`

### 电与磁 `electricity/` 4 页 —— 第 1 版，待改
`series-circuit`、`parallel-circuit`、`ohm-law`、`electromagnet`

### 生物 `biology/` 7 页 —— 第 1 版，待改
`cell-structure`、`heart-circulation`、`photosynthesis`、`reflex-arc`、`digestive-system`、`respiratory-system`、`classification`

### 数学 `math/` 1 页 —— 第 1 版，待改
`trigonometry`（三角函数变化曲线图）

### 历史 `history/` 1 页 —— 第 1 版，待改
`timeline`（中国历史时间轴）

> 候选合并（力学，待确认）：浮力组 5 页 → 2 页；压强组 4 页 → 3 页；能量组 4 页 → 2 页。确认后再动。

## 四、labs.js 里尚未建页面的条目（共 50 条：41 条 `#` + 9 条指向不存在的文件）

侧栏和卡片里数出来的页数会比真实文件多，就是这些占位（光学现为 7 页 + 1 条「显微镜与望远镜」占位，侧栏显示 8）：

| 分组 | 占位条数 | 说明 |
|---|---|---|
| 数学 | 7 | 仅 `trigonometry` 存在 |
| 光学 | 1 | 「显微镜与望远镜」 |
| 声学 | 2 | 全占位，无 `acoustics/` 目录 |
| 电与磁 | 6 | 仅 4 页存在 |
| 化学 | 8 | 6 条 `#`，另 2 条（`solubility`/`ph-indicator`）指向 `chemistry/` 但目录尚未建立，点了会 404 |
| 生物 | 3 | 7 页存在 |
| 地理 | 5 | 4 页存在 |
| 历史 | 2 | 仅 `timeline` 存在 |
| 语文 / 英语 / 道法 | 3 / 4 / 2 | 全占位（语文仅 1 条外链） |
| 习题 | 7 | `exercises/` 下只有 `quiz.html`，另 7 个学科题库文件不存在 |

## 五、改造规则（每轮照此执行，已写入 AGENTS.md）

1. **双模式**：每页在 `IJVersion.render` 前调用 `IJLab.init({ panel, question, guess, tip, record, conclude })`，见 `shared/common.js` 6.6 节；样式在 `shared/style.css` 第 15 节。
2. **合并页**：一页放多个 `.lab[data-mod][data-label]`，每模块一套独立 aside + `.lab-main`（原 `<main>` 改 `<div class="lab-main">`，全页只留外层 `<main id="main-content">`）；模块内 id 一律加前缀（`m_` / `t_` / `f_`），JS 内字符串同步替换；`IJLab.init` 传 `panel: '模块名'` 决定探究卡归属；`IJLab.tabs()` 自动生成 tab 条并管理显隐（样式在 `shared/style.css` 第 16 节）。
3. **版本号**：单页改内容（新增探究卡、合并模块）→ `page` +1；纯主题/样式/批量改动不动版本号。
4. **外观**：沿用现有 `.lab-side` / `.stage` / `.readout` 版式，探究模式把「探究任务」卡放在实验板块（`.lab`）上方，不新增侧栏项。
5. **主页**：卡片自动读 `shared/labs.js`，新增/合并实验页只需改 `labs.js`；「精选」固定 10 个写在 `index.html` 的 `FEATURED_IDS`（现含 `refraction`）。

## 六、待办 Backlog（用户 2026-12-29 指定）

| # | 事项 | 影响范围 | 状态 |
|---|---|---|---|
| 1 | **语文 · 诗人传记更新** —— 补新的诗人/词人传记，并同步到语文卡片（现 `labs.js` 语文第 1 条「诗人生平」是外链资料库，更新时一并确认是继续外链还是做成本地页面 `chinese/poets.html`） | `shared/labs.js` 语文分组；新建页面（若做本地页）或多份传记文稿 | ⬜ 待办 |
| 2 | **探究任务卡移到实验区上方** —— 探究模式下「探究任务」卡在实验板块（左栏 + 画布）上面；作业模式该卡隐藏，不变 | `shared/common.js` 的 `IJLab.init` 已改为插到 `.lab` / `#mod-*` 之前；样式 `.inquiry` 上边距改 0 | ✅ 已完成（optics 7 页 + earth 4 页；其余学科改造时自动沿用） |
| 3 | **earth 其余 3 页是否也做成 3D**（`day-night` / `moon-phase` / `seasons` 目前仍是原 2D 画布，只加了探究模式） | 3 个 html + 各自 WebGL 场景 | ✅ 已完成（2026-12-30，三页均升第 3 版） |

## 七、变更流水

| 日期 | 内容 | 交付 |
|---|---|---|
| 2026-12-18 | 合并共享层、31 页同步 | `ijhub_2026-12-18` |
| 2026-12-25 | v2.5.0：全站双色背景与无障碍、删 exercises/index、上新/最近查看入全部 | `ijhub_2026-12-25` `_1` `_2` |
| 2026-12-26 | biology 7 页、earth 2 页画布透明背景 | `ijhub_2026-12-26` `_1` |
| 2026-12-29 | 光学 10 页改双模式并升第 2 版；上新→精选 10 个；侧栏资源下载改滚动定位 | `ijhub_2026-12-29` |
| 2026-12-29 | 光学合并 10 → 7 页（反射并平面镜、折射并全反射/水中鱼），`reflection`/`refraction` 升第 3 版；新增 `PROGRESS.md` | `ijhub_2026-12-29_1` |
| 2026-12-30 | 探究任务卡移到实验区上方（optics 7 页）；earth 4 页加双模式探究卡并升第 2 版；`solar_system` 仿照 3D 太阳系模板重做为 three.js 尺度模型（新增 `shared/three.min.js`） | `ijhub_2026-12-30` |
| 2026-12-30 | earth 其余 3 页仿照 3D 模板改 three.js 场景并升第 3 版（day-night / moon-phase / seasons）；新增 MITNC-1.1 `LICENSE`；更新 README；首页总版本升 2.6.0 | `ijhub_2026-12-30_1` |
