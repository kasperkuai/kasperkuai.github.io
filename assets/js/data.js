/* KASPER® — DIGITAL ARTIFACTS
   Bilingual content layer. English lives in the HTML; this file holds the
   Chinese overlay plus the structured case-study data used by case.js. */
(function () {
  'use strict';

  var zh = {
    nav: {
      work: '作品', lab: 'AI 实验室', exp: '实验', research: '研究',
      about: '关于', resume: '简历', contact: '联系'
    },
    hero: {
      pos: '创意技术专家<br>2026 作品集',
      l1: '产品', l3: '人类', l4: '体验',
      sub: '把想法转化为有智能的体验。',
      b1: '查看精选作品', b2: '关于我', scroll: '向下'
    },
    sec: {
      works: '精选作品', worksNote: '想法被转译为体验。',
      explore: '我在探索什么', exploreNote: '四种实践，一条线。',
      about: '界面之后', aboutNote: '服装设计 → 数字媒体 → AI 产品。'
    },
    band: {
      k: '实时 / WEBGL',
      t1: '这一套系统，', t2: '就在你眼前跑。',
      p: '这一节里没有视频，也没有预渲染的帧。金属、粒子与镜头都在浏览器里按屏幕刷新率实时计算；下面的数字读自正在运行的渲染器。',
      s1: '渲染器', s2: '粒子数', s3: '帧率', s4: '像素比'
    },
    play: {
      k: 'EX-00 / 实时 GPU 实验场',
      t1: '七段着色器，', t2: '没有一帧视频。',
      note: '每一个都是片元着色器，逐像素、逐帧运行在这个标签页里。移动光标、点击、拖拽——uniform 变了，画面跟着变。这里没有任何预渲染内容。',
      hint: '移动 · 点击 · 拖拽 —— 每一个输入都是 uniform'
    },
    lab3d: {
      k: '实时场景 / 13 个关键点',
      t1: '追踪，', t2: '发生在管线之内。',
      p: '这是 VirtuWear 原型用来插值的点集，以几何体的形式在浏览器里渲染。动作是程序化生成的——它是摄像头画面的替身，而不是来自摄像头画面的实时推理。拖拽可旋转，悬停关节可查看名称。',
      warn: '模拟输入 · 并非实时摄像头',
      hover: '悬停关节', hud: '13 个点 · 14 根骨骼 · WEBGL'
    },
    about: {
      disc1: '服装设计', disc2: '数字媒体', disc3: '交互设计', disc4: 'AI 产品体验'
    },
    resumePage: { updated: '2026.11 更新' },
    btn: { all: '全部项目 — 06', more: '更多关于我' },
    w1: {
      t: 'AI 虚拟试衣', c: 'AI / 计算机视觉 / UNREAL ENGINE',
      d: '一条实时试衣管线：Python 捕捉 13 个身体关键点，经 UDP 传输，驱动 Unreal Engine 5 中的骨骼与服装。'
    },
    w2: {
      t: 'AI 研究助手', c: 'AI / 大模型 / 产品体验',
      d: '面向重阅读场景的概念设计：上传、抽取、比读、溯源，四个动作不丢失上下文。'
    },
    w3: {
      t: '智能睡眠美容枕', c: '智能硬件 / 产品体验',
      d: '一款带侧向气囊的曲面枕，从 42 份关于侧睡与面部压痕的问卷中定义出来。'
    },
    w4: {
      t: 'ECOREA', c: '游戏设计 / 交互 / 世界观',
      d: '一个横跨三条时间线的世界。交互与叙事结构已定义，制作素材暂不公开。'
    },
    w5: {
      t: '香港茶餐厅', c: '文化研究 / 视觉叙事 / 体验',
      d: '把粤语点单缩写拆成规则，做成 11 屏、可以举给侍应看的点单卡。'
    },
    w6: {
      t: '未来科技时尚', c: '服装 / 材料研究 / 实验',
      d: '一次关于机能外套的材料与廓形研究——只有服装本体，不主张任何商业结果。'
    },
    proj: { concept: '概念设计', progress: '进行中', study: '材料研究' },
    mod1: { t: '产品思维', d: '先定义问题，再画东西。范围、顺序，以及一句在会议上站得住的话。',
      g1: '研究', g2: '信息架构', g3: '路线图' },
    mod2: { t: 'AI 与技术', d: '姿态识别、大模型工作流、实时管线。知道模型的边界，才算会用它做设计。' },
    mod3: { t: '人的体验', d: '田野笔记优先于人设。坐到现场去，数秒数，为那个犹豫的瞬间做设计。',
      g1: '田野研究', g2: '旅程图', g3: '可用性' },
    mod4: { t: '创意开发', d: '我把它做出来，而不只是画出它的样子。手写 HTML、CSS、JS；需要深度时用 Three.js。',
      g1: 'Web', g2: '原型' },
    feat: {
      kicker: '精选实验 / 001', t1: '探索', t2: '看不见的。',
      note: '一次关于铬、遮挡与负空间的材料研究——用来测试一张静止图片能把深度带到多远。',
      btn: '进入实验室'
    },
    abt: {
      ledeHome: '先学的是衣服，后来是界面。两者都在处理人和物之间的距离。',
      p1Home: '在武汉商学院读服装与服饰设计，大一开始接触交互设计，就再没离开过。版型是身体的界面，流程是行为的版式。',
      p2Home: '作品落在同一条线上的三个点：一间虚拟试衣间、一只智能睡眠枕、一张香港茶餐厅的点单卡。材料不同，问题相同——人在哪里犹豫，为什么。',
      figCap: '器物 002 — 铬结，习作',
      kicker: '关于 / 界面之后',
      t1: '说点', t2: '关于我。',
      sub: '从服装，到数字体验。',
      lede: '我是 Kasper——一个在视觉思维、新兴技术与以人为中心的设计之间工作的跨领域设计者。',
      p1: '在武汉商学院读服装与服饰设计。大一想给社团做一张招新海报，第一次打开 Figma，然后发现自己更在意点下去之后发生什么。',
      p2: '之后作品就在三种材料之间移动：布、屏幕、代码。一条虚拟试衣管线、一只曲面睡眠枕、一张茶餐厅点单卡。物件不同，问题相同——人在哪里犹豫，什么能消除这个犹豫。',
      p3: '我喜欢做不需要说明书的东西。需要教才会用，说明设计还没做完。',
      bg: '背景', bgNote: '一条线，四种材料。',
      eduH: '教育', edu1: '武汉商学院', edu1s: '服装与服饰设计 · 本科',
      edu2: '澳门大学', edu2s: '联合工作坊 — 旧城服务触点',
      intH: '职业方向', i1: 'AI 产品', i2: '产品体验', i3: '人机交互', i4: '创意技术',
      capH: '能力', capNote: '我能独自走完的部分。',
      toolsH: '工具', philH: '工作方法',
      ph1n: '想清', ph1: '把问题写成一句话。如果需要两句，那其实是两个项目。',
      ph2n: '去看', ph2: '到现场去，数清秒数。现场纠正 brief 的速度，比任何文档都快。',
      ph3n: '做出来', ph3: '在真实媒介里做原型。间距、缓动、第一帧，都是设计决定。',
      ph4n: '复盘', ph4: '留一页写没做成的部分。那是下一个项目唯一能复用的东西。'
    },
    cap1: { t: '产品思维', d: '问题定义、范围收敛、用户研究、信息架构，以及让开发可行的排序。' },
    cap2: { t: 'AI 技术', d: 'MediaPipe 姿态识别、大模型工作流设计、实时数据传输，以及清楚模型在哪里会坏。' },
    cap3: { t: '人机交互', d: '为不确定性做设计：置信度呈现、纠正路径，以及在推断出错时仍然可读的界面。' },
    cap4: { t: '用户体验', d: '旅程地图、流程设计、低保真到高保真原型，以及针对真实任务可用性检查。' },
    cap5: { t: '创意开发', d: '手写 HTML / CSS / JavaScript；需要空间感时用 Three.js；实时 3D 原型用 Unity 与 Unreal。' },
    cap6: { t: '视觉传达', d: '字体、版式系统、三维渲染与动态——让一个论点被看见的那一层。' },
    work: {
      kicker: '索引 / 2023 — 2026',
      t1: '一堆想法、', t2: '研究和', t3: '实验。',
      lead: '六个项目，跨越 AI 产品、智能硬件、文化研究与材料实验。三个是完整案例研究；三个如实标注为概念或进行中。'
    },
    filter: {
      all: '全部', ai: 'AI 与智能产品', ux: '产品与体验',
      game: '交互与游戏', creative: '创意技术', research: '研究与设计'
    },
    view: { grid: '网格', list: '列表' },
    lab: {
      kicker: 'AI 实验室 / 应用智能', t1: '流动中的', t2: '智能。',
      lead: '同一个问题的三个切面：模型实际能做什么，人实际能用什么，两者在哪里相遇。技术以管线呈现，而不是以气氛呈现。',
      s1t: 'AI 虚拟试衣',
      s1d: '一条为回答一个问题而建的实时管线：普通摄像头能不能驱动一件可信的服装？Python 用 MediaPipe 捕捉 13 个身体关键点，序列化成单个 UDP 包，Unreal Engine 5.8 驱动带布料的骨骼服装。',
      p1n: '采集', p1: '摄像头帧 → MediaPipe Pose，保留躯干与四肢的 13 个关键点。',
      p2n: '序列化', p2: '关键点归一化到屏幕空间，打包成固定的 312 字节结构。',
      p3n: '传输', p3: '本地单跳 UDP，不排队、不握手，额外延迟约 4ms。',
      p4n: '驱动', p4: 'UE5 把关键点映射到 Control Rig 骨骼，布料在动画后的身体上解算。',
      p5n: '呈现', p5: '服装与实时姿态一起渲染，端到端保持在 30fps 的帧预算内。',
      s2t: 'AI 研究助手',
      s2d: '面向重文献工作的概念设计。瓶颈不是摘要，而是记住哪句话来自哪份文件。这个设计把引用结构放在流畅文笔之前。',
      q1: '批量导入 PDF，保留页级锚点。',
      q2: '把论断、定义与数据抽成结构化表格。',
      q3: '跨文档对齐，先呈现来源之间的分歧。',
      q4: '每句生成内容都带引用，否则标记为推断。',
      q5: '如实说明局限：模型仍会误引长表格与非英文来源。',
      s3t: 'AI 产品思维',
      s3d: '在任何界面存在之前，我会走一遍的顺序。它让技术服务于一个判断，而不是反过来。',
      f1: '问题定义', f2: '用户需求', f3: 'AI 能力映射', f4: '产品功能', f5: '人机交互', f6: '评估方案',
      quote: '如果模型五次里错一次，界面就要为那第五次而设计——而不是第一次。'
    },
    exp: {
      kicker: '实验 / 界面之外', t1: '小规模测试，', t2: '诚实的结论。',
      lead: '项目之间做的自发研究档案。每一个都为回答一个很窄的技术或视觉问题而存在——不是为了在网格里好看，虽然那是副作用。下面七件都在你的浏览器里逐帧运行，没有一件是录屏。',
      gridK: '七件正在运行的小样 — 下面没有一件是视频'
    },
    e1: { t: '打字机 — 被删掉的那句', m: 'JS / DOM / 时序', h: '会自己重播，无需操作' },
    e2: { t: '字形位移场', m: 'CANVAS 2D / 指针', h: '把鼠标移过去' },
    e3: { t: '有序抖动 4×4', m: 'CANVAS / 贝叶矩阵' },
    e4: { t: '康威生命游戏，一位', m: 'CANVAS / 元胞自动机' },
    e5: { t: '谐波仪 3:2', m: 'CANVAS / 参数方程' },
    e6: { t: 'ASCII 绽放', m: 'CANVAS / 字符梯度' },
    e7: { t: '波浪字', m: 'CSS 关键帧 / 逐字延迟' },
    e8: { t: '动态遮罩', m: 'CSS / 仅用 transform' },
    res: {
      kicker: '研究 / 把思考说出来', t1: '来自现场的', t2: '笔记。',
      lead: '研究、观察与一篇随笔。列在这里的每一件都真实存在——方法写明，局限保留可见。未完成的会直接标注。'
    },
    r1: {
      t: '实时虚拟试衣管线',
      a: '普通摄像头能否达到可接受的试衣延迟。管线从三进程串行改为 Python → UDP → UE5 单跳，并量化了关键点丢失对布料形变误差的影响。',
      m: '在研 · 国家级大创'
    },
    r2: {
      t: '侧睡姿态与面部压痕',
      a: '一次关于侧睡时压力实际堆积位置的小型田野研究。42 份问卷、两次深度访谈、九版结构——结论是压痕主要来自肩枕高度差，而不是单纯的软硬。',
      m: '已完成 · 自选课题'
    },
    r3: {
      t: '茶餐厅的点单语法',
      a: '粤语点单缩写像一种压缩协议：饮品、温度、甜度、冰量、加料。把它记录成规则集而非短语手册，才做出能塞进一屏的设计。',
      m: '已完成 · 田野研究'
    },
    r4: {
      t: '引用优先的 AI 阅读工作流',
      a: '大模型助手在科研场景失效的地方是溯源，不是流畅度。这项研究把阅读流程映射到模型能力，并提出一种让每个论断都保留页锚点的文档结构。',
      m: '进行中 · 概念'
    },
    r5: {
      t: '版型是身体的界面',
      a: '一篇把服装打版与界面布局连起来的随笔：两者都在定义身体如何与一套系统协商，也都在接缝处失效。写它，是为了连接两段教育。',
      m: '随笔 · 2026'
    },
    cv: {
      kicker: '简历 / 职业档案', t1: '蒯义泉', t2: 'KASPER KUAI',
      lead: '服装设计出身的跨领域设计者，做 AI 产品、交互设计与实时 3D。寻找产品体验方向的实习与校招机会。',
      profileH: '简介',
      profile: '武汉商学院服装与服饰设计本科（2027 届）。为 AI 驱动的产品做研究、界面与原型。能从田野笔记一路走到可运行的构建。',
      dl: '下载简历（PDF）', view: '查看 PDF',
      eduH: '教育',
      edu1: '武汉商学院', edu1s: '服装与服饰设计 · 本科 · 武汉',
      edu2: '澳门大学 — 联合工作坊', edu2s: '旧城服务触点 · 四天跨校工作坊',
      projH: '精选项目',
      pr1: '独立完成设计与开发。Python 端 13 关键点姿态捕捉、UDP 传输、UE5.8 骨骼驱动服装。端到端 30fps，并记录了仍存在的遮挡瑕疵。',
      pr2: '从 42 份问卷与两次访谈定义产品；侧向气囊结构；1:1 模型与 7 屏伴生 App。尚未做量产级物理验证。',
      pr3: '点单语言的田野研究；规则化信息架构；11 屏高保真，覆盖 32 条粤语缩写。',
      expH: '经历与活动',
      ex1: '国家级大学生创新创业训练计划',
      ex1s: '项目负责人，2025 — 至今。实时虚拟试衣管线；延迟从约 400ms 降到 120ms 以内。',
      ex2: '澳门大学访学工作坊',
      ex2s: '小组成员，2025。为旧城游客服务提案负责用户旅程与界面。',
      ex3: '中国好创意设计大赛',
      ex3s: '三人团队、主设计，2024。全国二等奖——数字版型工具原型。',
      skillH: '技能',
      s1: '设计', s2: '技术', s3: '媒体', s4: '研究',
      awH: '获奖',
      aw1: '中国好创意设计大赛 — 全国二等奖',
      aw2: '数字媒体科技竞赛 — 全国二等奖',
      aw3: '未来设计师大赛 — 省级一等奖',
      aw4: '蓝桥杯 — 省级三等奖',
      aw5: '国家奖学金 · 国家励志奖学金（2 次）· 校级专业奖学金（3 次）',
      langH: '语言',
      l1: '中文', l1s: '母语', l2: '英语', l2s: '工作水平 — 可阅读、写作与撰写项目文档'
    },
    ct: {
      kicker: '联系 / 2026',
      t1: '手上有个项目？', t2: '那就做点有意义的。',
      lead: '每一条消息我都会回。一个 brief、一个问题，或者对我某个设计决定的反对意见——都欢迎。',
      mail: '1952735321@qq.com',
      cv: '下载简历', copy: '复制邮箱',
      t: '一起做点<br>有意义的事。'
    },
    foot: {
      cta: '有个想法？<br>那就做点有意义的。',
      btn: '开始对话', index: '索引', info: '信息', connect: '联系', status: '状态',
      avail: '开放实习与课题合作', cv: '下载简历',
      built: '手写 HTML / CSS / JS', top: '回顶部 ↑',
      live: '线上站点', loc: '武汉，中国 · 30.59°N', edition: '2026 版'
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
             '它是跑通的。这套构建在普通硬件上端到端跑住 30fps，下面的录屏是系统在真实运行，不是渲染图。之后讲它怎么做成、代价是什么、幻觉还会在哪里破。'] },
      { tag: '01A', t: 'THE BUILD RUNNING', tz: '运行中的系统', type: 'demo',
        href: 'https://www.youtube.com/watch?v=DhdMQWeDnWs',
        meta: 'DEMO 01 · UNREAL ENGINE 5',
        title: 'Watch the real-time pipeline run', titleZh: '观看实时管线运行',
        sub: 'Webcam in, garment out — one continuous take, no compositing. What you see is a person moving and the cloth following inside the frame budget.',
        subZh: '摄像头输入，服装输出——一镜到底，没有合成。你看到的是一次真实动作，以及在一帧预算内跟上来的布料。',
        dur: '02:41',
        en: ['The recording is the deliverable. Everything else on this page exists to explain what had to be true for these two minutes to work.'],
        zh: ['录屏本身就是交付物。这一页剩下的内容，都是为了解释：要让这两分钟成立，哪些条件必须被满足。'] },
      { k: '02', t: 'THE QUESTION', tz: '问题', type: 'text',
        en: ['Virtual try-on is usually judged by how good a single frame looks. But the failure people actually notice is temporal: the garment lags behind the body by a few frames, and the illusion collapses.',
             'So the design target was not render quality. It was latency. Everything downstream — the transport, the rig, the cloth solver — was arranged around getting a pose from camera to garment inside a frame budget.'],
        zh: ['虚拟试衣通常用单帧好不好看去评判。但用户真正会注意到的失效是时间性的：衣服比身体慢了几帧，幻觉立刻崩塌。',
             '所以设计目标不是渲染质量，而是延迟。下游的一切——传输、骨骼、布料求解——都围绕「在一帧预算内把姿态送到衣服上」来安排。'] },
      { k: '03', t: 'RESEARCH', tz: '研究', type: 'text',
        en: ['Three observations shaped the architecture. First, a three-process chain (capture → middle service → engine) adds several hundred milliseconds on its own; the queue, not the model, is the bottleneck.',
             'Second, MediaPipe stays stable on the torso and upper limbs but drops landmarks on occluded or fast-moving limbs. Third, cloth solving is the most expensive step, so it has to be decoupled from pose updates rather than solved per frame.'],
        zh: ['三个观察决定了架构。第一，三进程串行（采集 → 中间服务 → 引擎）本身就带来几百毫秒；瓶颈是队列，不是模型。',
             '第二，MediaPipe 在躯干与上肢稳定，但在被遮挡或快速运动的肢体上会丢点。第三，布料解算最贵，必须与姿态更新解耦，而不是逐帧求解。'] },
      { k: '04', t: 'IMPLEMENTATION', tz: '实现', type: 'steps',
        en: ['The pipeline runs as five stages, each with one job.'],
        zh: ['管线分五段，每段只做一件事。'],
        items: [
          { n: '01', t: 'Capture', tz: '采集', d: 'Webcam frames through MediaPipe Pose; 13 landmarks retained for torso, arms and legs.', dz: '摄像头帧经 MediaPipe Pose 处理，保留躯干、手臂与腿部的 13 个关键点。' },
          { n: '02', t: 'Serialise', tz: '序列化', d: 'Landmarks normalised to screen space and packed into a fixed 312-byte payload.', dz: '关键点归一化到屏幕空间，打包成固定的 312 字节负载。' },
          { n: '03', t: 'Transport', tz: '传输', d: 'Single UDP hop on localhost. No handshake, no queue; roughly 4 ms added latency.', dz: '本机单跳 UDP，无握手、无队列，约增加 4ms 延迟。' },
          { n: '04', t: 'Drive', tz: '驱动', d: 'Unreal maps landmarks to a Control Rig skeleton; cloth solves on the animated body.', dz: 'Unreal 将关键点映射到 Control Rig，布料在动画后的身体上解算。' },
          { n: '05', t: 'Present', tz: '呈现', d: 'Garment renders with the live pose at 30 fps end to end.', dz: '服装随实时姿态渲染，端到端 30fps。' }
        ] },
      { tag: '04A', t: 'DATA FLOW', tz: '数据流', type: 'viz', viz: 'flow',
        en: ['The chain below is the argument of the project: seven stages, one frame budget. Hover a joint to read its normalised coordinate; click a stage to see what enters it, what leaves it, and what it costs.'],
        zh: ['下面的链路就是项目的论点：七段，一个帧预算。悬停关节读归一化坐标；点击任一阶段，看它收到什么、交出什么、花掉多少。'],
        note: 'Latency values are the design budget written before implementation. Landmark coordinates and the packet readout are simulated — no live camera is attached to this page.',
        noteZh: '时延数值是实现前写下的设计预算。关键点坐标与数据包读数均为模拟——本页没有接入实时摄像头。' },
      { k: '05', t: 'OUTCOME', tz: '结果', type: 'stats',
        en: ['Shipped as a working build and recorded in a single take. Measured on the development machine, in a single-camera setup with a plain background.'],
        zh: ['作为可运行的构建交付，并一镜到底录下。以下数据在开发机上测得：单摄像头、纯色背景。'],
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
        zh: ['管线是完整的，以下是它目前还覆盖不到的条件——写进文档是因为它们标出的是演示的边界，而不是缺失的功能。',
             '遮挡：手经过躯干时，关键点估计会跳，袖子跟着跳两三帧。加时间滤波能减少跳动，但会带来延迟，恰好抵消了目标。',
             '角度：服装假设了接近正面的站姿。转过身超过约 45 度，肩部映射就会扭曲。这两条是下一版要做的头两件事。'] },
      { k: '07', t: 'REFLECTION', tz: '复盘', type: 'text',
        en: ['This project taught me where product judgement enters a technical system. Choosing latency over fidelity is not an engineering decision — it is a decision about what people notice, made before any code was written.',
             'It also set the pattern for how I work since: build the smallest running version, measure the thing that actually breaks, and keep the failure visible in the documentation.'],
        zh: ['这个项目教会我产品判断如何进入一个技术系统。选择延迟而不是保真度，不是工程决定——它是关于「人会注意到什么」的决定，而且发生在写第一行代码之前。',
             '它也定下了我后来的工作方式：先做最小的可运行版本，测量真正会坏的地方，并把失败保留在文档里。'] }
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
    summaryZh: '把重阅读的研究工作围绕「溯源」重新组织，而不是围绕流畅度。',
    sections: [
      { k: '01', t: 'CONCEPT', tz: '概念', type: 'text',
        en: ['A concept for a research assistant that treats citation as a first-class object. Documents go in; a structured, cross-referenced reading surface comes out.',
             'This is a concept design. No model has been trained, no user testing has been run, and nothing in this page is presented as a shipped result.'],
        zh: ['一个把引用当作一等公民的研究助手概念。文档进去，一张结构化、可交叉参照的阅读界面出来。',
             '这是一个概念设计。没有训练模型，没有做用户测试，本页任何内容都不作为已交付成果呈现。'] },
      { k: '02', t: 'THE PROBLEM', tz: '问题', type: 'text',
        en: ['Existing assistants are good at producing fluent paragraphs and bad at telling you where each sentence came from. In academic reading, an unsourced sentence has no value — it costs time to verify.',
             'The real bottleneck is not comprehension speed. It is keeping the map of who claimed what, and which two papers quietly disagree.'],
        zh: ['现有助手擅长产出流畅段落，不擅长告诉你每句话从哪来。在学术阅读里，没有出处的句子没有价值——验证它要花时间。',
             '真正的瓶颈不是理解速度，而是维护一张地图：谁主张了什么，哪两篇论文在悄悄互相反对。'] },
      { k: '03', t: 'WORKFLOW', tz: '工作流', type: 'steps',
        en: ['Five moves, each reversible.'],
        zh: ['五个动作，每一步都可回溯。'],
        items: [
          { n: '01', t: 'Upload', tz: '导入', d: 'Bulk PDF intake with page-level anchors preserved.', dz: '批量导入 PDF，保留页级锚点。' },
          { n: '02', t: 'Extract', tz: '抽取', d: 'Claims, definitions and figures pulled into one structured table.', dz: '论断、定义与数据抽进一张结构化表。' },
          { n: '03', t: 'Compare', tz: '比读', d: 'Cross-document alignment; disagreements surface before agreement.', dz: '跨文档对齐，先呈现分歧再呈现共识。' },
          { n: '04', t: 'Answer', tz: '回答', d: 'Every generated sentence carries a citation or is marked as inference.', dz: '每句生成内容都带引用，否则明确标为推断。' },
          { n: '05', t: 'Report', tz: '成稿', d: 'Export a draft where each paragraph links back to its source page.', dz: '导出草稿，每段都可跳回来源页。' }
        ] },
      { tag: '03A', t: 'THE AUTOMATION BOUNDARY', tz: '自动化边界', type: 'viz', viz: 'workflow',
        en: ['Each step has a decision owner. The bar under it is not accuracy — it is how much of that step the model is allowed to do before a person has to look.'],
        zh: ['每一步都有决策归属。下面的条不是准确率——而是那一步里，模型被允许走多远，然后必须有人看一眼。'],
        note: 'Concept diagram. Percentages are a proposed division of labour for a future prototype, not measured model performance.',
        noteZh: '概念示意图。百分比是为未来原型提出的分工假设，不是实测的模型表现。' },
      { k: '04', t: 'AI CAPABILITY MAP', tz: 'AI 能力映射', type: 'text',
        en: ['Not every step should be automated. Extraction and alignment are high-confidence tasks that suit a model. Interpretation and judgement stay with the reader, and the interface says so: proposed conclusions are visually separated from extracted facts.',
             'This distinction is the design. A tool that blurs extraction and inference is worse than no tool at all, because it transfers the verification cost back to the user without warning.'],
        zh: ['不是每一步都该自动化。抽取与对齐是模型擅长的高置信任务；解释与判断留给读者，界面也把这件事说清楚：推断结论与抽取事实在视觉上严格分开。',
             '这个区分本身就是设计。把抽取和推断混在一起的工具，比没有工具更糟——它把验证成本悄悄转移回用户身上。'] },
      { k: '05', t: 'LIMITS & NEXT', tz: '局限与下一步', type: 'text',
        en: ['Known limits: long tables and non-English sources still mis-cite; the model cannot tell a hedge from a claim in dense academic prose.',
             'Next step is a wizard-of-oz test with five researchers doing a real literature review, to see whether the citation-first layout actually changes reading behaviour or just looks rigorous.'],
        zh: ['已知局限：长表格与非英文来源仍会误引；在密集的学术文风里，模型分不清「保留意见」和「明确主张」。',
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
    summaryZh: '一款带侧向气囊的曲面枕，从关于侧睡与面部压痕的田野工作中定义出来。',
    sections: [
      { k: '01', t: 'OVERVIEW', tz: '概述', type: 'text',
        en: ['A pillow for people who sleep on their side and wake up with marks on their face. The product pairs a contoured foam body with two lateral air cells that can be tuned independently, and a companion app that explains what changed and why.',
             'The starting point was personal: my mother has slept on her side for ten years and has tried most of the pillow categories on the market.'],
        zh: ['一只为侧睡者做的枕头——那种早上醒来脸上有压痕的人。产品由一个曲面泡棉主体、两个可独立调节的侧向气囊，以及一个解释「改了什么、为什么」的伴生 App 组成。',
             '起点是私人的：我母亲侧睡了十年，市面上几乎所有枕头品类她都试过。'] },
      { k: '02', t: 'RESEARCH', tz: '研究', type: 'text',
        en: ['42 questionnaire responses narrowed the problem. Sleep complaints clustered into difficulty falling asleep (32%), light sleep with frequent waking (26%), snoring (21%) and difficulty returning to sleep (14%). Only 7% reported no significant problem.',
             'Two in-depth interviews changed the hypothesis. People were not complaining about pillow firmness — they were complaining about the height difference between shoulder and head. A pillow that is right for the back is wrong for the side.'],
        zh: ['42 份问卷把问题收窄。睡眠困扰集中在入睡困难（32%）、浅睡易醒（26%）、打鼾（21%）与再次入睡困难（14%），只有 7% 表示无明显问题。',
             '两次深度访谈改变了假设。人们抱怨的不是枕头软硬，而是肩与头之间的高度差。适合仰睡的枕头，对侧睡是错的。'] },
      { k: '03', t: 'STRUCTURE', tz: '结构', type: 'text',
        en: ['Nine structural versions were modelled. The decisive change was small: moving the lateral air cell 10 mm outward changed the pressure distribution across the cheekbone and jaw more than any change in foam density.',
             'The final structure suspends the face over a shallow cavity while the shoulder takes the load, so the contact area on the face is reduced rather than cushioned.'],
        zh: ['一共建了九版结构。决定性的改动很小：把侧向气囊向外移 10mm，颧骨与下颌的压力分布变化，比任何泡棉密度调整都大。',
             '最终结构让面部悬在一个浅腔之上、由肩部承重，于是脸上的接触面积是被减少，而不是被缓冲。'] },
      { tag: '03A / WEBGL', t: 'EXPLODED STRUCTURE', tz: '结构爆炸图', type: 'viz', viz: 'explode',
        en: ['Eleven parts, drawn live in the browser from a model authored in Blender. Hover near the assembly and it opens; drag to orbit, pull the slider to set the separation, or click a part to look at it alone.'],
        zh: ['十一个部件在浏览器里实时绘制——模型在 Blender 里建好、导出为 GLB，网页只负责按 3D 文件声明的方向把它们推开。光标靠近即展开；拖拽旋转，拉滑块控制分离距离，点击单个部件可单独查看。'],
        note: 'Parts, materials and explode vectors come from the Blender build in /_src/blender. Dimensions are schematic; this is a presentation model, not production CAD.',
        noteZh: '部件、材质与爆炸向量都来自 /_src/blender 中的 Blender 工程。尺寸为示意，这是展示模型，不是生产图纸。' },
      { tag: '03B / RENDER', t: 'BLENDER STILLS', tz: '离线渲染', type: 'gallery',
        en: ['The same file rendered offline: assembled, half-open and fully separated. The web viewer and these stills share one source of truth — the empties, materials and explode vectors are authored once in Blender, exported to GLB for the browser and rendered in EEVEE for print.'],
        zh: ['同一个工程离线渲染的三帧：装配、半展开、完全分离。网页与这三张图共用同一份数据——空物体、材质与爆炸向量都只在 Blender 里定义一次，导出 GLB 给浏览器，再用 EEVEE 渲染成打印用的静帧。'],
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
        zh: ['一个 1:1 实体模型、一个可交互的 App 原型与七屏高保真。结构假设得到压力观察的支持，但未被证明：没有做睡眠试验，也没有量产工装。',
             '真实的部分：研究、九版结构、模型、界面。不真实的部分：任何关于「改善睡眠质量」的主张。'] },
      { k: '06', t: 'REFLECTION', tz: '复盘', type: 'text',
        en: ['Working on a physical object forced me to accept slower feedback. In interface work a change takes minutes; here it takes a model, a print, and a night of sleep.',
             'It also made me suspicious of smooth demo narratives. The honest version of this project ends with a question mark, and that felt more useful than a polished claim.'],
        zh: ['做实体物件逼我接受更慢的反馈。界面里改一版是几分钟的事；这里要一个模型、一次打样、一整夜的睡眠。',
             '它也让我对顺滑的展示叙事保持警惕。这个项目诚实的结尾是一个问号，而那比一句漂亮的结论更有用。'] }
    ],
    next: 'culinary-connect'
  });

  P.push({
    slug: 'ecorea', no: '04',
    title: 'ECOREA', titleZh: 'ECOREA',
    cat: 'GAME DESIGN / INTERACTION / WORLDBUILDING',
    catZh: '游戏设计 / 交互 / 世界观',
    year: '2025', role: 'Concept, narrative structure, interaction', roleZh: '概念、叙事结构、交互',
    tools: 'Figma · Twine · Unity prototype',
    type: 'In progress', typeZh: '进行中',
    status: 'progress', cover: '',
    summary: 'A world told across three timelines, where the player changes the past by repairing the present.',
    summaryZh: '一个横跨三条时间线的世界：玩家通过修复当下，改变过去。',
    sections: [
      { k: '01', t: 'CONCEPT', tz: '概念', type: 'text',
        en: ['ECOREA is a narrative interaction concept built on one mechanic: the environment the player repairs in the present becomes the history they walk through in the past.',
             'The project is in progress. Interaction structure and narrative map are defined; production art and a playable build are not public yet. Nothing on this page is presented as finished.'],
        zh: ['ECOREA 是一个叙事交互概念，建立在一个机制上：玩家在当下修复的环境，会成为他在过去走过的那段历史。',
             '项目仍在进行中。交互结构与叙事地图已定义；制作美术与可玩版本尚未公开。本页不把任何内容作为成品呈现。'] },
      { k: '02', t: 'STRUCTURE', tz: '结构', type: 'text',
        en: ['Three timelines share one geography. A river is a trade route, then a drained district, then a rebuilt park — the same coordinates, three states.',
             'The player never time-travels freely. Access is earned by completing a repair, which keeps the causality legible: you can only see the past you have already changed.'],
        zh: ['三条时间线共用一套地理。一条河先是要道，再是被抽干的城区，最后是重建的公园——同一组坐标，三种状态。',
             '玩家不能自由穿越。通行权通过完成一次修复获得，这让因果关系保持可读：你只能看见自己已经改变过的过去。'] },
      { k: '03', t: 'INTERACTION', tz: '交互', type: 'text',
        en: ['Interaction is deliberately quiet: walking, looking, and one repair verb. No combat, no inventory. The tension comes from seeing the consequence of a repair before you commit to it.',
             'A Twine prototype was used to test whether players understood the causality without explanation. The first version failed — players read the timelines as three separate levels.'],
        zh: ['交互刻意安静：行走、观察，和一个修复动词。没有战斗，没有背包。张力来自「在确认之前先看到后果」。',
             '用 Twine 原型测试玩家能否在没有解释的情况下理解因果。第一版失败了——玩家把三条时间线读成了三个独立关卡。'] },
      { k: '04', t: 'STATUS', tz: '状态', type: 'text',
        en: ['Current state: narrative map, interaction spec, and a grey-box prototype. Next milestone is a vertical slice of one district across all three timelines.',
             'No release date is claimed and no external playtest data is presented here.'],
        zh: ['当前状态：叙事地图、交互规格、一个灰盒原型。下一个里程碑是一个街区的三段时态纵向切片。',
             '不主张任何上线时间，本页也不呈现任何外部测试数据。'] }
    ],
    next: 'future'
  });

  P.push({
    slug: 'culinary-connect', no: '05',
    title: 'HONG KONG CHA CHAAN TENG', titleZh: '香港茶餐厅',
    cat: 'CULTURAL RESEARCH / VISUAL NARRATIVE / EXPERIENCE',
    catZh: '文化研究 / 视觉叙事 / 体验',
    year: '2025', role: 'Research, IA, UI, prototype', roleZh: '研究、信息架构、界面、原型',
    tools: 'Figma · Field notes · 11 screens',
    type: 'Cultural research', typeZh: '文化研究',
    status: 'live', cover: 'assets/img/scene-culinary.webp',
    coverAlt: 'Morning light on a cha chaan teng booth, milk tea and a pineapple bun on the table',
    summary: 'Turning Cantonese ordering shorthand into an ordering card a visitor can hold up to the waiter.',
    summaryZh: '把粤语点单缩写，做成一张可以举给侍应看的点单卡。',
    sections: [
      { k: '01', t: 'OVERVIEW', tz: '概述', type: 'text',
        en: ['A digital ordering card for visitors who cannot speak Cantonese. Not a menu translation app — a single screen you can hold up, point at, and be understood.',
             'The design came out of three mornings sitting in the same booth, watching people fail at one specific minute: the moment of ordering.'],
        zh: ['一张给不会讲粤语的游客用的点单卡。不是菜单翻译 App——而是一屏你能举起来、指一下、对方就懂的东西。',
             '设计来自三个早晨，坐在同一张卡座里，看人们在同一分钟失败：点单的那一刻。'] },
      { k: '02', t: 'FIELD NOTES', tz: '田野笔记', type: 'text',
        en: ['Ordering in a cha chaan teng is a compressed protocol. A drink carries temperature, sweetness, ice level and lemon; a dish carries a starch, a topping and a sauce. Regulars speak it in four syllables.',
             'Visitors try to translate full sentences, which fails twice: the waiter is already moving, and the shorthand has no sentence form. The design had to match the grammar of the room, not the grammar of a menu.'],
        zh: ['茶餐厅点单是一套压缩协议。一杯饮料带温度、甜度、冰量与柠檬；一份主食带粉面、配料与酱汁。熟客四个音节说完。',
             '游客试图翻译整句，于是失败两次：侍应已经在走了，而这套缩写根本没有句子形式。设计必须匹配这个房间的语法，而不是菜单的语法。'] },
      { k: '03', t: 'KEY INSIGHT', tz: '关键洞察', type: 'text',
        en: ['Complaint data from the study grouped into service attitude (35%) and language barrier (25%) — 60% of complaints sit in the same minute, and the first two categories are often the same event described from two sides.',
             'When language fails, service is perceived as rudeness. That reframing moved the project from translation to legibility: make the order readable at a glance, across a noisy counter.'],
        zh: ['研究中的投诉数据聚在服务态度（35%）与语言障碍（25%）——六成投诉落在同一分钟，而前两类常常是同一件事的两面。',
             '语言失效时，服务会被感知为态度差。这个重新定义把项目从「翻译」推到「可读性」：让订单能在嘈杂的柜台前一眼读懂。'] },
      { k: '04', t: 'SYSTEM', tz: '系统', type: 'text',
        en: ['The interface is built from three rules, not a phrase list: pick a base, pick a topping, pick a drink modifier. Thirty-two Cantonese shorthand phrases map onto those slots.',
             'Every combination produces a card with large type, a Cantonese line and a pointing gesture. The card is designed to be shown, not read aloud.'],
        zh: ['界面由三条规则构成，而不是一张短语表：选主食、选配料、选饮品修饰。32 条粤语缩写映射进这些槽位。',
             '任何组合都会生成一张卡：大字、一行粤语、一个指示手势。这张卡是设计给人看的，不是给人念的。'] },
      { k: '05', t: 'INTERFACE', tz: '界面', type: 'gallery',
        en: ['Eleven screens, from entry to the final card.'],
        zh: ['十一屏，从入口到最终的点单卡。'],
        items: [
          { src: 'assets/img/screens/hk-home.webp', cap: 'Entry — three decisions, nothing else', capZh: '入口 — 只有三个决定' },
          { src: 'assets/img/screens/hk-food.webp', cap: 'Choosing a base', capZh: '选择主食' },
          { src: 'assets/img/screens/hk-translate.webp', cap: 'Shorthand decoded in place', capZh: '缩写就地解码' },
          { src: 'assets/img/screens/hk-word.webp', cap: 'The final card, meant to be held up', capZh: '最终点单卡，用来举起来' }
        ] },
      { k: '06', t: 'OUTCOME', tz: '结果', type: 'text',
        en: ['Eleven high-fidelity screens covering 32 phrases, tested as a prototype with three Cantonese speakers for comprehension of the card.',
             'No in-restaurant trial was run. The honest limit: the card is legible, but whether a waiter accepts a phone held up at a busy counter is a social question the prototype cannot answer.'],
        zh: ['十一屏高保真，覆盖 32 条短语；以原型形式请三位粤语使用者测试了卡片的可理解度。',
             '没有做店内实测。诚实的局限是：卡片可读，但在忙碌的柜台前举起手机，侍应是否接受，是一个原型回答不了的社会问题。'] },
      { k: '07', t: 'REFLECTION', tz: '复盘', type: 'text',
        en: ['This project changed how I define research. Before it, I thought research meant gathering requirements. Now I think it means finding the minute where something breaks.',
             'It also taught me that the best interface for a social situation is often the smallest one. The final design is one card, because a phone held up between two people has no room for navigation.'],
        zh: ['这个项目改变了我对研究的定义。在此之前，我以为研究是收集需求；现在我认为研究是找到「出问题的那一分钟」。',
             '它也教会我：为社交场景做界面，往往越小越好。最终设计只有一张卡，因为两个人之间举着的那台手机，没有空间放导航。'] }
    ],
    next: 'virtuwear'
  });

  P.push({
    slug: 'future', no: '06',
    title: 'FUTURE TECH FASHION', titleZh: '未来科技时尚',
    cat: 'FASHION / MATERIAL RESEARCH / EXPERIMENTAL',
    catZh: '服装 / 材料研究 / 实验',
    year: '2024', role: 'Garment design, material study', roleZh: '服装设计、材料研究',
    tools: 'CLO3D · Pattern drafting · Technical fabric',
    type: 'Material study', typeZh: '材料研究',
    status: 'study', cover: 'assets/img/vw-utility.webp',
    coverAlt: 'A grey technical utility jacket suspended against a warm grey wall',
    summary: 'A silhouette and material study on technical outerwear — garment studies only.',
    summaryZh: '一次关于机能外套的廓形与材料研究——只有服装本体。',
    sections: [
      { k: '01', t: 'STUDY', tz: '研究', type: 'text',
        en: ['A garment study rather than a product. Three outerwear silhouettes were drafted, built in CLO3D, and compared for how technical fabric behaves when a pattern assumes woven cotton.',
             'No commercial outcome, no user testing, no market claim. This is the material groundwork that later fed into the virtual try-on pipeline.'],
        zh: ['这是服装研究，不是产品。打了三版外套廓形，在 CLO3D 里做成衣，比较当版型仍按梭织棉假设时，机能面料会怎么表现。',
             '没有商业结果，没有用户测试，没有市场主张。它是后来喂给虚拟试衣管线的材料底子。'] },
      { k: '02', t: 'MATERIAL', tz: '材料', type: 'text',
        en: ['Technical fabric does not drape — it holds. Patterns drafted for cotton produce standing seams and collapsed shoulders on laminated nylon. Each silhouette had to be re-drafted rather than adjusted.',
             'The useful finding was about seam allowance: on a stiff fabric, 4 mm of extra allowance reads as structure, and 8 mm reads as a mistake.'],
        zh: ['机能面料不垂坠——它支撑。按棉布打的版，用在对贴尼龙上会出现立起的缝份和塌掉的肩。每个廓形都得重打，而不是微调。',
             '有用的发现关于缝份：在硬挺面料上，多 4mm 读作结构，多 8mm 读作失误。'] },
      { k: '03', t: 'SILHOUETTE', tz: '廓形', type: 'gallery',
        en: ['Three garment studies, photographed flat against a neutral wall so the silhouette is the only subject.'],
        zh: ['三件服装研究，平挂在素墙前拍摄，让廓形成为唯一主体。'],
        items: [
          { src: 'assets/img/vw-leather.webp', cap: 'Leather biker — structure without padding', capZh: '皮夹克 — 无填充的结构' },
          { src: 'assets/img/vw-dress.webp', cap: 'Silk dress — the counter-test for drape', capZh: '真丝长裙 — 垂坠的对照组' },
          { src: 'assets/img/vw-utility.webp', cap: 'Utility jacket — layered panels', capZh: '机能外套 — 多层分片' }
        ] },
      { k: '04', t: 'STATUS', tz: '状态', type: 'text',
        en: ['Three finished garment studies and a set of drafting notes. Nothing was produced at scale and no collaboration is claimed.'],
        zh: ['三件完成的服装研究与一套打版笔记。没有量产，也不主张任何合作。'] }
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
      var ALIAS = { culinary: 'culinary-connect', 'cha-chaan-teng': 'culinary-connect' };
      if (ALIAS[slug]) slug = ALIAS[slug];
      for (var i = 0; i < P.length; i++) if (P[i].slug === slug) return P[i];
      return P[0];
    }
  };
})();
