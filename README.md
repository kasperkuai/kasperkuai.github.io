# KASPER® — DIGITAL ARTIFACTS

个人作品集网站。定位：**Creative Technologist / Product × AI × Human Experience**。

线上地址：<https://kasperkuai.github.io>

---

## 1. 技术栈（实际使用）

| 层 | 方案 | 说明 |
|---|---|---|
| 页面 | 纯静态 HTML，零构建 | 无打包器、无框架。GitHub Pages 直接发布，`file://` 也能打开 |
| 样式 | 单一手写 CSS（`assets/css/artifacts.css`，约 1250 行） | CSS 自定义属性做设计 token，无预处理器 |
| 3D | Three.js 0.160（ESM + importmap，jsDelivr CDN） | 仅首页 Hero 使用，移动端不加载 |
| 动效 | GSAP 3.12.5 + ScrollTrigger（CDN，`defer`） | 视差与滚动驱动；缺失时页面仍完整可读 |
| 字体 | Space Grotesk / Inter / Noto Sans SC（Google Fonts） | `display=swap`，本地系统字体兜底 |
| 数据 | `assets/js/data.js` 单一数据源 | 双语覆盖层 + 案例内容，页面渲染由此读 |

**为什么不用 React / Next / R3F**：站点是九页内容型作品集，没有状态管理与数据依赖，构建链只会增加部署与长期维护成本。React 生态只在 3D 场景里才有收益，而单个 Hero 场景用原生 Three.js 约 180 行即可覆盖。

---

## 2. 页面

| 文件 | 页面 | 内容 |
|---|---|---|
| `index.html` | HOME | Hero（3D 金属体）+ 精选作品 + 能力域 + AI Lab 入口 + 履历摘要 + 联系 |
| `work.html` | WORK | 全部项目索引，分类筛选 + Grid/List 双视图 |
| `case.html?p=<slug>` | PROJECT DETAIL | 数据驱动案例页，按章节类型渲染 |
| `ai-lab.html` | AI LAB | AI 相关工作方法与实验条目 |
| `experiments.html` | EXPERIMENTS | 视觉 / 材料 / 界面实验档案 |
| `research.html` | RESEARCH | 研究方法与调研记录 |
| `about.html` | ABOUT | 个人叙述、时间线、能力矩阵 |
| `resume.html` | RESUME | 完整履历，可下载 PDF |
| `contact.html` | CONTACT | 联系方式与可用状态 |

案例页 slug：`virtuwear` / `research` / `pillow` / `ecorea` / `culinary-connect` / `future`。

---

## 3. 设计系统

全部 token 集中在 `artifacts.css` 的 `:root`：

```
底色      --void #090A0B   --surface #121416   --surface-2 #171A1C
前景      --ivory #F2F1ED  --ivory-2 #D8D9D8  --silver #BFC4C9  --grey #777D83
强调      --acid #C7FF4D    （仅用于重要交互：主按钮、当前筛选、状态点）
          --violet #A69BFF  （仅用于 AI / 实验相关标签）
字阶      --t-mega → --t-meta，全部 clamp()，随视口连续缩放
间距      --margin clamp(1.25rem,4.2vw,4.25rem)   --gap clamp(1rem,2vw,1.75rem)
缓动      --ease cubic-bezier(.16,1,.3,1)   --ease-io cubic-bezier(.65,.05,.36,1)
时长      --t-fast .18s  --t-mid .35s  --t-slow .7s  --t-cine 1.2s
```

断点：`1280` / `1024` / `768` / `480`，另有 `(hover:none),(pointer:coarse)` 与 `(prefers-reduced-motion:reduce)` 两条能力断点。

### Hero 3D

`assets/js/scene.js`：

1. `TorusKnotGeometry(1.02, 0.32, 180, 32, 2, 3)` + `MeshPhysicalMaterial`（`metalness 1`、`roughness 0.028`、`clearcoat 1`）。
2. 环境贴图不是外部 HDR，而是运行时用 6 块 `MeshBasicMaterial` 亮面板搭一个微型影棚 `Scene`，经 `PMREMGenerator.fromScene()` 烘成 PBR 环境 —— 这是镀铬材质出现硬边条状反射的原因。
3. `ACESFilmicToneMapping` + `SRGBColorSpace`，相机 z=7.6（<768px 为 9.4）。
4. 鼠标视差只改相机轻微的 x/y，不改几何体；滚动驱动旋转。

**降级策略（重要）**：`innerWidth < 768` 直接 `return`，不建 WebGL 上下文；WebGL 不可用或 CDN 失败时 `body.has-3d` 不加类，CSS 保留静态海报图，**标题与按钮永远在 3D 之外，不依赖加载结果**。

---

## 4. 双语

- 默认英文。切换顺序：URL `?lang=zh` → `localStorage['kasper.lang']` → `en`。
- 站点文案：`data-t="key"` 属性 → `window.K.get(key)` 取中文；首次运行把英文 `innerHTML` 缓存进 `dataset.en`，切回时还原（用 `innerHTML` 而非 `textContent`，以保留 `<br>` 与 `&` 实体）。
- 案例与项目：JSON 内同时存在 `title`/`titleZh` 等成对字段。
- 切换**不刷新页面**，只 `history.replaceState` 更新 URL，因此 `?lang=zh` 可直接分享；每个页面 `<head>` 里有对应 `hreflang` alternate。

---

## 5. 内容真实性

站点不编造项目细节、用户访谈、商业数据或奖项。每个案例在 `<kicker>` 与内容里标注状态：

| 标记 | 含义 |
|---|---|
| `COMPLETE CASE STUDY` | 已实现、有可展示成果 |
| `CONCEPT DESIGN` | 概念方案，未落地 |
| `WORK IN PROGRESS` | 进行中，成果未定 |
| `MATERIAL STUDY` | 材料 / 形式研究，非产品 |

没有真实界面稿的项目（ECOREA、Future Tech Fashion、AI Research Assistant）**不使用装饰性占位图冒充成果**，改用排版网格 plate 呈现，并在正文区分 *Proposed solution* 与 *Future direction*。

可核对的既有事实：武汉商学院服装与服饰设计 2023–2027；澳门大学访学 2025.06；中国好创意全国二等奖 2024.11；国家奖学金等 8 项；国家级大创（120ms / 30fps / 13 点）；42 份问卷 / 2 次深访 / 9 版结构；茶餐厅 11 屏 32 条短语。

---

## 6. 本地预览

任意静态服务器即可（3D 需要 `http://`，`file://` 下浏览器会拦 ESM）：

```bash
python -m http.server 4181
# 打开 http://127.0.0.1:4181/index.html
```

## 7. 部署

仓库根目录即站点根目录，无构建步骤：

```bash
git add -A && git commit -m "..." && git push origin main
```

- `.nojekyll` 已存在，Pages 跳过 Jekyll，`assets/` 下的下划线命名不会被吞。
- 全部资源使用**相对路径**，因此在 `*.github.io/<repo>/` 子路径下部署同样正常。
- 唯一的绝对 URL 是 `<head>` 里的 `canonical` / `og:image`，换域名时需要统一替换（9 个 HTML）。

---

## 8. 目录

```
.
├── index.html … contact.html      九个页面
├── case.html                     案例页骨架（内容由 JS 注入）
├── assets/
│   ├── css/artifacts.css         全站唯一样式表
│   ├── js/
│   │   ├── data.js               双语文案 + 6 个案例数据
│   │   ├── site.js               loader / 导航 / 语言 / 揭示 / 视差 / 光标 / 转场
│   │   ├── scene.js              Hero Three.js
│   │   ├── work.js               筛选 + 视图切换
│   │   └── case.js               案例页渲染 + 灯箱
│   ├── img/                      17 张 webp（约 4.2MB）
│   └── cv/                       简历 PDF
└── .nojekyll
```

---

## 10. 实时 WebGL 层（Round 04）

站点的核心现在是实时渲染，不再是入场动画。

### 结构

```
assets/js/gl/
├── engine.js        渲染器 / 自适应 DPR / 指针平滑 / 可见性暂停 / dispose 注册表
├── home.js          首页液态金属雕塑 + 粒子 + 滚动镜头
├── playground.js    7 个全屏 fragment shader，可切换
├── lab.js           AI Lab 的 13 点人体关键点场景
└── explode.js       案例页：枕头五层结构的实时爆炸视图（可拖拽 / 隔离 / 拆解）

assets/js/case-viz.js  案例页：数据流与工作流两张运行时生成的 SVG 图示
```

单 canvas、单 rAF。`engine.boot()` 返回的对象统一负责 resize、DPR 自适应、
页面隐藏时停止渲染、以及 `dispose()`（遍历 scene 释放 geometry / material /
texture / renderTarget，再 `forceContextLoss`）。离开页面时 `pagehide` 触发。

### 首页雕塑

- 几何：`TorusKnotGeometry`，顶点在 GPU 上被 3D simplex noise 位移
  （`onBeforeCompile` 注入 `begin_vertex`），**法线用有限差分重算**
  （`beginnormal_vertex` 注入），因此 PBR 反射随表面一起流动，而不是贴图假动。
- 材质：`MeshPhysicalMaterial`（metalness 1 / roughness .028 / clearcoat），
  环境来自运行时用 7 块亮面板搭的影棚，经 `PMREMGenerator.fromScene()` 烘焙 ——
  镀铬的硬边条状反射就来自这里。
- 交互：鼠标 → 相机视差 + 雕塑旋转 + 局部涟漪（`uPointer` 世界坐标投影到物体空间）；
  点击 → 射线命中后以命中点为原点发射衰减冲击波（`uPulse`）；滚动 → 相机推近。
- 粒子：9000 / 4200 / 1600（按 `high` / `mid` / `low` 三档），顶点着色器里做
  curl-noise 流动 + 光标排斥 + 两态插值（`uMorph`），首页第二屏段落里从壳体散成星云。

### Shader 实验场（`experiments.html`）

七个独立 fragment shader，切换即换源并重新编译：液态金属（raymarch）、
噪声位移、波纹交互、色散折射、粒子流场、表面形变、动态光照。
指针 / 点击 / 拖拽全部映射到 uniform，面板右下角显示实测 FPS 与渲染分辨率。

### AI Lab

13 个关键点 + 14 根骨骼，点用自定义 `PointsMaterial` 着色器，骨骼用
`LineSegments`；姿态是程序化生成的**模拟输入**，页面明确标注
`SIMULATED INPUT · NOT A LIVE CAMERA`。悬停关节会拾取最近点并显示名称与编号
（屏幕空间投影后取距离，不做逐点射线）。

### 案例页交互（项目内页）

三个项目内页各挂了一段真实交互，不是图片或视频：

| 区块 | 实现 | 交互 |
|---|---|---|
| VirtuWear · 数据流 | 运行时生成的 SVG + DOM | 悬停 13 个关节读归一化坐标；点任一阶段，数据包沿轨道移动，右侧面板换成该段的输入 / 输出 / 累计预算 |
| Pillow · 结构爆炸 | **WebGL**：5 层 `ExtrudeGeometry`（泡棉层带椭圆挖空），影棚环境贴图 | 拖拽轨道旋转、点击图层隔离（其余层降到 9% 不透明度并关闭 depthWrite）、滑块 0–100% 爆炸 |
| Research · 自动化边界 | 运行时生成的 SVG + DOM | 点五步任一节点，轨道上的标记滑到该步，卡片显示输入 / 输出 / 谁做判断，进度条表示自动化比例 |

几何与标签都是每次进入页面现算的：枕头标签由 3D 坐标逐帧投影到屏幕，
Research 的标记位置在 resize 后重新测量。`prefers-reduced-motion` 下只渲染一帧，
滑块与点击仍然有效（手动触发重绘）。

ECOREA 的三时态景观本轮**未启用**，代码、样式与数据段归档在
`attic/ecorea-states.js` / `.css` / `.data.txt`（不参与构建，也不会被任何页面加载），
需要时按文件头的说明装回。

### 性能与降级

| 机制 | 做法 |
|---|---|
| 自适应分辨率 | 帧时 EMA > 26ms 持续 45 帧 → DPR ×0.82（下限 0.8）；稳定 150 帧后回升 |
| 分档 | `high/mid/low`：DPR、粒子数、几何细分同时下调；`<700px` 或 ≤2 核 → `low` |
| 暂停 | `document.hidden` 或 canvas 离开视口时跳过渲染（仍保持 rAF 空转） |
| 降级 | 无 WebGL / CDN 失败 / `prefers-reduced-motion` → 加 `no-gl`，只渲染一帧静态构图，海报图补位 |
| 可读性 | 首页与系统段落各有一层 scrim；其余 section 用不透明背景把场景挡在后面 |

### 实测数据（Headless Chrome + SwiftShader，非真实 GPU）

| 场景 | 三角面 | draw calls | 备注 |
|---|---|---|---|
| 首页 | 21,120 | 3 | 9000 粒子 1 个 draw call |
| 实验场 | 2 | 1 | 全屏 quad，开销全在片元 |
| AI Lab | — | 3 | 13 点 + 14 骨骼 + 地面网格 |

SwiftShader 下实验场仍有 77 FPS（390×486），真实 GPU 会更高；但这组数字**不能**
当作桌面独显的帧率承诺，需在真机复核。

### 内容真实性（本轮补充）

| 页面 | 真实 | 原型 / 模拟 |
|---|---|---|
| 首页雕塑 | 实时 GPU 渲染，可交互 | — |
| 实验场 7 个 shader | 全部实时 | 视觉研究，非产品功能 |
| AI Lab 关键点 | 实时几何与交互 | **姿态为程序化模拟**，非摄像头推理 |
| VirtuWear 数据流 | 交互为真实实现（节点 / 数据包 / 面板联动） | 每段时延是实现前写下的**设计预算**，非实时测量；坐标为示意 |
| Pillow 结构爆炸 | WebGL 实时渲染，可旋转 / 隔离 / 拆解 | 几何依文字描述重建，是概念示意而非生产 CAD |
| Research 自动化边界 | 交互为真实实现 | 百分比是提出的分工假设，不是实测模型表现 |
| ECOREA 三时态 | — | 本轮未启用（代码归档，页面不出现） |

## 9. 已知限制

- 3D 依赖 jsDelivr；被墙或离线时自动退回静态海报，属预期行为。
- 移动端跑 `low` 档（低 DPR、1600 粒子），仍可能在中低端机上掉帧；如需极致省电可在 `engine.js` 的 `pickTier` 里直接返回 `low` 或禁用。
- 站点无后端：联系表单不提交，联系方式为邮箱复制 + `mailto:`。
- `prefers-reduced-motion: reduce` 下关闭视差、视差滚转、光标跟随与页面转场，标题直接可见。
