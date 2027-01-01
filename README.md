# ijhub · 初中全科动态学堂

> **Junior Interactive Hub** —— 把课本上抽象的图、公式和实验，变成能拖、能点、能改参数的动态模型。

![在线体验](https://img.shields.io/badge/在线体验-ijhub.ccwu.cc-22c55e)

![架构](https://img.shields.io/badge/架构-静态前端%20%2B%20Functions-3b82f6)

![交互实验](https://img.shields.io/badge/交互实验-52%20个-8b5cf6)

![Cloudflare Pages](https://img.shields.io/badge/部署-Cloudflare%20Pages-f97316)

![iPad 优先](https://img.shields.io/badge/适配-iPad%20%2F%20平板-64748b)

[![License: MITNC-1.1](https://img.shields.io/badge/License-MITNC--1.1-red.svg)](LICENSE)

**[ijhub.ccwu.cc](https://ijhub.ccwu.cc)** · 无需注册 · 无需下载 · 打开就能用的交互学习站

![ijhub 首页（浅色）](shared/hero-light.png)

---

## 这是什么

`ijhub` 是一个面向初中生的全科交互式学习站。它把物理、地理、生物、数学等学科里那些「只看图看不懂」的规律，做成了一页一实验的动态模型：

- **拖一下参数，画面立刻变**：拖动滑块、物体或光源，光路、受力、轨道、波形、细胞结构实时重算，读数和记录表跟着更新。
- **先探究，再给结论**：实验页支持「探究模式 / 作业模式」切换。探究模式隐藏定理表，按「提出问题 → 先猜一猜 → 动手实测 → 记录数据 → 得出结论」走一遍；作业模式直接亮出定理与公式，适合复习和做题。
- **打开就能用**：页面为 HTML / CSS / JS 静态文件，没有前端框架、没有构建步骤、没有账号体系，手机、平板、电脑浏览器直接访问；仅「记录导出加密」与「在线人数」两个可选功能调用 Pages Functions 接口（后者需 D1）。

站内目前有 **61 个页面**（60 个内页 + 首页），其中 **52 个交互实验页**，覆盖物理（光学、力学、运动学、电与磁）、地球与宇宙、生物、数学、历史，另有语文「历代诗人小传」资料页。

---

## 功能亮点

| 功能             | 说明                                                                                |
| -------------- | --------------------------------------------------------------------------------- |
| **交互实验**       | 52 个 Canvas 2D / WebGL 实验页，全部支持参数调节、实时读数与数据记录                                     |
| **探究 / 作业双模式** | 全站共用的学习模式开关（`localStorage.ijhub_lab_mode`）。52 个实验页已全部接入：光学 7、力学 20、运动学 8、电与磁 4、地球 4、生物 7、数学 1（历史时间轴为资料页，不设探究卡）         |
| **模块合并页**      | 反射与平面镜、折射与全反射 / 水中鱼虚像合并为同一页的多个 Tab，支持 `#mirror`、`#total`、`#fish` 深链               |
| **精选推荐**       | 首页固定展示 10 个画面表现与内容质量最好的实验（`index.html` 内 `FEATURED_IDS`）                          |
| **明暗主题**       | 浅色 / 深色 / 跟随系统三态，`<head>` 内联脚本提前上色，首帧不白闪                                          |
| **色觉无障碍**      | 红色盲 / 绿色盲 / 蓝色盲 / 全色盲四套配色，与明暗主题互斥；Canvas 绘图同样适配                                   |
| **3D 地球与宇宙**   | `earth/` 4 页全部用 three.js（WebGL）实时渲染：太阳系尺度模型（可读 / 真实比例切换）、地球自转昼夜、月相与日月食、地球公转四季；均支持拖动旋转、缩放与点击/滑块交互 |
| **习题库**        | 光学、力学、八上历史三套题库，支持选择、填空与背诵分组，实时判分与解析                                               |
| **本地记录**       | 做题记录、最近查看、主题偏好都存在浏览器本地；支持导出加密 `.log` 备份并在其他设备导入                                   |
| **搜索与全站导航**    | 侧栏三级手风琴分类导航 + 全站搜索页 + 统一的 404 / 反馈 / 支持页面                                         |
| **响应式与键盘可达**   | 以 iPad Safari 为主场景设计，手机端无横向溢出；跳转主内容、Tab 方向键、`aria-*` 语义齐备                         |

---

## 内容一览

| 模块       | 目录             | 页数 | 代表实验                                                   | 改造状态                       |
| -------- | -------------- | -: | ------------------------------------------------------ | -------------------------- |
| 物理 · 光学  | `optics/`      |  7 | 凸/凹透镜成像、反射与平面镜、折射与全反射、小孔成像、眼睛与视力矫正、光的色散                | 第 2 版 ×5 / 第 3 版 ×2，探究模式 ✅ |
| 物理 · 力学  | `mechanics/`   | 20 | 杠杆、滑轮组、浮力、压强、摩擦力、连通器、大气压、单摆、过山车、弹簧振子、斜面机械效率            | 第 2 版 ×20，探究模式 ✅            |
| 物理 · 运动学 | `motion/`      |  8 | 运动图像、火车过桥、匀变速直线运动、刹车问题、追及相遇、平抛、圆周运动                    | 第 2 版 ×8，探究模式 ✅             |
| 物理 · 电与磁 | `electricity/` |  4 | 串联 / 并联电路、欧姆定律、电磁铁                                     | 第 2 版 ×4，探究模式 ✅             |
| 地球与宇宙    | `earth/`       |  4 | **3D** 地球自转与昼夜、月相与日月食、太阳系尺度模型、地球公转与四季 | 全 3D 化；第 3 版 ×3 / 第 2 版 ×1，探究模式 ✅ |
| 生物       | `biology/`     |  7 | 细胞结构、心脏与血液循环、光合与呼吸、反射弧、消化系统、呼吸系统、动植物分类（**2027-01 整页重绘**，分类页改「分类路径」视图） | 第 2 版 ×7，探究模式 ✅             |
| 数学       | `math/`        |  1 | 三角函数图像                                                 | 第 2 版，探究模式 ✅                 |
| 历史       | `history/`     |  1 | 中国历史时间轴（资料页，不设探究卡）                                     | 第 1 版（版式与无障碍已统一）            |
| 语文       | `chinese/`     |  1 | 历代诗人小传：325 位诗人词人、十四卷，生平 / 家谱 / 逸闻              | 第 1 版                      |
| 习题       | `exercises/`   |  1 | 光学 / 力学 / 历史三套题库（`?subject=optic\|mechanics\|history`） | 第 2 版，明暗 / 色觉 / 键盘可达       |
| 资源下载     | `download/`    |  2 | 本站源码多网盘下载、初中全科电子课本                                     | 第 3 版（index）/ 第 2 版（textbook），重做版式与无障碍 |
| 站点工具页    | 根目录            |  4 | 搜索、404、意见反馈、支持我们                                       | —                          |

> `shared/labs.js` 里还有一批尚未建页的规划条目（化学、声学、英语、道法等），会作为占位出现在侧栏与卡片中；实际可用页面以本表和仓库目录为准。完整的改造进度、合并关系与待办见 [`PROGRESS.md`](PROGRESS.md)。

---

## 技术架构

本站刻意保持「零依赖、零构建」：克隆仓库即可部署，改完文件刷新即可生效。

- **渲染**：HTML5 Canvas 2D（绝大多数实验）+ WebGL / three.js r147（太阳系、地球自转、月相、四季 4 个 3D 场景，程序化生成纹理，不依赖外部图片）
- **语言**：原生 JavaScript（ES5 风格，IIFE 包裹，不使用 ES Module）与原生 CSS
- **样式**：CSS 自定义属性统一管理设计变量（`--bg` `--panel` `--ink` `--brand` `--line` 等），明暗与色觉方案通过根元素属性切换
- **后端**：两个 Cloudflare Pages Function —— `functions/api/sync.js` 为本地学习记录的导出文件提供加密与签名校验；`functions/api/stats.js` 统计并返回「当前在线 / 今日访问」人数与「你是今日第 X 人」序号（按「IP（IPv6 归并 /64）+ User-Agent」组合去重，整体经 SHA-256 加盐哈希后入库、不存原始 IP / UA；依赖 D1 绑定 `DB`）
- **部署**：Cloudflare Pages，无构建命令，直接发布仓库根目录

### 核心文件

| 文件                       | 作用                                                                                                                                             |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `shared/style.css`       | 全站样式：设计变量、明暗主题、色觉方案、侧栏、实验版式、探究卡、模块 Tab                                                                                                         |
| `shared/common.js`       | 全局脚本，暴露 `App`（色觉调色）、`IJIcon`、`IJMode`（明暗三态）、`IJToast`（替代 alert）、`IJVersion`（版本徽标）、`IJStats`（首页侧栏在线人数）、`IJNav`（侧栏手风琴）、`IJP`（Canvas 调色板）、`IJLab`（探究 / 作业双模式与合并页 Tab） |
| `shared/labs.js`         | 全站实验索引数据（`window.LABS_DATA`），首页卡片、侧栏、搜索共用                                                                                                      |
| `shared/optics.js`       | 光学作图公共库（光线、透镜、坐标与绘制辅助）                                                                                                                         |
| `shared/bio.js`          | 生物绘图底座：880×550 设计坐标系场景（等比铺满、平移缩放、点击取点）+ 绘图笔（圆角矩形 / 椭圆 / 平滑路径 / 粗管 / 引线标注 / 胶囊标签），biology 7 页共用 |
| `shared/canvas-theme.js` | Canvas 主题适配层：劫持 `getContext('2d')` 自动做深色亮度映射与色觉灰度处理，支持 `IJCanvas.bypass` 让夜空场景保持本色                                                             |
| `shared/three.min.js`    | three.js r147（UMD 版，非 ES Module），供太阳系 3D 页面使用                                                                                                  |
| `functions/api/sync.js`  | 记录导出 / 导入的加密与校验接口（密钥读取环境变量 `IJHUB_SECRET_KEY`）                                                                                                 |
| `functions/api/stats.js` | 在线人数统计接口：`POST ?action=ping` 打卡、`GET` 读取，返回 `{ online, today, day }`，ping 额外返回 `todayYou`（你是今日第 X 人，按 `day_visitors` 表当天首次出现排序，跨北京时间零点重新从 1 计数）；按「IP（`CF-Connecting-IP` → `X-Forwarded-For` → `X-Real-IP`，IPv6 归并 /64）+ User-Agent」哈希去重，不存原始 IP / UA；无 IP 时退回前端 visitor ID（D1 绑定 `DB`，`visits` / `day_visitors` 表首次调用自动创建）                                                                  |
| `PROGRESS.md`            | 页面改造进度、合并记录与待办清单                                                                                                                               |

### 目录结构

```text
ijhub/
├── index.html            首页：品牌区、精选实验、分类卡片、资源入口
├── search.html           全站搜索
├── feedback.html         意见反馈
├── support.html          支持我们
├── 404.html
├── PROGRESS.md           页面改造进度
├── LICENSE               MITNC-1.1 许可证
├── shared/               公共样式、脚本、实验索引与图片
│   ├── style.css
│   ├── common.js
│   ├── labs.js
│   ├── optics.js
│   ├── bio.js
│   ├── canvas-theme.js
│   ├── three.min.js
│   └── hero-light.png / hero-dark.png / new-icon.png
├── optics/               光学 7 页
├── mechanics/            力学 20 页
├── motion/               运动学 8 页
├── electricity/          电与磁 4 页
├── earth/                地球与宇宙 4 页
├── biology/              生物 7 页
├── math/                 数学 1 页
├── history/              历史 1 页
├── chinese/             语文 1 页（历代诗人小传）
├── exercises/            习题页 quiz.html 与题库数据 *-data.js
├── download/             资源下载 2 页
└── functions/api/        Cloudflare Pages Functions：记录加密接口 sync.js + 在线人数接口 stats.js
```

---

## 本地运行与部署

### 本地预览

```bash
git clone https://github.com/zhangzhangfish1127/ijhub.git
cd ijhub
python3 -m http.server 8080
# 打开 http://localhost:8080
```

如果还要调试接口（`functions/api/sync.js` 记录加密、`functions/api/stats.js` 在线人数），用 Wrangler 启动带 Functions 的本地环境：

```bash
# 只调试记录加密
npx wrangler pages dev . --binding IJHUB_SECRET_KEY=your-secret

# 连在线人数一起调（需要先建好 D1 数据库，见下方部署步骤）
npx wrangler pages dev . --binding IJHUB_SECRET_KEY=your-secret --d1 DB=<你的-database-id>
```

没有接口时网页照常工作：首页侧栏不显示在线人数，导出记录会提示「导出失败」。

### 部署到 Cloudflare Pages

1. 在 Cloudflare Pages 中连接本仓库；
2. **构建命令**留空，**输出目录**填 `/`（仓库根目录）；
3. 在 Pages 设置里配置环境变量 `IJHUB_SECRET_KEY`（未配置时会退回内置默认密钥，仅建议本地测试使用）；
4. **在线人数**：在 Cloudflare 控制台 → Storage & Databases → D1 新建一个数据库（名字随意），回到 Pages 项目 → 设置 → 绑定 → 添加 D1 数据库，**变量名填 `DB`**。表结构由 `functions/api/stats.js` 首次调用时自动创建，不需要手工执行 SQL；
5. 绑定自定义域名即可。

> 除「记录导出加密」与「在线人数」两个 Pages Functions 接口外，站点主体均为静态资源，也可以直接放到任何静态托管、对象存储或本地文件服务器上（在线人数接口还需要 D1 绑定 `DB`）。

---

## 开发约定

仓库坚持一套明确约束，保证页面静态可离线（两个接口相关功能除外）、对旧浏览器和 iPad Safari 友好：

- **禁止** ES Module、全局 `touchstart` 监听、`alert()`、emoji 图标（图标统一用 `IJIcon` 内联 SVG 线稿）；
- 所有脚本用 IIFE 包裹，页面引用公共资源统一走 `../shared/...` 相对路径；
- Canvas 使用 `aspect-ratio: 16/10` + 设备像素比（DPR）适配；背景不要写死颜色，用 `clearRect` 透出面板色；取色走 `App.getTheme()` / `IJP`；
- 页脚统一放 GitHub 链接，更新日期与版本号由 `IJVersion.render({ page: N })` 注入；
- **版本号规则**：单页修改内容（新增实验交互、算法、文案、数据、功能修复）时 `page` 加 1；只改版式、配色、公共外壳、全局样式或批量调整时不升版本；首页 `index.html` 使用总版本号（当前 `2.9.0`）；
- 新增或合并实验页先改 `shared/labs.js`；首页「精选」顺序改 `index.html` 的 `FEATURED_IDS`。

### 给实验页接入「探究 / 作业」双模式

在页面 `IJVersion.render(...)` 之前调用一次 `IJLab.init`，公共脚本会自动插入模式开关，并在探究模式下把「探究任务」卡放到实验区上方：

```js
IJLab.init({
  panel: 'reflect',            // 合并页里指定归属模块（对应 .lab[data-mod]），单模块页可省略
  question: '反射角与入射角有什么关系？',
  guess: {
    q: '增大入射角，反射角会怎么变？',
    options: ['跟着变大', '保持不变', '反而变小']
  },
  tip: '拖动光源改变入射角，记录三组数据。',
  record: {
    cols: ['入射角 i', '反射角 r'],
    get: function () { return [i.toFixed(1), r.toFixed(1)]; }   // 点击「记录当前读数」时取值
  },
  conclude: {
    q: '反射角与入射角的大小关系是？',
    options: ['反射角等于入射角', '反射角大于入射角', '两者无关'],
    answer: 0,                                                  // 正确选项下标
    hint: '对比记录表里的 i 和 r。',
    law: '反射角等于入射角，且三线共面、两线分居法线两侧。'      // 答对后显示的定律原文
  }
});
```

规则：`.inquiry` 卡由 `IJLab` 生成并对所有文案做 `esc()` 转义；探究模式下隐藏 `.case-table`（定理表）与 `.hw-only`（结论句），作业模式下隐藏 `.inquiry`。合并多模块的页面只需给每个模块写 `<section class="lab" data-mod="..." data-label="...">`，`IJLab.tabs()` 会自动生成 Tab 并管理显隐与 hash 记忆。

---

## 无障碍与响应式

- **明暗三态**：右上角切换浅色 / 深色 / 跟随系统，偏好存 `localStorage.ijhub_mode`；
- **色觉方案**：正常、红色盲、绿色盲、蓝色盲、全色盲五种，存 `localStorage.colorTheme`，通过 `data-color-mode` 切换，与明暗模式互斥；
- **Canvas 同步适配**：`shared/canvas-theme.js` 自动接管 2D 上下文，深色下做亮度镜像，色觉模式下对高饱和色降饱和或转灰度；夜空类场景可声明 `IJCanvas.bypass` 保留原色；
- **键盘与读屏**：首屏「跳到主内容」链接、模块 Tab 支持左右方向键、开关按钮带 `aria-pressed` / `aria-selected`；
- **响应式**：以 iPad Safari 竖屏 / 横屏为主，兼顾手机与桌面，390px 宽度下无横向滚动。

---

## 支持与反馈

- 站内 [意见反馈](https://ijhub.ccwu.cc/feedback.html) / [支持我们](https://ijhub.ccwu.cc/support.html) 页面
- 爱发电：<https://ifdian.net/a/zhangzhangfish>
- 知乎：<https://www.zhihu.com/people/zhangzhangfish>
- 如果这个项目对学习或教学有帮助，欢迎给个 Star。

## 作者与说明

- **GitHub**：[@zhangzhangfish1127](https://github.com/zhangzhangfish1127)
- 习题内容整理自初中教材与历年真题，仅用于学习与教学；如发现题目或解析有误，欢迎通过反馈页指出。

## 许可证

本项目采用 **MITNC-1.1（MIT + No Capture License）**，许可证全文见 [`LICENSE`](LICENSE)。

- 在保留版权声明与许可证全文的前提下，允许任何人使用、复制、修改、合并、发布、分发、再许可和出售（含商业使用）；
- 对特定「受控主体」保留全部权利（含文本与数据挖掘权），具体排除条件、安全港与 30 日整改恢复条款以 `LICENSE` 原文为准；
- MITNC 属于 source-available（源代码可用）许可证，并非 OSI 开源许可证；其中 **NC 指 No Capture，不是 NonCommercial**。

协议上游：<https://github.com/the-shop/mitnc>
