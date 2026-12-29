# ijhub 项目改造进度

> 最后更新：2026-12-29　首页总版本：2.5.0　全站 62 个内页 + 首页 1 个
> 本文件只记录「页面改造」进度，每轮改完由开发侧更新。

## 一、总览

| 模块 | 目录 | 页面数 | 双模式探究 | 画布主题适配 | 版本 |
|---|---|---|---|---|---|
| 光学 | `optics/` | 10 | ✅ 已完成 | ✅ | **第 2 版** |
| 力学 | `mechanics/` | 20 | ⬜ 待改 | ✅ | 第 1 版 |
| 运动学 | `motion/` | 8 | ⬜ 待改 | ✅ | 第 1 版 |
| 电与磁 | `electricity/` | 4 | ⬜ 待改 | ✅ | 第 1 版 |
| 生物 | `biology/` | 7 | ⬜ 待改 | ✅（本轮改透明背景透出面板色） | 第 1 版 |
| 地理 | `earth/` | 4 | ⬜ 待改 | ✅（`seasons`/`solar_system` 透明；`day-night`/`moon-phase` 为深空场景，保留夜空色） | 第 1 版 |
| 数学 | `math/` | 1 | ⬜ 待改 | ✅ | 第 1 版 |
| 历史 | `history/` | 1 | ⬜ 待改 | ✅ | 第 1 版 |
| 习题 / 资源下载 / 工具页 | `exercises/` `download/` 根目录 | 9 | — 非实验页 | ✅ | 第 1 版 |

**探究式改造进度：10 / 55 个实验页（18%）**

## 二、已完成：光学 10 页（探究 / 作业双模式，第 2 版）

每页标题下方有 `学习模式 [探究模式] [作业模式]` 分段开关，偏好存 `localStorage.ijhub_lab_mode`，全站共用；
探究模式下隐藏左栏定理表（`.case-table`）与读数里的结论句（`.hw-only`），只在「得出正确结论」后给出定律原文。

| 文件 | 标题 | 探究问题核心 |
|---|---|---|
| `convex-lens.html` | 凸透镜成像 | u 由大到小经过 2f、f 时像的倒正/大小/虚实变化 |
| `concave-lens.html` | 凹透镜成像 | 是否恒为正立缩小虚像 |
| `reflection.html` | 光的反射定律 | 反射角与入射角的关系 |
| `plane-mirror.html` | 平面镜成像 | 物距改变时像距、像高、正倒的变化 |
| `pinhole.html` | 小孔成像 | 像高 h 与 H、u、v 的关系（h/H = v/u） |
| `refraction.html` | 光的折射 | 光疏↔光密时光的偏折方向 |
| `total-reflection.html` | 全反射 | 全反射条件、临界角 |
| `dispersion.html` | 光的色散 | 各色光折射率与偏折顺序 |
| `eye-correction.html` | 眼睛与视力矫正 | 近视/远视成像位置与矫正透镜 |
| `water-fish.html` | 水中鱼虚像与全反射 | 视深小于实深的原因、临界角全反射 |

## 三、待改清单（还剩 45 个实验页）

### 力学 `mechanics/` 20 页 —— 第 1 版，待改
`lever`（杠杆平衡）、`pulley`（滑轮与滑轮组）、`inclined-plane`（斜面）、`buoyancy`（浮力）、`archimedes`（阿基米德原理）、`floating-sinking`（浮沉条件）、`submarine`（潜水艇）、`hot-air-balloon`（热气球）、`pressure`（压强）、`liquid-pressure`（液体压强）、`communicating-vessels`（连通器）、`atmospheric-pressure`（大气压）、`friction`（摩擦力）、`force-balance`（二力平衡）、`inertia`（惯性）、`rocket`（反冲运动）、`free-fall`（自由落体）、`pendulum`（单摆）、`roller-coaster`（过山车）、`spring-oscillator`（弹簧振子）

### 运动学 `motion/` 8 页 —— 第 1 版，待改
`motion-graph`、`accelerated-motion`、`braking`、`relative-motion`、`projectile`、`circular-motion`、`train-bridge`、`chase-meeting`

### 电与磁 `electricity/` 4 页 —— 第 1 版，待改
`series-circuit`、`parallel-circuit`、`ohm-law`、`electromagnet`

### 生物 `biology/` 7 页 —— 第 1 版，待改
`cell-structure`、`heart-circulation`、`photosynthesis`、`reflex-arc`、`digestive-system`、`respiratory-system`、`classification`

### 地理 `earth/` 4 页 —— 第 1 版，待改
`day-night`、`moon-phase`、`seasons`、`solar_system`

### 数学 `math/` 1 页 —— 第 1 版，待改
`trigonometry`（三角函数变化曲线图）

### 历史 `history/` 1 页 —— 第 1 版，待改
`timeline`（中国历史时间轴）

## 四、labs.js 里尚未建页面的条目（共 50 条：41 条 `#` + 9 条指向不存在的文件）

侧栏和卡片里数出来的页数会比真实文件多，就是这些占位：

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

1. **双模式**：每页在 `IJVersion.render` 前调用 `IJLab.init({ question, guess, tip, record, conclude })`，见 `shared/common.js` 6.6 节；样式在 `shared/style.css` 第 15 节。
2. **版本号**：单页改内容（新增探究卡）→ `page` 由 1 升 2；纯主题/样式/批量改动不动版本号。
3. **外观**：沿用现有 `.lab-side` / `.stage` / `.readout` 版式，探究卡放在主栏画布下方，不新增侧栏项。
4. **主页**：卡片自动读 `shared/labs.js`，新增实验页只需登记一条；「精选」固定 10 个写在 `index.html` 的 `FEATURED_IDS`。

## 六、变更流水

| 日期 | 内容 | 交付 |
|---|---|---|
| 2026-12-18 | 合并共享层、31 页同步 | `ijhub_2026-12-18` |
| 2026-12-25 | v2.5.0：全站双色背景与无障碍、删 exercises/index、上新/最近查看入全部 | `ijhub_2026-12-25` `_1` `_2` |
| 2026-12-26 | biology 7 页、earth 2 页画布透明背景 | `ijhub_2026-12-26` `_1` |
| 2026-12-29 | 光学 10 页改双模式并升第 2 版；上新→精选 10 个；侧栏资源下载改滚动定位 | `ijhub_2026-12-29` |
