/* KASPER® — DIGITAL ARTIFACTS
   Bilingual content layer. English lives in the HTML; this file holds the
   Chinese overlay plus the structured case-study data used by case.js. */
(function () {
  'use strict';

  var zh = {
    nav: {
      work: '作品', lab: 'AI 实验室', exp: '实验', research: '研究',
      about: '关于', resume: '简历', contact: '联系', map: '定位'
    },
    hero: {
      badge: '产品与 UI 设计师',
      slogan: '在复杂中构建秩序，把 AI 翻译成直觉。',
      scroll: '滚动坠入虚空 ↓',
      hudTop: '事件视界',
      kicker: '个人作品集 — 2026',
      time: '时间',
      foot: '© 2026 KASPER KUAI — UI/UX · 游戏交互 · AI 产品'
    },
    ld: {
      sys: '系统 / 加载序列',
      est: '创立于 2026 — 武汉',
      loading: '加载中'
    },
    audio: { on: '音频开', off: '音频关', na: '音频不可用' },
    mq: { product: '产品', human: '人类体验' },
    vw: { open: '打开作品' },
    title: {
      index: 'KASPER® — Digital Artifacts / 产品 × AI × 人类体验',
      work: '精选作品 — KASPER® Digital Artifacts',
      case: '案例 — KASPER® Digital Artifacts',
      about: '关于 — KASPER® Digital Artifacts',
      contact: '联系 — KASPER® Digital Artifacts',
      ailab: 'AI 实验室 — KASPER® Digital Artifacts',
      research: '研究 — KASPER® Digital Artifacts',
      exp: '实验 — KASPER® Digital Artifacts',
      map: '武汉定位 — KASPER® Digital Artifacts',
      resume: '简历 — KASPER® Digital Artifacts'
    },
    sec: {
      works: '精选作品', worksNote: '一系列关于系统、界面与实验的精选。不仅仅是屏幕像素，更是结构化的解决方案。',
      explore: '当下探索', exploreNote: '驱动我设计决策的持续研究与实验。',
      about: '界面之下', aboutNote: '服装设计 → 数字媒体 → AI 产品。'
    },
    band: {
      k: '实时 / 1400 颗粒子',
      t1: '这一套系统，', t2: '就在你眼前跑。',
      p: '这里没有视频，也没有预渲染的帧。大约 1400 个粒子就在这个页面里逐帧演算，被光标推开，又被缓慢的流场拉回来。下面的数字，都来自正在画它们的那个循环。',
      s1: '引擎', s2: '粒子数', s3: '帧率', s4: '像素比'
    },
    play: {
      k: 'EX-00 / 实时 GPU 实验场',
      t1: '七段着色器，', t2: '没有一帧视频。',
      note: '每一个都是片元着色器，逐像素、逐帧运行在这个标签页里。移动光标、点击、拖拽——uniform 变了，画面跟着变。这里没有任何预渲染内容。',
      hint: '移动 · 点击 · 拖拽 —— 每一个输入都是 uniform'
    },
    lab3d: {
      k: '实时场景 / 13 个关键点',
      t1: '追踪，', t2: '在管线里发生。',
      p: '这是 VirtuWear 原型用来插值的点集，在浏览器里以几何体渲染。动作是程序生成的，用来代替摄像头画面，并非来自摄像头的实时推理。拖动旋转，悬停关节查看名称。',
      warn: '模拟输入 · 并非实时摄像头',
      hover: '悬停关节', hud: '13 个点 · 14 根骨骼 · WEBGL'
    },
    about: {
      disc1: '服装设计', disc2: '数字媒体', disc3: '交互设计', disc4: 'AI 产品设计'
    },
    resumePage: { updated: '2026.11 更新' },
    btn: { all: '全部项目 — 06', more: '更多关于我' },
    albums: { open: '打开项目', close: '关闭', hint: '点击唱片打开项目' },
    dec: { label: '决策' },
    workNote: { c: '06 个项目 · 4 个完整案例 · 2 个开发中' },
    w1: {
      s: '虚拟试衣', t: 'AI 虚拟试衣', c: 'AI / 计算机视觉 / UNREAL ENGINE',
      d: '一条实时试衣管线：Python 捕捉 13 个身体关键点，经 UDP 传输，驱动 Unreal Engine 5 中的骨骼与服装。',
      dec: '管线就是产品：13 个关键点，一次 UDP 传输，30fps。'
    },
    w2: {
      s: '研究助手', t: 'AI 研究助手', c: 'AI / 大模型 / 产品体验',
      d: '面向重阅读场景的概念设计：上传、抽取、比读、溯源——四个动作，上下文不断。',
      dec: '只有四个动作——上传、抽取、比读、溯源。'
    },
    w3: {
      s: '智能枕', t: '智能睡眠美容枕', c: '智能硬件 / 产品体验',
      d: '一款带侧向气囊的曲面枕——42 份关于侧睡与面部压痕的问卷，问出了它的样子。',
      dec: '42 份问卷之后，才画第一条曲线。'
    },
    w4: {
      s: '生态奇境', t: 'ECOREA · 生态奇境', c: '3D 冒险 / 生态修复 / 关卡与界面',
      d: '一款关于净化与重建的 3D 冒险：跟着精灵伙伴清理被污染的河流，让村庄与遗迹重新变绿。',
      dec: '修好一条链接，整张网都会愈合。'
    },
    w7: {
      t: 'KASPER UI 图标系统', c: '设计系统 / 图标 / 动效',
      d: '36 枚图标画在同一套网格上，每枚都有动效规格和 token，打包成带类型的 React 包，放在公开仓库里。'
    },
    w5: {
      s: '茶餐厅', t: '香港茶餐厅', c: '文化研究 / 视觉叙事 / 体验',
      d: '把粤语点单缩写拆成规则，做成 11 屏、可以举给侍应看的点单卡。',
      dec: '卡片替访客说粤语。'
    },
    w6: {
      s: '图标系统', t: 'KASPER UI 图标系统', c: '设计系统 / 图标 / 动效',
      d: '36 枚图标、八种动效、一份 token 文件——公开仓库，再加一个可以筛选、实时预览的矩阵。',
      dec: '一个 token 文件，36 个图标，零例外。'
    },
    proj: { concept: '概念设计', progress: '进行中', study: '材料研究' },
    mod1: { t: '游戏与系统', d: '一个循环、一个动词、一条反馈曲线。游戏教会我：系统是被手理解的，不是被图理解的。',
      g1: '循环', g2: '反馈', g3: '平衡' },
    mod2: { t: 'AI 产品', d: '提示流程、模型边界、评估方式。我设计「模型答错的那一下」——产品的好坏，就看那一下。' },
    mod3: { t: '人的体验', d: '田野笔记优先于人设。到现场去，看人犹豫的那几秒——为那个瞬间做设计。',
      g1: '田野研究', g2: '旅程图', g3: '可用性' },
    mod4: { t: '创意开发', d: '我把它做出来，而不只是画出它的样子。手写 HTML、CSS、JS；需要深度时用 Three.js。',
      g1: 'Web', g2: '原型' },
    feat: {
      kicker: '精选实验 / 03', t1: '探索', t2: '看不见的。',
      note: '虹彩形态——液态铬与虹彩玻璃，两条曲面，一次莫比乌斯扭转。一枚实时呼吸的数字雕塑。',
      btn: '进入实验室'
    },
    abt: {
      ledeHome: '先学的是衣服，后来是界面。两者都在处理人和物之间的距离。',
      p1Home: '我坚信好设计是隐形的。它不仅关乎视觉，更关乎系统在压力下的运转逻辑。我致力于连接工程的理性与人类的直觉。',
      p2Home: '追风赶月，不断越过表象的平芜；只为在复杂的数字荒原尽头，找寻到由直觉与清晰构成的春山。',
      figCap: '器物 002 — 铬结，习作',
      kicker: '关于 / 界面之后',
      t1: '说点', t2: '关于我。',
      sub: '从服装，到产品 AI、交互与游戏。',
      lede: '我是蒯义泉，产品设计师。我把模型能做的事，变成一上手就会用的界面——或者一个让人想再玩一局的游戏。',
      p1: '武汉商学院服装与服饰设计专业（2023—2027），综合测评前 3%，2025 年参加澳门大学暑期学校（访学）。大二从服装转向界面：版型是身体的界面，流程是行为的版型。',
      p2: '三段实习定了我的工作方式：广州的 AI 数字创意策划、北京的 AI 产品实习，以及更早的平面设计。实际做的事是竞品拆解、没人要求我写的 PRD、Figma 流程，和追着一个功能过评审、开发与验收。',
      p3: '作品现在是四件：我负责的实时试衣管线（国家级大创）、发了 EI 论文的智能睡眠枕（二作）、一套 36 枚图标的图标系统，还有 Unreal 里的一个餐厅模拟。四件事问的是同一个问题——人在哪里犹豫，什么能消除它。',
      p4: '求职方向是 AI 产品经理 / 产品设计，上海，2027 届。',
      bg: '背景', bgNote: '服装 → 数字媒体 → 交互 → AI 产品。',
      eduH: '教育', edu1: '武汉商学院', edu1s: '服装与服饰设计 · 本科',
      edu2: '澳门大学', edu2s: '联合工作坊 — 旧城服务触点',
      intH: '职业方向', i1: 'AI 产品经理', i2: '产品设计', i3: '人机交互', i4: '游戏与交互',
      expH: '实习与项目', expNote: '三段实习，一个国家级项目。',
      x1: '广州智界艺述创意科技', x1s: 'AI 数字创意产品策划实习 — 概念、AIGC 视觉素材、Figma 交互方案。',
      x2: '半米阳光（北京）国际文化传媒', x2s: 'AI 产品实习 — 竞品分析、需求拆解、PRD、原型流程与功能验收。',
      x3: '国家级大学生创新创业训练计划', x3s: '项目负责人 — 虚拟试衣与云端协同设计平台；时延从约 400ms 降到 120ms 以内。',
      x4: '湖北星驿传媒', x4s: '平面设计 — 5 个项目、40+ 项数字视觉、20+ 项印刷物料。',
      capH: '能力', capNote: '我能独自走完的部分。',
      toolsH: '工具', philH: '工作方法',
      ph1n: '想清', ph1: '把问题写成一句话。如果需要两句，那其实是两个项目。',
      ph2n: '去看', ph2: '到现场去，看人犹豫的那几秒。现场纠正 brief 的速度，比任何文档都快。',
      ph3n: '做出来', ph3: '在真实媒介里做原型。间距、缓动、第一帧，都是设计决定。',
      ph4n: '复盘', ph4: '留一页写没做成的部分。那是下一个项目唯一能复用的东西。'
    },
    cap1: { t: 'AI 产品', d: '需求拆解、竞品拆解、PRD 撰写、优先级取舍——以及上线前敢砍掉一个功能的判断力。' },
    cap2: { t: '交互与界面', d: '信息架构、流程、Figma 从低保真到高保真原型，以及拿真实任务做的可用性检查。' },
    cap3: { t: '游戏与系统', d: '循环、动词、反馈曲线、难度节奏——在定稿之前先用 Unreal 与 Twine 做出来。' },
    cap4: { t: '技术实现', d: 'Python 与 MediaPipe 做视觉，UE5 做实时 3D，Three.js 与原生 JS 做网页，Blender 做几何。' },
    cap5: { t: '视觉与动效', d: '字体、版式系统、三维渲染与动态——让观点在被读完之前，先被看见。' },
    cap6: { t: '研究与写作', d: '访谈、问卷、田野笔记——以及一篇以第二作者发表的 EI 论文（人体工学美容枕）。' },
    work: {
      kicker: '索引 / 2023 — 2026',
      t1: '一堆想法、', t2: '研究和', t3: '实验。',
      lead: '六个项目，横跨 AI 产品、设计系统、游戏与田野研究。四个是完整案例，两个还在做——照实标着。',
      count: '06 个项目 / 04 已完成'
    },
    filter: {
      all: '全部', ai: 'AI 与智能产品', ux: '产品与体验',
      game: '交互与游戏', creative: '创意技术', research: '研究与设计'
    },
    view: { grid: '网格', list: '列表' },
    lab: {
      count: '03 个模块 / 01 已上线 · 02 个实时演示',
      kicker: 'AI 实验室 / 应用智能', t1: '流动中的', t2: '智能。',
      lead: '同一个问题的三个切面：模型实际能做什么，人实际能用什么，两者在哪里相遇。这里讲的是管线，不是气氛。',
      s1t: 'AI 虚拟试衣',
      s1d: '一条实时管线，只为回答一个问题：普通摄像头能不能驱动一件可信的服装？Python 用 MediaPipe 捕捉 13 个身体关键点，打包成一个 UDP 包，Unreal Engine 5.8 驱动带布料的骨骼服装。',
      p1n: '采集', p1: '摄像头帧 → MediaPipe Pose，保留躯干与四肢的 13 个关键点。',
      p2n: '序列化', p2: '关键点归一化到屏幕空间，打包成固定的 312 字节。',
      p3n: '传输', p3: '本地单跳 UDP，不排队、不握手，额外延迟约 4ms。',
      p4n: '驱动', p4: 'UE5 把关键点映射到 Control Rig 骨骼，布料跟着动画后的身体解算。',
      p5n: '呈现', p5: '服装跟着实时姿态一起渲染，端到端保持 30fps。',
      s2t: '为「答错」做设计',
      s2d: '拖一下滑块：它就是模型的置信度，界面必须跟着变。这是 AI 产品里我最在意的部分——模型第五次出错时，屏幕做什么，而不是第一次出错时。',
      cLabel: '模型置信度', cAuto: '自动', cSuggest: '建议', cAsk: '追问', cStop: '拦截',
      cField: '字段', cSource: '来源',
      cL1: '94–100 · 自动写入', cL2: '60–93 · 建议 + 确认',
      cL3: '30–59 · 追问，给出候选', cL4: '0–29 · 拦截，交回人工',
      s3t: '33 毫秒的预算',
      s3d: '试衣管线每一帧只有 33ms。下面是这一帧花在哪（开发机实测）。悬停在色块上读阶段；切换帧率，整条带子会重新分配。',
      bLabel: '单帧预算', b60: '60 帧', b30: '30 帧', b24: '24 帧',
      bNote: '采集和推理的成本省不掉；能设计的是传输。所以管线是单跳 UDP，而不是三个服务。',
      quote: '如果模型五次里错一次，界面就要为那第五次而设计——而不是第一次。',
      tag13: '13 个关键点'
    },
    exp: {
      kicker: '实验 / 界面之外', t1: '小规模测试，', t2: '诚实的结论。',
      lead: '项目间隙做的研究档案。每一件都只为回答一个很窄的技术或视觉问题——不是为了在网格里好看，虽然顺带好看了。下面八件都在你的浏览器里逐帧运行，没有一件是录屏。',
      gridK: '八件正在运行的小样 — 下面没有一件是视频',
      live: '实时',
      count: '08 项研究 / 自主发起'
    },
    e1: { t: '字母电键 — 自由敲出 A–Z', m: 'JS / 音频 / 26 字母', h: '轻点为点 · 长按为划 · 停顿成字' },
    morse: { press: '按住' },
    e2: { t: '字形位移场', m: 'CANVAS 2D / 指针', h: '把鼠标移过去' },
    e3: { t: '有序抖动 4×4', m: 'CANVAS / 贝叶矩阵', h: '移动即光源 · 按住加对比' },
    e4: { t: '康威生命游戏，一位', m: 'CANVAS / 元胞自动机', h: '按住屏幕，直接画出活细胞' },
    e5: { t: '谐波仪 3:2', m: 'CANVAS / 参数方程', h: '左右拖动改变频率比 · 按住加速' },
    e6: { t: 'ASCII 绽放', m: 'CANVAS / 字符梯度', h: '移动定位 · 点击引爆一次' },
    e7: { t: '波浪字', m: 'CSS 关键帧 / 逐字延迟', h: '把光标从字下面扫过去' },
    e8: { t: '光标遮罩', m: 'CSS 遮罩 / 指针', h: '拖动光标，光只跟着你走' },
    res: {
      kicker: '研究 / 把思考说出来', t1: '来自现场的', t2: '笔记。',
      lead: '研究、观察与一篇随笔。这里列的每一件都真实存在——方法写清楚，局限也不藏着。没做完的会直接标出来。',
      count: '06 条 / 02 已完成 · 01 进行中 · 01 在投'
    },
    rp: { t: '多功能人体工学美容枕 — EI 论文',
      a: '一篇要同时守住三件事的论文：面部压力、颈椎曲度，还有睡着时的护肤。核心是参数化曲面和 PE 纳米软管填充系统，并拿它跟传统枕比了压力分布和含水率。第二作者，和余戡平合作。',
      m: '已发表 · EI / FAIA 2026', link1: '产品案例 →' },
    rp2: { t: '面向私人订制服饰的沉浸式系统 — SCI 三区在投',
      a: '把私人订制从「量体」推进到「共创」：一套沉浸式系统，让用户在虚拟空间里直接调版型、面料和结构，实时看到成衣和身体的关系。论文讲的是沉浸式交互怎么影响定制决策，还有系统架构和用户评估方法。目前在 SCI 三区期刊审稿中。',
      m: '在投 · SCI 三区', link1: '虚拟试衣案例 →',
      cite: 'Y. Kuai et al. (2026). <i>An Immersive System for Made-to-Measure Apparel.</i> SCI 三区期刊在投。' },
    r1: {
      t: '实时虚拟试衣管线',
      a: '普通摄像头做试衣，延迟能不能接受。管线从三进程串行改成 Python → UDP → UE5 单跳，还量了关键点丢了以后，布料形变会差多少。',
      m: '在研 · 国家级大创'
    },
    r2: {
      t: '侧睡姿态与面部压痕',
      a: '一次小型田野研究，找侧睡时压力到底堆在哪里。42 份问卷、两次深度访谈、九版结构——结论是压痕主要来自肩和枕头的高度差，而不是枕头软硬。',
      m: '已完成 · 自选课题'
    },
    r3: {
      t: '茶餐厅的点单语法',
      a: '粤语点单缩写像一种压缩协议：饮品、温度、甜度、冰量、加料。把它写成规则而不是短语手册，才做出能塞进一屏的设计。',
      m: '已完成 · 田野研究'
    },
    r4: {
      t: '引用优先的 AI 阅读工作流',
      a: '大模型助手在科研场景里掉链子的地方是溯源，不是流畅度。这项研究把阅读流程和模型能力对上号，提出一种文档结构：每个论断都留着页锚点。',
      m: '进行中 · 概念'
    },
    r5: {
      t: '版型是身体的界面',
      a: '一篇把服装打版和界面布局连起来的随笔：两者都在管身体怎么跟一套系统打交道，也都在接缝处出问题。写它，是为了把两段教育连起来。',
      m: '随笔 · 2026'
    },
    cv: {
      kicker: '简历 / 职业档案', t1: '蒯义泉', t2: 'KASPER KUAI',
      lead: '服装设计出身的产品设计师，做 AI 产品、界面系统、交互与游戏。目标岗位：AI 产品经理 / 产品设计，上海，2027 届。',
      profileH: '简介',
      profile: '武汉商学院服装与服饰设计本科（2027 届），综合测评前 3%，澳门大学暑期学校（访学）。三段 AI 产品与创意技术实习。能从田野笔记走到可运行的原型，也能从 PRD 走到可玩的版本。',
      dl: '下载简历（PDF）', view: '查看 PDF',
      eduH: '教育',
      edu1: '武汉商学院', edu1s: '服装与服饰设计 · 本科 · 武汉',
      edu2: '澳门大学 — 联合工作坊', edu2s: '旧城服务触点 · 四天跨校工作坊',
      projH: '精选项目',
      pr1: '独立完成设计与开发。Python 端 13 关键点姿态捕捉、UDP 传输、UE5.8 骨骼驱动服装。端到端 30fps，遮挡的瑕疵也照实记着。',
      pr2: '42 份问卷和两次访谈定了产品方向；侧向气囊结构；1:1 模型和 7 屏配套 App。还没做量产级的物理验证。',
      pr3: '点单语言的田野研究；把规则做成信息架构；11 屏高保真，覆盖 32 条粤语缩写。',
      expH: '经历与活动',
      ex1: '广州智界艺述创意科技',
      ex1s: 'AI 数字创意产品策划实习，2026.07—09。ChatGPT 辅助概念、AIGC 视觉生产、Figma 交互方案，按阶段交付。',
      ex2: '半米阳光（北京）国际文化传媒',
      ex2s: 'AI 产品实习，2025.06—2026.08。AI 内容工具竞品分析、需求拆解、PRD、原型流程、评审与功能验收。',
      ex4: '国家级大学生创新创业训练计划',
      ex4s: '项目负责人，2025.04—2026.08。虚拟试衣与云端协同设计平台；时延从约 400ms 降到 120ms 以内。',
      ex3: '湖北星驿传媒',
      ex3s: '平面设计，2024.07—08。5 个项目、40 多件数字视觉、20 多件印刷品。',
      pubH: '论文发表',
      pub1: '多功能人体工学美容枕的研究与产品开发',
      pub1s: '余戡平、蒯义泉。Frontiers in Artificial Intelligence and Applications（FAIA），2026。第二作者——负责人体工学结构、监测模块与评估设计。',
      pub2: '面向私人订制服饰的沉浸式系统',
      pub2s: 'SCI 三区期刊在投。沉浸式私人订制系统的交互架构、实时成衣预览，和用户怎么做定制决策的评估。',
      aw6: 'HKAIDA 铜奖 · 2026 PREMIO ROCA 铜奖',
      aw7: 'ICCC 国际学生设计大赛 — 入围奖',
      skillH: '技能',
      s1: '设计', s2: '技术', s3: '媒体', s4: '研究',
      s1d: 'Figma · 原型设计 · 信息架构 · 排版 · 编辑版式',
      s3d: 'Blender · After Effects · Premiere Pro · AI 辅助图像工作流',
      s4d: '实地观察 · 问卷设计 · 半结构化访谈 · 可用性测试',
      awH: '获奖',
      aw1: '中国好创意设计大赛 — 全国二等奖',
      aw2: '数字媒体科技竞赛 — 全国二等奖',
      aw3: '未来设计师大赛 — 省级一等奖',
      aw4: '蓝桥杯 — 省级三等奖',
      aw5: '国家奖学金 · 国家励志奖学金（2 次）· 校级专业奖学金（3 次）',
      langH: '语言',
      l1: '中文', l1s: '母语', l2: '英语', l2s: '工作水平——能读能写，会写项目文档'
    },
    ct: {
      kicker: '联系 / 2026',
      t1: '手上有个项目？', t2: '那就做点有意义的。',
      lead: '每一条消息我都会回。一个 brief、一个问题，或者对我某个设计决定的不同意见——都欢迎。',
      mail: 'kasper5201314@gmail.com',
      cv: '下载简历', copy: '复制邮箱',
      mapK: '全球信号 / 武汉', mapNote: '武汉 · 中国', mapOpen: '[ 展开完整网络 ]', mapTag: '实时节点，瞥见我的数字足迹。',
      t: '一起做点<br>有意义的事。'
    },
    foot: {
      cta: '有个想法？<br>那就做点有意义的。',
      t: '一起做点<br>会动的东西。',
      btn: '开始对话', index: '索引', info: '信息', connect: '联系', status: '状态',
      avail: '开放实习与课题合作', cv: '下载简历',
      built: '手写 HTML / CSS / JS', top: '回顶部 ↑',
      live: '线上站点', loc: '武汉，中国 · 30.59°N', edition: '2026 版'
    },
    mp: {
      k: '30.59°N 114.31°E / 实时矢量图',
      t: '武汉，以线描成。',
      lead: '一张以武汉为中心的实时矢量图。坐标是真的，地点也是真的——道路和轨道用酸绿和青色画在深色底图上。镜头从斜角进来，最后落成正俯视。',
      meta: 'GCJ-02 / 腾讯矢量 / 无瓦片',
      loc: '定位 / 武汉', source: '腾讯矢量 / GCJ-02', place: '武汉，中国',
      intro: '正在校准地图',
      l1: '城市环路', l2: '轨道 / 地铁', l3: '长江',
      note: '拖拽平移 · 滚轮缩放 · 右键拖动倾斜',
      note2: '真实地点的示意叠加——并非导航图',
      indexTitle: '真实地点', indexNote: '下方每一个标记都是真实地址。'
    }
  };

  /* ---------------- case studies ---------------- */
  var P = [];

  P.push({
    slug: 'virtuwear', no: '01',
    title: 'AI VIRTUAL TRY-ON', titleZh: 'AI 虚拟试衣',
    cat: 'AI / COMPUTER VISION / UNREAL ENGINE / UX',
    catZh: 'AI / 计算机视觉 / UNREAL ENGINE / 体验',
    year: '2026', role: 'Design & development, solo', roleZh: '设计与开发，独立',
    tools: 'Python 3.10 · MediaPipe 0.10.35 · UE 5.8 · UDP · CLO3D',
    type: 'AI product / real-time system', typeZh: 'AI 产品 / 实时系统',
    status: 'live', cover: 'assets/img/scene-virtuwear.webp',
    coverAlt: 'Three garments hanging in a row against a warm grey wall, hard light casting long shadows',
    summary: 'A working real-time fitting pipeline: a webcam drives a cloth-simulated garment inside Unreal at 30 fps.',
    summaryZh: '一条跑通的实时试衣管线：普通摄像头驱动 Unreal 里带布料解算的服装，端到端 30fps。',
    sections: [
      { k: '01', t: 'OVERVIEW', tz: '概述', type: 'text',
        en: ['A fitting room made of a webcam, a Python process and Unreal Engine. The system reads 13 body landmarks from a live camera feed, sends them over a single UDP hop, and drives a rigged garment with cloth simulation in real time.',
             'It runs. The build holds 30 fps end to end on ordinary hardware, and the recorded run below is the system working — not a render. What follows is how it was made, what it costs, and where the illusion still breaks.'],
        zh: ['一间由摄像头、一个 Python 进程和 Unreal Engine 组成的试衣间。系统从实时画面读取 13 个身体关键点，经单跳 UDP 传输，驱动一件带布料解算的骨骼服装。',
             '它是跑通的。在普通硬件上，端到端能跑住 30fps，下面的录屏是系统在真实运行，不是渲染图。之后讲它怎么做成、代价是什么、幻觉还会在哪里破。'] },
      { tag: '01A', t: 'THE BUILD RUNNING', tz: '运行中的系统', type: 'demo',
        href: 'https://www.youtube.com/watch?v=DhdMQWeDnWs',
        meta: 'DEMO 01 · UNREAL ENGINE 5',
        title: 'Watch the real-time pipeline run', titleZh: '观看实时管线运行',
        sub: 'Webcam in, garment out — one continuous take, no compositing. What you see is a person moving and the cloth following inside the frame budget.',
        subZh: '摄像头输入，服装输出——一镜到底，没有合成。你看到的是一次真实动作，以及在一帧预算内跟上来的布料。',
        dur: '02:41',
        en: ['The recording is the deliverable. Everything else on this page exists to explain what had to be true for these two minutes to work.'],
        zh: ['录屏本身就是交付物。这一页剩下的内容，都是为了解释：要让这两分钟成立，得满足哪些条件。'] },
      { k: '02', t: 'THE QUESTION', tz: '问题', type: 'text',
        en: ['Virtual try-on is usually judged by how good a single frame looks. But the failure people actually notice is temporal: the garment lags behind the body by a few frames, and the illusion collapses.',
             'So the design target was not render quality. It was latency. Everything downstream — the transport, the rig, the cloth solver — was arranged around getting a pose from camera to garment inside a frame budget.'],
        zh: ['虚拟试衣通常看单帧好不好看。但用户真正注意到的问题出在时间上：衣服比身体慢几帧，幻觉立刻就塌了。',
             '所以设计目标不是渲染质量，是延迟。后面的一切——传输、骨骼、布料求解——都是为了「在一帧预算内，把姿态送到衣服上」。'] },
      { k: '03', t: 'RESEARCH', tz: '研究', type: 'text',
        en: ['Three observations shaped the architecture. First, a three-process chain (capture → middle service → engine) adds several hundred milliseconds on its own; the queue, not the model, is the bottleneck.',
             'Second, MediaPipe stays stable on the torso and upper limbs but drops landmarks on occluded or fast-moving limbs. Third, cloth solving is the most expensive step, so it has to be decoupled from pose updates rather than solved per frame.'],
        zh: ['三个观察决定了架构。第一，三进程串行（采集 → 中间服务 → 引擎）本身就带来几百毫秒；瓶颈是队列，不是模型。',
             '第二，MediaPipe 在躯干和上肢上稳，但在被遮挡或动得快的肢体上会丢点。第三，布料解算最贵，得跟姿态更新分开算，不能逐帧求解。'] },
      { k: '04', t: 'IMPLEMENTATION', tz: '实现', type: 'steps',
        en: ['The pipeline runs as five stages, each with one job.'],
        zh: ['管线分五段，每段只做一件事。'],
        items: [
          { n: '01', t: 'Capture', tz: '采集', d: 'Webcam frames through MediaPipe Pose; 13 landmarks retained for torso, arms and legs.', dz: '摄像头帧经 MediaPipe Pose 处理，保留躯干、手臂与腿部的 13 个关键点。' },
          { n: '02', t: 'Serialise', tz: '序列化', d: 'Landmarks normalised to screen space and packed into a fixed 312-byte payload.', dz: '关键点归一化到屏幕空间，打包成固定的 312 字节。' },
          { n: '03', t: 'Transport', tz: '传输', d: 'Single UDP hop on localhost. No handshake, no queue; roughly 4 ms added latency.', dz: '本机单跳 UDP，无握手、无队列，约增加 4ms 延迟。' },
          { n: '04', t: 'Drive', tz: '驱动', d: 'Unreal maps landmarks to a Control Rig skeleton; cloth solves on the animated body.', dz: 'Unreal 把关键点映射到 Control Rig 骨骼，布料跟着动画后的身体解算。' },
          { n: '05', t: 'Present', tz: '呈现', d: 'Garment renders with the live pose at 30 fps end to end.', dz: '服装随实时姿态渲染，端到端 30fps。' }
        ] },
      { tag: '04A', t: 'DATA FLOW', tz: '数据流', type: 'viz', viz: 'flow',
        en: ['The chain below is the argument of the project: seven stages, one frame budget. Hover a joint to read its normalised coordinate; click a stage to see what enters it, what leaves it, and what it costs.'],
        zh: ['下面的链路就是项目的论点：七段，一个帧预算。悬停关节读归一化坐标；点击任一阶段，看它收到什么、交出什么、花掉多少。'],
        note: 'Latency values are the design budget written before implementation. Landmark coordinates and the packet readout are simulated — no live camera is attached to this page.',
        noteZh: '时延数值是实现前写下的设计预算。关键点坐标和数据包读数都是模拟的——本页没有接实时摄像头。' },
      { k: '05', t: 'OUTCOME', tz: '结果', type: 'stats',
        en: ['Shipped as a working build and recorded in a single take. Measured on the development machine, in a single-camera setup with a plain background.'],
        zh: ['已经是可运行的版本，一镜到底录了下来。以下数据在开发机上测得：单摄像头、纯色背景。'],
        items: [
          { v: '13', l: 'body landmarks per frame', lz: '每帧身体关键点' },
          { v: '30', l: 'fps held end to end', lz: '端到端帧率' },
          { v: '120', l: 'ms camera-to-garment', lz: '毫秒，摄像头到服装' },
          { v: '3', l: 'garments rigged and solved', lz: '件服装完成绑定与解算' }
        ] },
      { k: '06', t: 'KNOWN EDGE CASES', tz: '已知边界情况', type: 'text',
        en: ['The pipeline is complete, and these are the conditions it does not cover yet — kept in the documentation because they mark the edge of the demo, not a missing feature.',
             'Occlusion: when a hand crosses the torso, the landmark estimate jumps and the sleeve follows it for two or three frames. A temporal filter reduces the jump but adds lag, which defeats the point.',
             'Angle: the garment assumes a roughly frontal stance. Turn past about 45 degrees and the shoulder mapping distorts. Both are the first items on the next version.'],
        zh: ['管线是完整的，下面是它目前还覆盖不到的情况——写进文档，是因为它们标出了演示的边界，而不是缺了什么功能。',
             '遮挡：手经过躯干时，关键点估计会跳，袖子跟着跳两三帧。加时间滤波能让跳动小一点，但会带来延迟——正好把目标抵消了。',
             '角度：服装默认人基本是正面站着。转身超过约 45 度，肩部映射就会扭曲。这两条是下一版最先要做的事。'] },
      { k: '07', t: 'REFLECTION', tz: '复盘', type: 'text',
        en: ['This project taught me where product judgement enters a technical system. Choosing latency over fidelity is not an engineering decision — it is a decision about what people notice, made before any code was written.',
             'It also set the pattern for how I work since: build the smallest running version, measure the thing that actually breaks, and keep the failure visible in the documentation.'],
        zh: ['这个项目教会我，产品判断是在哪里进到技术系统里去的。选延迟不选保真度，不是工程决定——是「人会注意到什么」的决定，而且在写第一行代码之前就定了。',
             '它也定下了我后来的工作方式：先做最小的可运行版本，测真正会坏的地方，把失败留在文档里。'] }
    ],
    next: 'research'
  });

  P.push({
    slug: 'research', no: '02',
    title: 'AI RESEARCH ASSISTANT', titleZh: 'AI 研究助手',
    cat: 'AI / LLM / PRODUCT UX', catZh: 'AI / 大模型 / 产品体验',
    year: '2026', role: 'Concept, product definition', roleZh: '概念与产品定义',
    tools: 'Figma · LLM workflow mapping · Citation model',
    type: 'Concept design', typeZh: '概念设计',
    status: 'concept', cover: '',
    summary: 'Reading-heavy research, restructured around provenance instead of fluency.',
    summaryZh: '把重阅读的研究工作按「溯源」重新排过，而不是按流畅度。',
    sections: [
      { k: '01', t: 'CONCEPT', tz: '概念', type: 'text',
        en: ['A concept for a research assistant that treats citation as a first-class object. Documents go in; a structured, cross-referenced reading surface comes out.',
             'This is a concept design. No model has been trained, no user testing has been run, and nothing in this page is presented as a shipped result.'],
        zh: ['一个把引用放在第一位的研究助手概念。文档进去，出来一张结构化、可以交叉参照的阅读界面。',
             '这是一个概念设计。没训过模型，也没做过用户测试——这一页的东西都不是已交付的成果。'] },
      { k: '02', t: 'THE PROBLEM', tz: '问题', type: 'text',
        en: ['Existing assistants are good at producing fluent paragraphs and bad at telling you where each sentence came from. In academic reading, an unsourced sentence has no value — it costs time to verify.',
             'The real bottleneck is not comprehension speed. It is keeping the map of who claimed what, and which two papers quietly disagree.'],
        zh: ['现有助手写流畅段落很在行，却不擅长告诉你每句话从哪来。在学术阅读里，没有出处的句子没有价值——验证它要花时间。',
             '真正的瓶颈不是理解速度，是得时刻记着一张图：谁主张了什么，哪两篇论文在悄悄互相反对。'] },
      { k: '03', t: 'WORKFLOW', tz: '工作流', type: 'steps',
        en: ['Five moves, each reversible.'],
        zh: ['五个动作，每一步都能往回走。'],
        items: [
          { n: '01', t: 'Upload', tz: '导入', d: 'Bulk PDF intake with page-level anchors preserved.', dz: '批量导入 PDF，保留页级锚点。' },
          { n: '02', t: 'Extract', tz: '抽取', d: 'Claims, definitions and figures pulled into one structured table.', dz: '论断、定义与数据抽进一张结构化表。' },
          { n: '03', t: 'Compare', tz: '比读', d: 'Cross-document alignment; disagreements surface before agreement.', dz: '跨文档对齐，先呈现分歧再呈现共识。' },
          { n: '04', t: 'Answer', tz: '回答', d: 'Every generated sentence carries a citation or is marked as inference.', dz: '每句生成内容都带引用，否则明确标为推断。' },
          { n: '05', t: 'Report', tz: '成稿', d: 'Export a draft where each paragraph links back to its source page.', dz: '导出草稿，每段都可跳回来源页。' }
        ] },
      { tag: '03A', t: 'THE AUTOMATION BOUNDARY', tz: '自动化边界', type: 'viz', viz: 'workflow',
        en: ['Each step has a decision owner. The bar under it is not accuracy — it is how much of that step the model is allowed to do before a person has to look.'],
        zh: ['每一步都有人说了算。下面的条不是准确率——是那一步里，模型能自己走多远，走完必须有人看一眼。'],
        note: 'Concept diagram. Percentages are a proposed division of labour for a future prototype, not measured model performance.',
        noteZh: '概念示意图。百分比是给未来原型设想的分工，不是实测的模型表现。' },
      { k: '04', t: 'AI CAPABILITY MAP', tz: 'AI 能力映射', type: 'text',
        en: ['Not every step should be automated. Extraction and alignment are high-confidence tasks that suit a model. Interpretation and judgement stay with the reader, and the interface says so: proposed conclusions are visually separated from extracted facts.',
             'This distinction is the design. A tool that blurs extraction and inference is worse than no tool at all, because it transfers the verification cost back to the user without warning.'],
        zh: ['不是每一步都该自动化。抽取和对齐是模型拿手的高置信任务；解释和判断留给读者，界面也把这点说清楚：推断的结论和抽取的事实，看起来就是分开的。',
             '分开这件事本身就是设计。把抽取和推断混在一起的工具，比没有工具更糟——验证的活儿又悄悄落回用户头上。'] },
      { k: '05', t: 'LIMITS & NEXT', tz: '局限与下一步', type: 'text',
        en: ['Known limits: long tables and non-English sources still mis-cite; the model cannot tell a hedge from a claim in dense academic prose.',
             'Next step is a wizard-of-oz test with five researchers doing a real literature review, to see whether the citation-first layout actually changes reading behaviour or just looks rigorous.'],
        zh: ['已知局限：长表格和非英文来源还是会误引；学术文章写得密的时候，模型分不清「保留意见」和「明确主张」。',
             '下一步是用绿野仙踪法找五位研究者做一次真实文献综述，看引用优先的版式是真的改变了阅读行为，还是只是看起来严谨。'] }
    ],
    next: 'pillow'
  });

  P.push({
    slug: 'pillow', no: '03',
    title: 'SMART BEAUTY PILLOW', titleZh: '智能睡眠美容枕',
    cat: 'SMART HARDWARE / PRODUCT UX / INTERACTION',
    catZh: '智能硬件 / 产品体验 / 交互',
    year: '2026', role: 'Product definition, structure, app UI', roleZh: '产品定义、结构、App 界面',
    tools: 'Figma · CLO3D · Rhino · Pressure sensing',
    type: 'Smart hardware', typeZh: '智能硬件',
    status: 'live', cover: 'assets/img/scene-pillow.webp',
    coverAlt: 'Night bedside scene with a sculptural contoured pillow and dim lavender light',
    summary: 'A contoured pillow with lateral air cells, defined from field work on side-sleeping and facial pressure.',
    summaryZh: '一款带侧向气囊的曲面枕，样子来自关于侧睡与面部压痕的田野工作。',
    sections: [
      { k: '01', t: 'OVERVIEW', tz: '概述', type: 'text',
        en: ['A pillow for people who sleep on their side and wake up with marks on their face. The product pairs a contoured foam body with two lateral air cells that can be tuned independently, and a companion app that explains what changed and why.',
             'The starting point was personal: my mother has slept on her side for ten years and has tried most of the pillow categories on the market.'],
        zh: ['一只给侧睡者做的枕头——早上醒来脸上有压痕的那种人。一个曲面泡棉主体，两个能独立调节的侧向气囊，再加一个 App，告诉你「改了什么、为什么」。',
             '起点是私人的：我母亲侧睡了十年，市面上几乎所有枕头品类她都试过。'] },
      { k: '02', t: 'RESEARCH', tz: '研究', type: 'text',
        en: ['42 questionnaire responses narrowed the problem. Sleep complaints clustered into difficulty falling asleep (32%), light sleep with frequent waking (26%), snoring (21%) and difficulty returning to sleep (14%). Only 7% reported no significant problem.',
             'Two in-depth interviews changed the hypothesis. People were not complaining about pillow firmness — they were complaining about the height difference between shoulder and head. A pillow that is right for the back is wrong for the side.'],
        zh: ['42 份问卷把问题问小了。睡眠困扰集中在入睡困难（32%）、浅睡易醒（26%）、打鼾（21%）和再次入睡困难（14%），只有 7% 说没什么明显问题。',
             '两次深度访谈改变了假设。人们抱怨的不是枕头软硬，而是肩与头之间的高度差。适合仰睡的枕头，对侧睡是错的。'] },
      { k: '03', t: 'STRUCTURE', tz: '结构', type: 'text',
        en: ['Nine structural versions were modelled. The decisive change was small: moving the lateral air cell 10 mm outward changed the pressure distribution across the cheekbone and jaw more than any change in foam density.',
             'The final structure suspends the face over a shallow cavity while the shoulder takes the load, so the contact area on the face is reduced rather than cushioned.'],
        zh: ['一共建了九版结构。决定性的改动很小：把侧向气囊向外移 10mm，颧骨与下颌的压力分布变化，比任何泡棉密度调整都大。',
             '最终结构让脸悬在一个浅腔上面，重量由肩膀扛——脸上的接触面积是变小了，不是被垫软了。'] },
      { tag: '03A / WEBGL', t: 'EXPLODED STRUCTURE', tz: '结构爆炸图', type: 'viz', viz: 'explode',
        en: ['Eleven parts, drawn live in the browser from a model authored in Blender. Hover near the assembly and it opens; drag to orbit, pull the slider to set the separation, or click a part to look at it alone.'],
        zh: ['十一个部件在浏览器里实时绘制——模型在 Blender 里建好、导出成 GLB，网页只按文件里写好的方向把它们推开。光标靠近就展开；拖动旋转，拉滑块控制分开多远，点单个部件可以单独看。'],
        note: 'Parts, materials and explode vectors come from the Blender build in /_src/blender. Dimensions are schematic; this is a presentation model, not production CAD.',
        noteZh: '部件、材质和爆炸向量都来自 /_src/blender 里的 Blender 工程。尺寸只是示意，这是展示模型，不是生产图纸。' },
      { tag: '03B / RENDER', t: 'BLENDER STILLS', tz: '离线渲染', type: 'gallery',
        en: ['The same file rendered offline: assembled, half-open and fully separated. The web viewer and these stills share one source of truth — the empties, materials and explode vectors are authored once in Blender, exported to GLB for the browser and rendered in EEVEE for print.'],
        zh: ['同一个工程离线渲染的三帧：装配、半展开、完全分离。网页和这三张图用的是同一份东西——空物体、材质和爆炸向量只在 Blender 里定义一次，导出 GLB 给浏览器，再用 EEVEE 渲染出静帧。'],
        items: [
          { src: 'assets/img/pillow/pillow-render-assembled.webp', cap: 'Assembled — EEVEE, 85 mm, one key + rim', capZh: '装配态 — EEVEE，85mm，主光加轮廓光' },
          { src: 'assets/img/pillow/pillow-render-mid.webp', cap: 'Mid-explode — staggered drivers, frame 26', capZh: '半展开 — 分部件延时驱动，第 26 帧' },
          { src: 'assets/img/pillow/pillow-render-exploded.webp', cap: 'Fully separated — eleven parts, frame 60', capZh: '完全分离 — 十一个部件，第 60 帧' }
        ] },
      { k: '04', t: 'INTERFACE', tz: '界面', type: 'gallery',
        en: ['Seven screens: a nightly summary, sleep staging, a recovery score, and a device page where the two air cells are tuned by hand.'],
        zh: ['七个屏：夜间摘要、睡眠分期、恢复评分，以及一页可以手动调节两个气囊的设备界面。'],
        items: [
          { src: 'assets/img/screens/sl-recovery.webp', cap: 'Recovery score — the morning view', capZh: '恢复评分 — 早晨视图' },
          { src: 'assets/img/screens/sl-analytics.webp', cap: 'Sleep staging across the night', capZh: '整夜睡眠分期' },
          { src: 'assets/img/screens/sl-device.webp', cap: 'Tuning the two lateral cells', capZh: '调节两个侧向气囊' },
          { src: 'assets/img/screens/sl-recovery-dark.webp', cap: 'Dark theme for bedside use', capZh: '床头使用的深色主题' }
        ] },
      { k: '05', t: 'OUTCOME', tz: '结果', type: 'text',
        en: ['A 1:1 physical model, a working app prototype and seven high-fidelity screens. The structural hypothesis is supported by the pressure observations, not proven: no sleep trial was run and no production tooling exists.',
             'What is real: the research, the nine structures, the model, the interface. What is not: any claim about improved sleep quality.'],
        zh: ['一个 1:1 实体模型、一个能点的 App 原型和七屏高保真。结构假设有压力观察撑着，但还没被证明：没做过睡眠试验，也没有量产工装。',
             '真实的部分：研究、九版结构、模型、界面。不真实的部分：任何关于「改善睡眠质量」的主张。'] },
      { k: '06', t: 'REFLECTION', tz: '复盘', type: 'text',
        en: ['Working on a physical object forced me to accept slower feedback. In interface work a change takes minutes; here it takes a model, a print, and a night of sleep.',
             'It also made me suspicious of smooth demo narratives. The honest version of this project ends with a question mark, and that felt more useful than a polished claim.'],
        zh: ['做实体物件逼我接受更慢的反馈。界面里改一版是几分钟的事；这里要一个模型、一次打样、一整夜的睡眠。',
             '它也让我对那种顺顺当当的展示故事保持警惕。这个项目诚实的结尾是一个问号——比一句漂亮结论有用。'] }
    ],
    next: 'ecorea'
  });

  P.push({
    slug: 'ecorea', no: '04',
    title: 'ECOREA — A LIVING WORLD', titleZh: 'ECOREA · 生态奇境',
    cat: '3D ADVENTURE / ECO-RESTORATION / LEVEL & UI',
    catZh: '3D 冒险 / 生态修复 / 关卡与界面',
    year: '2026', role: 'Gameplay, interaction and UI, solo', roleZh: '玩法、交互与界面，独立',
    tools: 'Unreal Engine 5 · Blueprint · Figma · Blender',
    type: 'Game prototype', typeZh: '游戏原型',
    status: 'progress', cover: 'assets/img/ecorea-main.webp',
    coverAlt: 'ECOREA title screen: a sunlit forest ruins with waterfalls, a floating crystal tower and a small fox-like spirit, New Game highlighted',
    summary: 'A third-person eco-adventure about cleaning a polluted river and bringing a ruined world back to life. Main quest, companion creature, village and HUD are already playable.',
    summaryZh: '一款第三人称生态冒险：净化被污染的河流，让荒废的世界重新活过来。主线任务、精灵伙伴、村庄与 HUD 已经可玩。',
    sections: [
      { k: '01', t: 'THE HOOK', tz: '核心玩法', type: 'text',
        en: ['The world is overgrown, not dead. Rivers are polluted, the old aqueducts are dry, and the ruins still hold light. You play with a small leaf-tailed companion who reads the health of a place before you do.',
             'The verb is restore, not fight. Follow the water upstream, find the source of the pollution, clear it, and watch the colour come back to that part of the map. The quest log stays short on purpose — the world tells you what changed.'],
        zh: ['这个世界是长满了，不是死了。河流被污染，旧水渠干涸，遗迹里还留着光。你带着一只叶尾小精灵同行——它比你更早读出一个地方的健康状况。',
             '动词是「修复」，不是「战斗」。顺着水往上游走，找到污染源，清掉它，看着颜色一点点回到那片地图。任务日志刻意很短——变化，世界自己会告诉你。'] },
      { k: '02', t: 'THE LOOP', tz: '循环', type: 'steps',
        en: ['One quest, one readable loop. Every beat maps to something already running in the build.'],
        zh: ['一条主线，一个读得懂的循环。每一拍，构建里都已经跑起来了。'],
        items: [
          { n: '01', t: 'Read the place', tz: '读环境', d: 'The minimap, the companion and faded colour tell you a region is unhealthy before any marker appears.', dz: '小地图、伙伴和褪掉的颜色，会先于任何标记告诉你这片区域不对劲。' },
          { n: '02', t: 'Take the quest', tz: '接任务', d: 'Main Quest panel states one goal in plain language — "Clean the River" — and one direction.', dz: '主任务面板用一句话说明目标——「清理河流」——再给一个方向。' },
          { n: '03', t: 'Go upstream', tz: '逆流而上', d: 'Third-person traversal through the village, across bridges and up to the pollution source.', dz: '第三人称穿过村庄、过桥，一路走到污染源。' },
          { n: '04', t: 'Restore & return', tz: '修复与回程', d: 'Clear the source, then walk back through a changed world. Stamina and interact prompts sit on the HUD.', dz: '清掉源头，再从已经变样的世界走回来。体力条和交互提示一直在 HUD 上。' }
        ] },
      { k: '03', t: 'WHAT IS BUILT', tz: '已完成的内容', type: 'gallery',
        en: ['Both frames below are from the current build, not concept art: the title screen with New Game / Load Game / Options, and in-game third-person play with the main quest tracker, compass minimap, stamina bar and interaction prompts.',
             'What is still in production: the full quest chain, restoration state persisting across regions, and audio.'],
        zh: ['下面两帧都来自现在这个版本，不是概念图：带 New Game / Load Game / Options 的主界面，还有第三人称实机——主任务追踪、指北小地图、体力条、交互提示都在。',
             '仍在制作：完整任务链、跨区域保存的修复状态，以及音效。'],
        items: [
          { src: 'assets/img/ecorea-main.webp', cap: 'Title screen — the living ruins', capZh: '主界面 — 仍在呼吸的遗迹' },
          { src: 'assets/img/ecorea-hud.webp', cap: 'In-game — Main Quest: Clean the River', capZh: '实机 — 主任务：清理河流' }
        ] },
      { k: '04', t: 'STATUS', tz: '状态', type: 'text',
        en: ['In development. Title screen, village level, third-person controller, companion, minimap, quest tracker and HUD exist; the full restoration loop and scoring are not done, so there is no public build yet.',
             'Next milestone: one complete quest from polluted river to green river, with the world state visibly changed on the way back.'],
        zh: ['开发中。主界面、村庄关卡、第三人称控制器、伙伴、小地图、任务追踪和 HUD 都做好了；完整修复循环和结算还没做完，所以暂时没有公开版本。',
             '下一个里程碑：从污染河流到变绿河流的一条完整任务，回程时世界的变化要一眼看得出来。'] }
    ],
    next: 'culinary-connect'
  });

  P.push({
    slug: 'culinary-connect', no: '05',
    title: 'HONG KONG CHA CHAAN TENG', titleZh: '香港茶餐厅',
    cat: 'PRODUCT / CULTURAL RESEARCH / 11 SCREENS / MINI-GAME',
    catZh: '产品 / 文化研究 / 11 屏界面 / 等座小游戏',
    year: '2025—2026', role: 'Research, IA, UI, mini-game design, solo', roleZh: '研究、信息架构、界面、等座小游戏设计，独立',
    tools: 'Figma · Prototype · SwiftUI study',
    type: 'Product + game', typeZh: '产品 + 小游戏',
    status: 'live', cover: 'assets/img/scene-culinary.webp',
    coverAlt: 'Morning light on a cha chaan teng booth, milk tea and a pineapple bun on the table',
    summary: 'One app for the awkward part of a cha chaan teng: find a seat, survive the wait with a role-switching mini-game, then order in the shorthand the room actually speaks.',
    summaryZh: '一个 App 解决茶餐厅里最尴尬的一段：找座、用等座小游戏熬过等待、再用这个房间真正在说的缩写点单。',
    sections: [
      { k: '01', t: 'OVERVIEW', tz: '概述', type: 'text',
        en: ['A digital companion for visitors who cannot speak Cantonese. Not a menu translation app — a system that covers the whole minute-by-minute of getting fed: the queue, the wait, the order.',
             'The design came out of three mornings sitting in the same booth, watching people fail at one specific minute: the moment of ordering. The waiting game came later, when I noticed the eleven minutes before that minute were just as bad.'],
        zh: ['一个给不会讲粤语的游客用的数字伴侣。不是菜单翻译 App——它管的是「吃到东西」之前每一分钟：排队、等座、点单。',
             '设计来自三个早晨，坐在同一张卡座里，看人们在同一分钟失败：点单的那一刻。等座小游戏是后来加的——因为我发现那一分钟之前的十一分钟，同样难熬。'] },
      { k: '02', t: 'FIELD NOTES', tz: '田野笔记', type: 'text',
        en: ['Ordering in a cha chaan teng is a compressed protocol. A drink carries temperature, sweetness, ice level and lemon; a dish carries a starch, a topping and a sauce. Regulars speak it in four syllables.',
             'Visitors try to translate full sentences, which fails twice: the waiter is already moving, and the shorthand has no sentence form. The design had to match the grammar of the room, not the grammar of a menu.'],
        zh: ['茶餐厅点单是一套压缩协议。一杯饮料带温度、甜度、冰量与柠檬；一份主食带粉面、配料与酱汁。熟客四个音节说完。',
             '游客试图翻译整句，于是失败两次：侍应已经在走了，而这套缩写根本没有句子形式。设计必须匹配这个房间的语法，而不是菜单的语法。'] },
      { k: '03', t: 'KEY INSIGHT', tz: '关键洞察', type: 'text',
        en: ['Complaint data from the study grouped into service attitude (35%) and language barrier (25%) — 60% of complaints sit in the same minute, and the first two categories are often the same event described from two sides.',
             'When language fails, service is perceived as rudeness. That reframing moved the project from translation to legibility: make the order readable at a glance, across a noisy counter.'],
        zh: ['研究里的投诉集中在服务态度（35%）和语言障碍（25%）——六成投诉落在同一分钟，而前两类常常是同一件事的两面。',
             '语言失效时，服务会被当成态度差。这么一想，项目就从「翻译」变成了「可读性」：让订单在嘈杂的柜台前一眼就能读懂。'] },
      { k: '04', t: 'SYSTEM', tz: '系统', type: 'text',
        en: ['The ordering side is built from three rules, not a phrase list: pick a base, pick a topping, pick a drink modifier. Thirty-two Cantonese shorthand phrases map onto those slots.',
             'Every combination produces a card with large type, a Cantonese line and a pointing gesture. The card is designed to be shown, not read aloud.'],
        zh: ['点单这边只有三条规则，不是一张短语表：选主食、选配料、选饮品修饰。32 条粤语缩写就填进这些空里。',
             '怎么组合，都会出一张卡：大字、一行粤语、一个指示手势。这张卡是给人看的，不是给人念的。'] },
      { k: '05', t: 'THE WAITING GAME', tz: '等座小游戏', type: 'steps',
        en: ['The queue is the real brief. Between taking a number and sitting down there are four to eleven minutes where a visitor has nothing to do but feel out of place. The mini-game fills exactly that gap — and teaches the shorthand while it does.',
             'You pick one of three chairs in the same room: the customer who has to speak the shorthand, the chef who has to decode it, the server who carries it without losing a modifier.'],
        zh: ['等座才是真正要解决的问题。从取号到坐下有四到十一分钟，游客除了觉得自己格格不入，无事可做。小游戏填的就是这段空白——顺手把缩写教会你。',
             '同一间店里选一个位子：要说出缩写的顾客、要解开缩写的厨师、要把缩写完整送到的服务员。'],
        items: [
          { n: '01', t: 'Pick a chair', tz: '选位子', d: 'Character select: chef, customer, server. One room, three ways of seeing the same ticket.', dz: '角色选择：厨师、顾客、服务员。同一张单，三种视角。' },
          { n: '02', t: 'Read the ticket', tz: '读单', d: 'The briefing states the goal in plain language, then hands over the shorthand you have to use.', dz: '简报先用白话说明目标，再把你要用的缩写交到你手上。' },
          { n: '03', t: 'Order in shorthand', tz: '用缩写点单', d: 'Drink, temperature, sweetness, ice, extras. Missing a modifier is a different dish, not a mistake.', dz: '饮品、温度、甜度、冰量、加料。漏掉一个修饰就是另一道菜，而不是「错了」。' },
          { n: '04', t: 'Take the seat', tz: '落座', d: 'The shift ends when your number is called; the shorthand you just used is the same one on the ordering card.', dz: '号码被叫到时这一局结束；你刚用过的缩写，就是点单卡上那一套。' }
        ] },
      { k: '06', t: 'INTERFACE', tz: '界面', type: 'screens',
        en: ['Eleven screens, from first launch to the card you hold up at the counter: welcome, home, map, restaurant page, role select, the waiting game, community threads, dish and food detail, the daily word card, and the translated order.'],
        zh: ['十一屏，从第一次打开到举给柜台看的那张卡：欢迎页、首页、地图、餐厅页、角色选择、等座小游戏、社区、菜品与食物详情、每日一词卡、翻译点单卡。'],
        items: [
          { src: 'assets/img/screens/hk-welcome.webp', cap: 'Welcome — the promise in one screen', capZh: '欢迎页 — 一屏讲清承诺' },
          { src: 'assets/img/screens/hk-home.webp', cap: 'Home — good morning, and what is new', capZh: '首页 — 早晨好，以及今天有什么' },
          { src: 'assets/img/screens/hk-map.webp', cap: 'Map — where the nearest one is', capZh: '地图 — 最近的那一家在哪' },
          { src: 'assets/img/screens/hk-cafe.webp', cap: 'Restaurant page — distance, transport, book a seat', capZh: '餐厅页 — 距离、交通、订座' },
          { src: 'assets/img/screens/hk-role.webp', cap: 'Role select — chef, customer, server', capZh: '角色选择 — 厨师、顾客、服务员' },
          { src: 'assets/img/screens/hk-character.webp', cap: 'The waiting game — three chairs, one room', capZh: '等座小游戏 — 三个位子，一间店' },
          { src: 'assets/img/screens/hk-community.webp', cap: 'Community — threads that answer the awkward questions', capZh: '社区 — 回答那些不好意思问的问题' },
          { src: 'assets/img/screens/hk-food.webp', cap: 'Food detail — what is actually in it', capZh: '食物详情 — 里面到底有什么' },
          { src: 'assets/img/screens/hk-dish.webp', cap: 'Dish detail — the long name, explained', capZh: '菜品详情 — 那个长名字的解释' },
          { src: 'assets/img/screens/hk-word.webp', cap: 'Daily word card — one phrase a day', capZh: '每日一词卡 — 一天一句' },
          { src: 'assets/img/screens/hk-translate.webp', cap: 'The order — shorthand decoded, ready to show', capZh: '点单卡 — 缩写已解码，可以直接出示' }
        ] },
      { k: '07', t: 'OUTCOME', tz: '结果', type: 'text',
        en: ['Eleven high-fidelity screens covering 32 phrases and one playable waiting loop; tested as a prototype with three Cantonese speakers for comprehension of the card.',
             'No in-restaurant trial was run. The honest limit: the card is legible, but whether a waiter accepts a phone held up at a busy counter is a social question the prototype cannot answer.'],
        zh: ['十一屏高保真，覆盖 32 条短语和一个可玩的等座循环；找了三位会讲粤语的人，用原型测了测卡片能不能看懂。',
             '没有做店内实测。实话说，局限在这里：卡片是可读的，但在忙碌的柜台前举起手机，侍应接不接受，是原型回答不了的社会问题。'] },
      { k: '08', t: 'REFLECTION', tz: '复盘', type: 'text',
        en: ['This project changed how I define research. Before it, I thought research meant gathering requirements. Now I think it means finding the minute where something breaks — and here it turned out to be eleven minutes, not one.',
             'It also taught me that the best interface for a social situation is often the smallest one. The ordering end is one card; the game exists only because a queue is dead time, and dead time is a design surface.'],
        zh: ['这个项目改变了我对研究的定义。以前我以为研究就是收集需求；现在觉得，研究是找到「出问题的那一分钟」——而这一次，它是十一分钟，不是一分钟。',
             '它也教会我：给社交场景做界面，往往越小越好。点单就一张卡；小游戏之所以存在，是因为排队是死时间，而死时间也能拿来设计。'] }
    ],
    next: 'ui-studio'
  });

  P.push({
    slug: 'ui-studio', no: '06',
    title: 'UIMOMENTS STUDIO', titleZh: 'UiMoments 微交互工作室',
    cat: 'DESIGN SYSTEM / ICONOGRAPHY / MICRO-INTERACTION / OPEN SOURCE',
    catZh: '设计系统 / 图标 / 微交互 / 开源',
    year: '2026', role: 'System design, icon design, front-end, solo', roleZh: '系统、图标、前端，独立',
    tools: 'Figma · React + TSX · SVG · W3C DTCG tokens',
    type: 'Open-source design system', typeZh: '开源设计系统',
    status: 'live', cover: 'assets/img/scene-ui.webp',
    coverAlt: 'A matrix of thin-line interface icons glowing on a dark grid',
    summary: 'Thirty-six icons and thirty-six micro-interactions, each with a motion spec and a token, shipped as a typed React package and a repo anyone can read.',
    summaryZh: '36 枚图标加 36 个可交互微动效，每一个都配动效规格和设计 token，打包成带类型的 React 包，放在公开仓库里。',
    sections: [
      { k: '01', t: 'WHY ICONS', tz: '为什么做图标', type: 'text',
        en: ['Icon sets usually fail in the same place: the drawing is fine and the behaviour is missing. A heart that "likes" has to move like a heart, not like a button that changed colour. So this set specifies the drawing and the motion together — 24×24, 1.6 stroke, eight motion types, one spring language.',
             'It is also a test of a product idea: can a designer ship a usable developer artefact without a team? The answer here is a repo you can install, a CSV catalog an agent can read, and a DESIGN.md that states the rules the set refuses to break.'],
        zh: ['图标库通常都在同一个地方翻车：画得不错，动起来不对。一个「点赞」的心要像心一样动，而不是像一颗换了颜色的按钮。所以这套图标把图形和动效一起定义——24×24、1.6 描边、八种动效、一套弹簧语言。',
             '它同时也是一个产品实验：设计师没有团队，能不能做出一个开发者真能用的东西？答案是一个能装的仓库、一份 AI 能读的 CSV 目录，和一份写明「不许破的规则」的 DESIGN.md。'] },
      { tag: '01A', t: 'THE STUDIO, LIVE', tz: '原版工作室 · 实时', type: 'studio',
        en: ['This is the actual KasperUI application, running unmodified inside this page — not a screenshot and not a remake. Filter the series, press the icons, play with the micro-interactions, toggle the particle field, and export the token set.',
             'It ships as its own build so the source stays faithful to the repository. Open it in a new tab if you want the full canvas.'],
        zh: ['这就是 KasperUI 本体，原封不动地跑在这个页面里——不是截图，也不是重制。按系列筛选、点图标、玩微交互、开关粒子场、导出设计 token 都可以。',
             '它是独立构建的，源码和仓库保证一致。想要完整画布，可以在新标签页打开。'] },
      { tag: '01B', t: 'THE SET, LIVE', tz: '图标集 · 实时', type: 'icons',
        en: ['Thirty-six icons, grouped in four series. Filter by series, hover to see the intended motion, click to read the spec and copy the SVG. Everything below is rendered from the repo, not screenshotted.'],
        zh: ['36 枚图标，四组系列。按系列筛选，悬停看它该有的动效，点击读规格并复制 SVG。下面这整块是从仓库实时渲染的，不是截图。'] },
      { tag: '01C', t: 'THE WALL, LIVE', tz: '微交互墙 · 实时', type: 'moments',
        en: ['Thirty-six small behaviours, grouped in four series. Every card below is a working control — press the heart, drag the slider, swipe the row, hold the star. The switches are real too: turn the glow, the dust or the motion off and the whole wall drops to its cheapest client.',
             'This is the part of the set that a screenshot cannot carry. Motion is specified as duration, easing and distance, then shipped as CSS so the behaviour travels with the component.'],
        zh: ['36 个小行为，分四组。下面每一张卡都是真控件——点心、拖滑杆、滑那行、点星星。上面的开关也是真的：关掉光效、粒子或动效，整面墙就回到最省资源的样子。',
             '这是截图带不走的那一部分。动效写成时长、缓动、位移，再用 CSS 交出去，行为跟着组件一起走。'] },
      { k: '02', t: 'SYSTEM', tz: '系统', type: 'steps',
        en: ['Four decisions hold the set together. Each one is written down, because a rule that is not written is a preference.'],
        zh: ['四个决定撑起整套图标。每一条都写下来了——没写下来的规则，只是个人偏好。'],
        items: [
          { n: '01', t: 'Grid', tz: '网格', d: '24×24 with a 2px optical margin: shapes may touch the safe area, never the frame.', dz: '24×24，留 2px 光学边距：图形可以碰到安全区，但不能碰到边框。' },
          { n: '02', t: 'Stroke', tz: '描边', d: '1.6 at 24px, round caps, no fills except one 16% tint per glyph for weight.', dz: '24px 下用 1.6，圆头；每枚只有一次 16% 的淡填充用来压重，其余不填。' },
          { n: '03', t: 'Motion', tz: '动效', d: 'Eight behaviours — wave, pop, slide, morph, ripple, rotate, pulse, spring — mapped to semantic roles.', dz: '八种行为——波动、弹起、位移、形变、涟漪、旋转、呼吸、弹簧——每种对着一个语义角色。' },
          { n: '04', t: 'Tokens', tz: 'Tokens', d: 'W3C DTCG JSON plus CSS variables, so the set survives a theme switch and a handoff.', dz: 'W3C DTCG JSON 加 CSS 变量，让这套图标在换主题和交付时都不散。' }
        ] },
      { k: '03', t: 'OUTCOME', tz: '产出', type: 'stats',
        en: ['Shipped as a public repository: standalone SVG, a typed React package, a searchable catalog and the design contract.'],
        zh: ['放在公开仓库里：独立 SVG、带类型的 React 包、可以检索的目录，还有设计契约。'],
        items: [
          { v: '36', l: 'icons, four series', lz: '枚图标，四个系列' },
          { v: '8', l: 'motion behaviours', lz: '种动效行为' },
          { v: '24', l: 'px grid, 1.6 stroke', lz: 'px 网格，1.6 描边' },
          { v: '1', l: 'designer, end to end', lz: '个人独立完成' }
        ] },
      { k: '04', t: 'WHAT I LEARNED', tz: '学到什么', type: 'text',
        en: ['The hard part was not drawing 36 glyphs. It was deciding what the set refuses to do — no gradients, no duotone for its own sake, no motion that exists only to look expensive. Constraints are what make a system portable.',
             'It also changed how I work with AI: the catalogue is machine-readable on purpose, so an agent can pick an icon by intent instead of by filename.'],
        zh: ['难的不是画 36 个图形，而是决定这套东西不做什么——不用渐变、不为了好看做双色、不做只为显得高级的动效。能到处用，靠的就是这些约束。',
             '它也改变了我用 AI 的方式：目录是故意做成机器能读的，让 AI 按意图选图标，而不是按文件名猜。'] }
    ],
    next: 'virtuwear'
  });

  window.K = {
    zh: zh,
    projects: P,
    get: function (path) {
      var o = zh, parts = String(path).split('.');
      for (var i = 0; i < parts.length; i++) {
        if (o == null) return '';
        o = o[parts[i]];
      }
      return typeof o === 'string' ? o : '';
    },
    bySlug: function (slug) {
      var ALIAS = { culinary: 'culinary-connect', 'cha-chaan-teng': 'culinary-connect', 'eco-service-sim': 'culinary-connect', 'cha-sim': 'culinary-connect' };
      if (ALIAS[slug]) slug = ALIAS[slug];
      for (var i = 0; i < P.length; i++) if (P[i].slug === slug) return P[i];
      return P[0];
    }
  };
})();
