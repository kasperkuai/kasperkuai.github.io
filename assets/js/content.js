/* =========================================================
   站点内容 — 中英双语同构数据树
   渲染器读 CONTENT[lang]，两棵树的 key 必须完全一致。
   个人作品集定位：展示「做过什么、怎么想、做到哪」，
   不写报价、不写交接、不写服务流程。
   ========================================================= */
window.CONTENT = {

  meta: {
    email: '1952735321@qq.com',
    nameZh: '蒯义泉',
    nameEn: 'Yiquan Kuai',
    year: '2026'
  },

  /* ==================== 中文 ==================== */
  zh: {
    ui: {
      menu: '菜单', close: '关闭', lang: 'EN', langTitle: 'Switch to English',
      index: '索引', top: '顶部', copy: '复制邮箱', copied: '已复制 ✓'
    },

    nav: [
      { id: 'work',        label: '作品', short: 'Work' },
      { id: 'philosophy',  label: '主张', short: 'Idea' },
      { id: 'practice',    label: '实践', short: 'Practice' },
      { id: 'experiments', label: '实验', short: 'Lab' },
      { id: 'about',       label: '关于', short: 'About' },
      { id: 'contact',     label: '联系', short: 'Contact' }
    ],

    hero: {
      eyebrow: '作品集 / 2026',
      name: '蒯义泉',
      nameSub: 'Yiquan Kuai',
      role: '产品与交互设计 · 实时 3D',
      lead: '学的是服装设计，做的是数字产品。',
      leadEm: '关心人在陌生规则里，怎么不犯错。',
      intro: '武汉商学院服装与服饰设计 2023 级。从用户研究、信息架构到界面落地，一路做完 —— 版型是身体的界面，流程是行为的版式。',
      facts: [
        { v: '03', l: '个项目作品' },
        { v: '10', l: '项获奖荣誉' },
        { v: '02', l: '段独立研究' },
        { v: '2026', l: '作品集版本' }
      ],
      scroll: '向下',
      side: '基于武汉 · 30.59°N 114.31°E'
    },

    sections: {
      work:       { no: '01', label: 'Selected Work', title: '精选作品', note: '每个项目都从一句判断开始，而不是从一张效果图开始。下面三个案例保留了取舍、失败和最后留下来的细节。', meta: '03 个项目 / 2025—2026' },
      practice:   { no: '02', label: 'Practice', title: '四个动作，反复用', note: '这不是流程，是习惯。每个项目里它们会换顺序、换比重，但一个都不会少。', hint: '点开卡片看背面' },
      experience: { no: '03', label: 'Experience', title: '项目经历', note: '倒序排列。每条后面写的是它最后停在哪 —— 交付了什么，哪里没做完。', meta: '06 段经历' },
      research:   { no: '04', label: 'Research', title: '独立科研经历', note: '没有人布置的题目。自己立项、自己收数据、自己推翻自己一次。', meta: '02 个课题' },
      timeline:   { no: '05', label: 'Timeline', title: '个人经历', note: '一条线，从版房走到屏幕。', meta: '2023 — 2026' },
      honors:     { no: '06', label: 'Honors', title: '获奖与荣誉', note: '', meta: '2024—2026' },
      about:      { no: '07', label: 'About', title: '关于我', note: '' },
      contact:    { no: '08', label: 'Contact', title: '说说话。', note: '不一定是项目。一个问题、一句反对意见，都很欢迎。' }
    },

    work: [
      { slug: 'culinary-connect', theme: 'culinary', name: '茶餐厅点单', en: 'Culinary Connect', tag: '01 / UX', year: '2025', meta: '交互设计 / 服务设计 · 11 屏', cover: 'assets/img/scene-culinary.webp', alt: '清晨的茶餐厅卡座，桌上放着奶茶与菠萝油', phones: ['assets/img/screens/hk-home.webp', 'assets/img/screens/hk-translate.webp'] },
      { slug: 'sleep-pillow', theme: 'pillow', name: '智能睡眠美容枕', en: 'Smart Sleep Beauty Pillow', tag: '02 / PRODUCT', year: '2026', meta: '产品定义 / 结构 / App · 1:1 模型', cover: 'assets/img/scene-pillow.webp', alt: '夜间卧室床头，薰衣草色灯带照着曲面枕头', phones: ['assets/img/screens/sl-recovery.webp', 'assets/img/screens/sl-device.webp'] },
      { slug: 'virtuwear', theme: 'virtuwear', name: '虚拟试衣', en: 'VIRTUWEAR', tag: '03 / 3D', year: '2026', meta: '实时 3D / 交互系统 · 30fps', cover: 'assets/img/scene-virtuwear.webp', alt: '暖灰墙前并排悬挂的三件服装，硬光投出长影', phones: ['assets/img/vw-leather.webp', 'assets/img/vw-dress.webp'] }
    ],

    practice: [
      { no: '01', title: '观察', en: 'Observe', tag: 'Field', desc: '先去现场，不先画稿。', back: '在茶餐厅坐了三个早晨，才看懂「走青」不是口味，是一套只有熟客才掌握的语法。', points: ['现场记录优先于问卷', '拍下真实的手部动作', '先当客人，再当设计师'] },
      { no: '02', title: '定义', en: 'Frame', tag: 'Scope', desc: '把问题缩到一句话。', back: '如果一句话说不清要解决什么，那说明还没想清楚。缩范围不是偷懒，是让判断可被检验。', points: ['一句话说不清就不动手', '先写「不做什么」', '用数据确认问题存在'] },
      { no: '03', title: '制作', en: 'Build', tag: 'Craft', desc: '设计和代码同时推进。', back: '稿子和实现之间的差距，只有在真机上才看得见。行距、缓动、第一帧，都在这一段定下来。', points: ['先做能点的那一版', '在真机上调间距', '动效服务于理解'] },
      { no: '04', title: '复盘', en: 'Reflect', tag: 'Honesty', desc: '写下没做成的部分。', back: '每个项目结尾我都会写一页「哪里不成立」。承认边界，比多放两张效果图有用。', points: ['结论要能被推翻', '记录失败的那一版', '留给下一个项目'] }
    ],

    experience: [
      { year: '2026', title: '智能睡眠美容枕', role: '独立完成', kind: 'Product', desc: '从母亲十年的失眠与侧睡出发，定义「颈侧气囊 + 面部悬空」结构，做到 1:1 模型与 7 屏 App。停在：结构成立，未做量产验证。', tags: ['产品定义', '结构', 'App UI'], href: 'case.html?p=sleep-pillow' },
      { year: '2026', title: 'VIRTUWEAR 虚拟试衣', role: '独立完成', kind: 'Real-time', desc: '摄像头 → 33 个关键点 → UDP 单跳 → UE5 骨骼驱动与布料解算，跑到 30fps。停在：管线可运行，遮挡仍有边缘瑕疵。', tags: ['MediaPipe', 'UE5', 'CLO3D'], href: 'case.html?p=virtuwear' },
      { year: '2025', title: '茶餐厅点单 Culinary Connect', role: '独立完成', kind: 'UX', desc: '把粤语点单缩写拆成「主食 / 配料 / 饮品」三段规则，做成可举给侍应看的点单卡，11 屏高保真。停在：翻译覆盖 32 条短语。', tags: ['田野研究', '信息架构', 'UI'], href: 'case.html?p=culinary-connect' },
      { year: '2025', title: '澳门大学访学联合工作坊', role: '小组成员 / 4 人', kind: 'Workshop', desc: '两校混编小组，用四天做一个面向旧城游客的服务触点提案，负责用户旅程与界面部分。', tags: ['服务设计', '跨校协作'], href: '' },
      { year: '2024', title: '中国好创意设计大赛', role: '团队 3 人 / 主设计', kind: 'Award', desc: '以服装版型数字化为题，做了一套从三维量体到版片导出的可视化工具原型，获全国二等奖。', tags: ['数字服装', '可视化'], href: '' },
      { year: '2023', title: '校级创新训练 · 版型数字化', role: '成员', kind: 'Lab', desc: '第一次把纸样搬进软件：记录版片在虚拟人体上的形变误差，为后续的虚拟试衣埋下技术底子。', tags: ['CLO3D', '版片'], href: '' }
    ],

    research: [
      {
        period: '2025 — 至今', status: '在研', type: '国家级大学生创新创业训练计划',
        title: '基于姿态识别的实时虚拟试衣管线',
        role: '独立 · 立项人',
        desc: '研究「普通摄像头能否达到可接受的试衣延迟」。把管线从三进程串行改成 Python → UDP → UE5 单跳，端到端延迟从 400ms 压到 120ms 以内，并量化了关键点丢失对布料形变的影响。',
        metrics: [{ k: '120ms', v: '端到端延迟' }, { k: '30fps', v: '稳定帧率' }, { k: '33', v: '关键点' }]
      },
      {
        period: '2025', status: '已结题', type: '自选课题 · 独立',
        title: '侧睡姿态与面部压痕的力学观察',
        role: '独立 · 全部环节',
        desc: '用 42 份问卷筛出高频侧睡人群，再用简易压力感应片记录颧骨与下颌的受压分布，验证「压痕来自肩枕高度差而非软硬」这一假设，直接决定了睡眠枕的结构方案。',
        metrics: [{ k: '42', v: '份问卷' }, { k: '2', v: '位深访' }, { k: '9', v: '版结构' }]
      }
    ],

    timeline: [
      { date: '2023.09', title: '入读武汉商学院', desc: '服装与服饰设计。第一次进版房，学会用纸和针去理解身体。', tag: 'Start' },
      { date: '2024.03', title: '第一次打开 Figma', desc: '给社团做招新页。那天发现自己更在意「点下去之后发生什么」。', tag: 'First UI' },
      { date: '2024.11', title: '中国好创意 · 全国二等奖', desc: '团队三人，把纸样搬进软件。第一次拿到国家级的认可。', tag: 'Award' },
      { date: '2025.06', title: '澳门大学访学', desc: '四天工作坊，和另一所学校的人一起做旧城服务提案。学会在陌生团队里找到自己的位置。', tag: 'Exchange' },
      { date: '2025.10', title: '茶餐厅项目收尾', desc: '十一个屏，三十二句粤语缩写。第一次把田野笔记变成可点的界面。', tag: 'Project' },
      { date: '2026.01', title: '睡眠枕 1:1 模型', desc: '改了九版结构。气囊挪 10mm，脸上的压力分布就完全不同。', tag: 'Model' },
      { date: '2026.05', title: 'VIRTUWEAR 跑到 30fps', desc: '连续四次紫屏之后，管线终于稳了。那天在屏幕前站了很久。', tag: 'Build' },
      { date: '2026.11', title: '作品集上线', desc: '手写 HTML / CSS / JS，无框架。把自己的东西第一次完整摊开。', tag: 'Now' }
    ],

    honors: [
      { name: '国家奖学金', kind: '1 次', mark: 'circle' },
      { name: '国家励志奖学金', kind: '2 次', mark: 'square' },
      { name: '校级专业奖学金', kind: '3 次', mark: 'arc' },
      { name: '中国好创意设计大赛', kind: '全国二等奖', mark: 'tri' },
      { name: '数字媒体科技竞赛', kind: '全国二等奖', mark: 'lines' },
      { name: '未来设计师大赛', kind: '省级一等奖', mark: 'hex' },
      { name: '蓝桥杯', kind: '省级三等奖', mark: 'plus' },
      { name: '澳门大学访学', kind: '2025', mark: 'diamond' }
    ],

    about: {
      statement: ['学的是服装，', '做的是界面，都落在人身上。'],
      body: [
        '2023 年进入武汉商学院读服装与服饰设计。大一下开始接触交互设计，慢慢发现做衣服和做界面是同一件事：都在处理人和物之间的距离 —— 版型是身体的界面，流程是行为的版式。',
        '做过 VR 虚拟试衣、智能睡眠枕、香港茶餐厅点餐 App。用 Figma 画流程，用 CLO3D 和 UE5 把衣服立起来，用 Python 和 MediaPipe 让身体动起来。这些不是三个方向，而是同一条线上的三个点。',
        '我更喜欢做那种「用起来不费劲」的东西：不需要说明书，不需要培训，第一眼就知道下一步在哪。'
      ],
      sign: '蒯义泉 · 2026 年冬，武汉',
      caps: [
        { no: '01', name: '交互与界面设计', desc: '用户研究、旅程地图、信息架构，一直到低高保真原型与 UI。重点是把流程理顺，而不是把页面画满。', tag: 'UX / UI' },
        { no: '02', name: '产品定义与结构', desc: '从功能架构、材料选型到结构验证，把一件硬件和它背后的流程一起定义清楚。', tag: 'Product' },
        { no: '03', name: '3D 与实时交互', desc: 'CLO3D 建模、UE5 实时渲染、姿态识别驱动骨骼。让布料和身体在屏幕上真的动起来。', tag: '3D / Real-time' },
        { no: '04', name: '视觉与 AIGC 内容', desc: '三维渲染、数字视觉、视频剪辑与 AIGC 辅助创作。工具在变，判断力不会变。', tag: 'Visual' }
      ]
    },

    contact: {
      mail: '1952735321@qq.com',
      title: ['说说话。', 'Say hello.'],
      lead: '不一定是项目。一个问题、一句反对意见，都很欢迎。',
      cols: [
        { h: '下载 / CV', links: ['Download CV ↗'], href: 'assets/cv/Yiquan-Kuai-CV.pdf' },
        { h: '当前状态', v: '在校 · 2027 届', sub: '接受实习与联合课题' },
        { h: '坐标', v: '武汉 · 中国', sub: '30.59°N 114.31°E' }
      ],
      map: { place: '武汉', en: 'Wuhan', coord: '30.59°N / 114.31°E', label: '我在这里' }
    },

    footer: {
      left: '© 2026 蒯义泉 · Yiquan Kuai',
      built: '手写 HTML / CSS / JS · 无框架',
      top: '顶部'
    }
  },

  /* ==================== English ==================== */
  en: {
    ui: {
      menu: 'Menu', close: 'Close', lang: '中文', langTitle: '切换到中文',
      index: 'Index', top: 'Top', copy: 'Copy email', copied: 'Copied ✓'
    },

    nav: [
      { id: 'work',        label: 'Work', short: '作品' },
      { id: 'philosophy',  label: 'Idea', short: '主张' },
      { id: 'practice',    label: 'Practice', short: '实践' },
      { id: 'experiments', label: 'Lab', short: '实验' },
      { id: 'about',       label: 'About', short: '关于' },
      { id: 'contact',     label: 'Contact', short: '联系' }
    ],

    hero: {
      eyebrow: 'Portfolio / 2026',
      name: 'Yiquan Kuai',
      nameSub: '蒯义泉',
      role: 'Product & Interaction Design · Real-time 3D',
      lead: 'Trained in fashion design, working in digital products.',
      leadEm: 'I care about how people avoid mistakes inside unfamiliar rules.',
      intro: 'Undergraduate in Fashion & Apparel Design at Wuhan Business University, class of 2023. I carry each project end to end — research, information architecture, interface. A pattern is an interface for the body; a flow is a layout for behaviour.',
      facts: [
        { v: '03', l: 'Projects' },
        { v: '10', l: 'Awards' },
        { v: '02', l: 'Research' },
        { v: '2026', l: 'Edition' }
      ],
      scroll: 'Scroll',
      side: 'Based in Wuhan · 30.59°N 114.31°E'
    },

    sections: {
      work:       { no: '01', label: 'Selected Work', title: 'Selected Work', note: 'Every project starts with a judgement, not a mockup. These three keep the trade-offs, the dead ends, and the few details that survived.', meta: '03 projects / 2025—2026' },
      practice:   { no: '02', label: 'Practice', title: 'Four moves, used again and again', note: 'Not a process — habits. Their order and weight change per project, but none of them ever drops out.', hint: 'Tap a card to see the back' },
      experience: { no: '03', label: 'Experience', title: 'Project Experience', note: 'Newest first. Each entry ends where the work actually stopped — what shipped, what did not.', meta: '06 entries' },
      research:   { no: '04', label: 'Research', title: 'Independent Research', note: 'Questions nobody assigned. Self-proposed, self-collected, and disproved at least once by my own data.', meta: '02 studies' },
      timeline:   { no: '05', label: 'Timeline', title: 'Timeline', note: 'One line, from the pattern room to the screen.', meta: '2023 — 2026' },
      honors:     { no: '06', label: 'Honors', title: 'Honors & Awards', note: '', meta: '2024—2026' },
      about:      { no: '07', label: 'About', title: 'About', note: '' },
      contact:    { no: '08', label: 'Contact', title: "Let's talk.", note: 'Not necessarily a project. A question, or a disagreement, is just as welcome.' }
    },

    work: [
      { slug: 'culinary-connect', theme: 'culinary', name: 'Culinary Connect', en: '茶餐厅点单', tag: '01 / UX', year: '2025', meta: 'UX / Service Design · 11 screens', cover: 'assets/img/scene-culinary.webp', alt: 'A booth in a Hong Kong cha chaan teng at dawn, milk tea and pineapple bun on the table', phones: ['assets/img/screens/hk-home.webp', 'assets/img/screens/hk-translate.webp'] },
      { slug: 'sleep-pillow', theme: 'pillow', name: 'Smart Sleep Beauty Pillow', en: '智能睡眠美容枕', tag: '02 / PRODUCT', year: '2026', meta: 'Product Definition / Structure / App · 1:1 model', cover: 'assets/img/scene-pillow.webp', alt: 'A bedside at night, lavender light strip grazing a contoured pillow', phones: ['assets/img/screens/sl-recovery.webp', 'assets/img/screens/sl-device.webp'] },
      { slug: 'virtuwear', theme: 'virtuwear', name: 'VIRTUWEAR', en: '虚拟试衣', tag: '03 / 3D', year: '2026', meta: 'Real-time 3D / Interaction · 30fps', cover: 'assets/img/scene-virtuwear.webp', alt: 'Three garments hanging in a row against a warm grey wall, hard light casting long shadows', phones: ['assets/img/vw-leather.webp', 'assets/img/vw-dress.webp'] }
    ],

    practice: [
      { no: '01', title: 'Observe', en: '观察', tag: 'Field', desc: 'Go to the place first. Draw later.', back: 'I sat in a cha chaan teng for three mornings before I understood that “zau ceng” is not a taste — it is a grammar only regulars know.', points: ['Field notes before surveys', 'Photograph real hand movements', 'Be a customer, then a designer'] },
      { no: '02', title: 'Frame', en: '定义', tag: 'Scope', desc: 'Shrink the problem to one sentence.', back: 'If it cannot be said in one sentence, it is not understood yet. Narrowing scope is not laziness — it makes the judgement testable.', points: ['No sentence, no sketch', 'Write down what you will not do', 'Confirm the problem with data'] },
      { no: '03', title: 'Build', en: '制作', tag: 'Craft', desc: 'Design and code move together.', back: 'The gap between the mockup and the build only shows up on a real screen. Leading, easing, the first frame — all decided here.', points: ['Ship the clickable version first', 'Tune spacing on device', 'Motion serves comprehension'] },
      { no: '04', title: 'Reflect', en: '复盘', tag: 'Honesty', desc: 'Write down what did not work.', back: 'Every project ends with a page titled “where this fails”. Admitting the boundary is worth more than two extra hero renders.', points: ['Conclusions must be falsifiable', 'Keep the failed version', 'Hand it to the next project'] }
    ],

    experience: [
      { year: '2026', title: 'Smart Sleep Beauty Pillow', role: 'Solo', kind: 'Product', desc: 'Started from my mother’s ten years of insomnia and side-sleeping. Defined a “cervical air cell + suspended face cradle” structure, built a 1:1 model and a 7-screen app. Stopped at: structure holds, mass production unverified.', tags: ['Product definition', 'Structure', 'App UI'], href: 'case.html?p=sleep-pillow' },
      { year: '2026', title: 'VIRTUWEAR — virtual fitting', role: 'Solo', kind: 'Real-time', desc: 'Webcam → 33 landmarks → single-hop UDP → UE5 skeletal drive and cloth solve, stable at 30fps. Stopped at: pipeline runs, occlusion still shows edge artifacts.', tags: ['MediaPipe', 'UE5', 'CLO3D'], href: 'case.html?p=virtuwear' },
      { year: '2025', title: 'Culinary Connect', role: 'Solo', kind: 'UX', desc: 'Broke Cantonese ordering shorthand into a three-slot grammar — staple / topping / drink — and turned it into an order card you can hold up to the waiter. 11 high-fidelity screens. Stopped at: 32 phrases covered.', tags: ['Field research', 'IA', 'UI'], href: 'case.html?p=culinary-connect' },
      { year: '2025', title: 'UM Macau joint workshop', role: 'Team of 4', kind: 'Workshop', desc: 'Mixed teams from two universities, four days, one service-touchpoint proposal for the old town. I owned the journey map and the interface layer.', tags: ['Service design', 'Cross-school'], href: '' },
      { year: '2024', title: 'China Creative Design Award', role: 'Team of 3 / lead designer', kind: 'Award', desc: 'A visual toolkit that takes a 3D body scan through to exported pattern pieces. National second prize.', tags: ['Digital garment', 'Visualisation'], href: '' },
      { year: '2023', title: 'Undergraduate innovation training', role: 'Member', kind: 'Lab', desc: 'First time moving paper patterns into software: logged deformation error of pattern pieces on virtual bodies. The technical seed for the later fitting work.', tags: ['CLO3D', 'Patterns'], href: '' }
    ],

    research: [
      {
        period: '2025 — present', status: 'Ongoing', type: 'National Undergraduate Innovation & Entrepreneurship Programme',
        title: 'A real-time virtual fitting pipeline from pose estimation',
        role: 'Sole researcher · PI',
        desc: 'Asking whether an ordinary webcam can reach an acceptable latency for fitting. Rebuilt the pipeline from three chained processes into a single Python → UDP → UE5 hop, cutting end-to-end latency from 400ms to under 120ms, then quantified how landmark dropout propagates into cloth deformation.',
        metrics: [{ k: '120ms', v: 'end-to-end latency' }, { k: '30fps', v: 'stable framerate' }, { k: '33', v: 'landmarks' }]
      },
      {
        period: '2025', status: 'Completed', type: 'Self-initiated study',
        title: 'Mechanics of facial pressure marks during side-sleeping',
        role: 'Sole researcher · all stages',
        desc: 'Screened frequent side-sleepers with 42 questionnaires, then recorded pressure distribution over cheekbone and jaw with simple sensor film. Confirmed that marks come from the shoulder–pillow height gap rather than firmness — which decided the structure of the pillow project.',
        metrics: [{ k: '42', v: 'questionnaires' }, { k: '2', v: 'deep interviews' }, { k: '9', v: 'structure versions' }]
      }
    ],

    timeline: [
      { date: '2023.09', title: 'Wuhan Business University', desc: 'Fashion & Apparel Design. First time in the pattern room — learning the body through paper and pins.', tag: 'Start' },
      { date: '2024.03', title: 'First Figma file', desc: 'A recruitment page for a student club. That was the day I noticed I cared more about what happens after the click.', tag: 'First UI' },
      { date: '2024.11', title: 'China Creative Design Award', desc: 'Three of us moved paper patterns into software. The first national-level recognition.', tag: 'Award' },
      { date: '2025.06', title: 'Exchange at University of Macau', desc: 'Four-day workshop, a service proposal for the old town. Learned where I fit inside an unfamiliar team.', tag: 'Exchange' },
      { date: '2025.10', title: 'Culinary Connect wrapped', desc: 'Eleven screens, thirty-two Cantonese phrases. First time field notes became a tappable interface.', tag: 'Project' },
      { date: '2026.01', title: 'Pillow, 1:1 model', desc: 'Nine structure revisions. Move the air cell by 10mm and the pressure map changes completely.', tag: 'Model' },
      { date: '2026.05', title: 'VIRTUWEAR hits 30fps', desc: 'After four purple screens in a row, the pipeline finally held. I stood in front of the monitor for a while.', tag: 'Build' },
      { date: '2026.11', title: 'Portfolio goes live', desc: 'Hand-written HTML / CSS / JS, no framework. The first time all of it is laid out in one place.', tag: 'Now' }
    ],

    honors: [
      { name: 'National Scholarship', kind: '×1', mark: 'circle' },
      { name: 'National Endeavour Scholarship', kind: '×2', mark: 'square' },
      { name: 'University Merit Scholarship', kind: '×3', mark: 'arc' },
      { name: 'China Creative Design Award', kind: 'National 2nd', mark: 'tri' },
      { name: 'Digital Media Technology Competition', kind: 'National 2nd', mark: 'lines' },
      { name: 'Future Designer Award', kind: 'Provincial 1st', mark: 'hex' },
      { name: 'Lanqiao Cup', kind: 'Provincial 3rd', mark: 'plus' },
      { name: 'UM Macau exchange', kind: '2025', mark: 'diamond' }
    ],

    about: {
      statement: ['Trained in fashion,', 'working on interfaces — both land on a body.'],
      body: [
        'I entered Wuhan Business University in 2023 to study fashion and apparel design. Halfway through my first year I started learning interaction design, and slowly realised that making clothes and making interfaces are the same job: both manage the distance between a person and a thing. A pattern is an interface for the body; a flow is a layout for behaviour.',
        'I have built VR fitting, a smart sleep pillow, and a cha chaan teng ordering app. Figma for flows, CLO3D and UE5 to stand the garments up, Python and MediaPipe to make the body move. These are not three directions — they are three points on one line.',
        'I prefer making things that do not need explaining: no manual, no training, and you already know the next step at first glance.'
      ],
      sign: 'Yiquan Kuai · Winter 2026, Wuhan',
      caps: [
        { no: '01', name: 'Interaction & Interface', desc: 'User research, journey maps, information architecture, then wireframes and UI. The point is to straighten the flow, not to fill the page.', tag: 'UX / UI' },
        { no: '02', name: 'Product Definition', desc: 'From functional architecture and material choice to structural validation — defining a piece of hardware together with the process around it.', tag: 'Product' },
        { no: '03', name: '3D & Real-time', desc: 'CLO3D modelling, UE5 real-time rendering, pose-driven skeletal animation. Making cloth and bodies actually move on screen.', tag: '3D / Real-time' },
        { no: '04', name: 'Visual & AIGC', desc: '3D rendering, digital visuals, editing and AI-assisted making. The tools change; the judgement does not.', tag: 'Visual' }
      ]
    },

    contact: {
      mail: '1952735321@qq.com',
      title: ['Let’s talk.', '说说话。'],
      lead: 'Not necessarily a project. A question, or a disagreement, is just as welcome.',
      cols: [
        { h: 'Download', links: ['Download CV ↗'], href: 'assets/cv/Yiquan-Kuai-CV.pdf' },
        { h: 'Status', v: 'Student · class of 2027', sub: 'Open to internships and joint research' },
        { h: 'Location', v: 'Wuhan, China', sub: '30.59°N 114.31°E' }
      ],
      map: { place: 'Wuhan', en: '武汉', coord: '30.59°N / 114.31°E', label: "I'm here" }
    },

    footer: {
      left: '© 2026 Yiquan Kuai',
      built: 'Hand-written HTML / CSS / JS · no framework',
      top: 'Top'
    }
  }
};
