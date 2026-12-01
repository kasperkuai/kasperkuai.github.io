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

## 9. 已知限制

- 3D 依赖 jsDelivr；被墙或离线时自动退回静态海报，属预期行为。
- 移动端刻意不跑 WebGL（省电、避免发热掉帧），Hero 为静态构图。
- 站点无后端：联系表单不提交，联系方式为邮箱复制 + `mailto:`。
- `prefers-reduced-motion: reduce` 下关闭视差、视差滚转、光标跟随与页面转场，标题直接可见。
