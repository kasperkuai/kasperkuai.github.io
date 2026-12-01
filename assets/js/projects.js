/* =========================================================
   项目数据 — 三个作品
   每个项目的 sections 由 case.js 按 type 渲染
   ========================================================= */
window.PROJECTS = [

/* ============================ 01 ============================ */
{
  slug: 'culinary-connect',
  index: '01',
  name: '茶餐厅点单',
  en: 'Culinary Connect',
  kicker: 'Culinary Connect in Hong Kong Cha Chaan Teng',
  cat: '交互设计 / 服务设计',
  enCat: 'UX · Service Design',
  year: '2025',
  theme: 'culinary',
  cover: 'assets/img/scene-culinary.webp',
  coverAlt: '清晨的茶餐厅卡座，桌上放着奶茶与菠萝油',
  coverOverlay: ['assets/img/screens/hk-home.webp', 'assets/img/screens/hk-translate.webp'],
  intro: '让不会讲粤语的游客，也能在茶餐厅点对一杯「走冰、少甜」的冻柠茶。',
  thesis: '茶餐厅的问题不在菜不好吃，而在「点单」这一分钟里，规则、口音和节奏同时压过来。',
  facts: [
    ['角色', '独立完成 — 研究、交互、UI、原型'],
    ['类型', '个人项目'],
    ['周期', '12 周'],
    ['产出', '11 屏高保真 · 5 个服务模块']
  ],

  sections: [

    { type: 'quote',
      text: '我坐在卡座里，菜单上有「走青」「飞沙走奶」「冬T」，侍应讲的是我听不懂的话。那一刻我意识到，这不是语言问题，是规则问题。',
      by: '项目起点 · 香港，2025' },

    { type: 'text', no: '01', title: '问题：被三件事同时挡住',
      body: [
        '茶餐厅的效率来自一套内部缩写：走青是不要葱，飞沙走奶是加淡奶不加糖，冬T是冻柠茶。本地人一秒就能说完，游客要在这一秒里同时完成翻译、理解规则、以及决定要不要催。',
        '我把投诉数据按类型拆开，发现服务态度与质量占 35%，语言障碍占 25% —— 两个加起来正好是六成。它们不是两件事：语言不通时，服务会被感知为「态度差」。'
      ],
      specs: [['研究方法', '案头研究 · 现场观察 · 6 位受访者'],
              ['数据来源', '香港消费者委员会投诉统计'],
              ['关键洞察', '语言障碍会被误读为服务态度']] },

    { type: 'donut', title: '投诉都集中在哪', note: '针对茶餐厅的投诉类型占比',
      segments: [
        { label: '服务态度与质量', v: 35, color: '#1c1c1e' },
        { label: '语言障碍', v: 25, color: '#d2451c' },
        { label: '价格与分量', v: 10, color: '#a0c4f2' },
        { label: '点单与上菜时间', v: 10, color: '#a0f2b4' },
        { label: '支付方式', v: 10, color: '#f0a531' },
        { label: '服务表现', v: 10, color: '#b9b3a8' }
      ],
      insights: [
        { k: '35%', t: '服务态度', d: '语言不通时，服务会被感知为「态度差」——两类投诉其实是同一件事。' },
        { k: '25%', t: '语言障碍', d: '卡住的往往不是听不懂粤语，而是看不懂菜单上的内部缩写。' },
        { k: '60%', t: '两项合计', d: '六成投诉集中在「点单这一分钟」，不在菜品本身。这决定了设计该落在哪。' }
      ] },

    { type: 'bars', title: '游客卡在哪一步', note: '本地常客与游客的投诉分布对比',
      legend: ['读取菜单', '点单决策', '用餐时长'],
      rows: [
        { label: '本地常客', vals: [15, 10, 5] },
        { label: '游客', vals: [15, 60, 45], hi: 1 }
      ] },

    { type: 'text', no: '02', title: '研究：两个人在同一张桌子上',
      body: [
        '我访谈了六个人，最后收敛成两个对立的画像。22 岁的大陆交换生，怕点错、怕被催、菜单看不懂；65 岁的本地常客，一周来五次，要的是「不用讲、看一眼就懂」。',
        '同一个界面要同时服务这两种人。我的解法不是做两套，而是让「解释」这件事按需出现：本地人看到的是熟悉的名字，游客点一下才展开拼音、粤语读音和一句白话解释。'
      ],
      specs: [['画像 A', '22 岁 · 交换生 · 首次来港'],
              ['画像 B', '65 岁 · 本地常客 · 每周 5 次'],
              ['设计原则', '解释按需出现，不打断熟客']] },

    { type: 'screens', title: '界面：从进门到点完',
      note: '首页、角色选择、翻译、社区 —— 共 11 屏高保真',
      layout: 'scroll',
      items: [
        { src: 'assets/img/screens/hk-home.webp', cap: '首页 · 按早餐 / 主食 / 饮品分区' },
        { src: 'assets/img/screens/hk-welcome.webp', cap: '手绘欢迎页 · 餐厅的四条入口' },
        { src: 'assets/img/screens/hk-character.webp', cap: '角色选择 · 厨师 / 顾客 / 侍应' },
        { src: 'assets/img/screens/hk-role.webp', cap: '角色说明 · 这一局你的目标' },
        { src: 'assets/img/screens/hk-translate.webp', cap: '菜单翻译 · 把缩写译成一句白话' },
        { src: 'assets/img/screens/hk-word.webp', cap: '粤语词卡 · 每天一个词' },
        { src: 'assets/img/screens/hk-cafe.webp', cap: '店铺详情 · 交通、排队、打车' },
        { src: 'assets/img/screens/hk-food.webp', cap: '菜品详情 · 用料与过敏原' }
      ] },

    { type: 'mock', src: 'assets/img/live-culinary.webp',
      cap: '实机场景 · 把点单卡举起来给侍应看，这一秒是整条流程的出口',
      note: 'In use — at the table',
      phones: ['assets/img/screens/hk-home.webp', 'assets/img/screens/hk-food.webp'] },

    { type: 'text', no: '03', title: '翻译不是查字典，是翻译规则',
      body: [
        '「走青、走勿、飞沙走奶、少甜」如果逐字翻译，得到的是一串没有意义的英文。真正要传达的是：不要葱、不要汤里的油、加淡奶不加糖、糖少放。',
        '所以我做的是一个规则表，而不是词库。系统识别出这四类修饰语后，按「主食 — 配料 — 饮品」三段拼装成英文短句，用户确认后直接生成点单卡，递给侍应看就行。',
        '这也是整个项目里唯一需要「不优雅」的地方：一屏文字，没有图标，没有渐变。因为它在餐厅里要经得起举起来给人看。'
      ],
      specs: [['转译层级', '主食 / 配料 / 饮品 三段拼装'],
              ['覆盖短语', '32 条常用缩写'],
              ['交付形态', '可举给侍应看的点单卡']] },

    { type: 'steps', title: '五个服务模块',
      note: '不是五个页面，是五段需要被设计的行为',
      items: [
        { no: '01', label: '地图导航', desc: '按「想吃什么」而不是「离我多近」找店，标出排队时长与招牌菜。' },
        { no: '02', label: '点单转译', desc: '粤语缩写 → 英文短句 → 可出示的点单卡。' },
        { no: '03', label: '等位小游戏', desc: '把等位时间变成一局做菜小游戏，顺带教会用户三个菜名。' },
        { no: '04', label: '社区', desc: '游客与本地人共用一套帖子，本地人写「怎么点」，游客写「踩了什么坑」。' },
        { no: '05', label: '点评', desc: '点评维度不是「好吃」，而是「侍应会不会催你」。' }
      ] },

    { type: 'palette', title: '视觉：冰蓝与手绘',
      note: '界面用冰蓝压住信息密度，插画用手绘线稿保留茶餐厅的旧感',
      colors: [
        { hex: '#AAC9FD', name: '冰蓝 · 主色' },
        { hex: '#A0F2B4', name: '薄荷 · 状态' },
        { hex: '#F0A531', name: '珊瑚橙 · 强调' },
        { hex: '#8A8A8E', name: '灰 · 次级文字' },
        { hex: '#FFFFFF', name: '白 · 底' }
      ] },

    { type: 'text', no: '04', title: '复盘：小游戏是第一个被跳过的功能',
      body: [
        '在五个模块里，等位小游戏是我最满意的创意，也是实测里被跳过最多的一个。等位的人不想学做菜，只想知道还要等多久。',
        '如果重做，我会把游戏降级成一个「等位进度 + 三个菜名彩蛋」，把省下的开发量放到翻译规则表的覆盖面上 —— 那里才是真正卡住用户的地方。'
      ],
      specs: [['保留', '点单转译、店铺详情'],
              ['降级', '等位小游戏 → 等位进度'],
              ['下一步', '把 32 条短语扩到 120 条']] }
  ]
},

/* ============================ 02 ============================ */
{
  slug: 'sleep-pillow',
  index: '02',
  name: '智能睡眠美容枕',
  en: 'Smart Sleep Beauty Pillow',
  kicker: 'A pillow that repairs skin while you sleep',
  cat: '产品设计 / 服务系统',
  enCat: 'Product · Service System',
  year: '2026',
  theme: 'pillow',
  cover: 'assets/img/scene-pillow.webp',
  coverAlt: '夜间卧室床头，薰衣草色灯带照着曲面枕头',
  coverOverlay: ['assets/img/screens/sl-recovery.webp', 'assets/img/screens/sl-device.webp'],
  intro: '母亲失眠了十年，也侧睡了十年。我想要一张能在她睡着时替她做点什么的枕头。',
  thesis: '睡眠产品都在解决「睡得着」，没有人解决「睡完之后脸是什么样」。',
  facts: [
    ['角色', '产品定义 · 结构 · App 设计'],
    ['类型', '个人项目'],
    ['周期', '16 周'],
    ['产出', '1:1 结构模型 · 7 屏 App']
  ],

  sections: [

    { type: 'quote',
      text: '我妈长期失眠，也长期侧睡。她早上起来第一件事是照镜子，看脸上那道压痕退了多少。市面上没有一件产品，是同时管这两件事的。',
      by: '项目起点 · 武汉，2026' },

    { type: 'text', no: '01', title: '问题：睡姿与皮肤，被拆成了两个市场',
      body: [
        '助眠产品管压力与支撑，美容仪管胶原与水分，两条赛道各自成熟，中间那块空白没人管：人在睡着之后的 7 小时里，脸一直被压着。',
        '侧睡造成的机械性压迫会加重法令纹与面部不对称，而浅睡、频繁翻身又会打断皮肤修复的窗口期。两个问题共享同一个变量 —— 睡姿。'
      ],
      specs: [['研究对象', '2 位深度访谈 · 42 份问卷'],
              ['核心变量', '睡姿 → 压迫 / 修复窗口'],
              ['切入角度', '一张枕头同时管支撑与护理']] },

    { type: 'nums', title: '成人睡眠问题有多普遍', note: '受访成人中报告的主要睡眠困扰',
      items: [
        { v: '32%', l: '入睡困难', note: '受影响最大的一群' },
        { v: '26%', l: '浅睡易醒', note: '' },
        { v: '21%', l: '打鼾', note: '' },
        { v: '14%', l: '夜醒后难再入睡', note: '' },
        { v: '7%', l: '无明显问题', note: '目标用户之外' }
      ],
      insights: [
        { k: '32%', t: '入睡困难', d: '最大的一群人。他们不缺助眠内容，缺的是躺下之后不被打扰的七小时。' },
        { k: '26%', t: '浅睡易醒', d: '频繁翻身打断皮肤修复窗口，与侧睡压迫叠加在同一张脸上。' },
        { k: '93%', t: '有困扰', d: '把「无明显问题」的 7% 排除后，几乎所有人都是这张枕头的潜在对象。' }
      ] },

    { type: 'donut', title: '人们愿意为什么材质买单', note: '枕头材质偏好',
      segments: [
        { label: '记忆棉', v: 42, color: '#6946c8' },
        { label: '羽绒', v: 25, color: '#9b7fe0' },
        { label: '棉', v: 15, color: '#c4b3ef' },
        { label: '聚酯纤维', v: 11, color: '#f47a5a' },
        { label: '乳胶', v: 7, color: '#dad5e5' }
      ] },

    { type: 'text', no: '02', title: '取舍：不做「更软的枕头」',
      body: [
        '第一版方案是加一层凝胶垫，做「更凉、更软」。但它解决不了压迫 —— 压力来自侧睡时肩膀与枕头之间的高度差，跟软硬无关。',
        '真正的解法是「颈托 + 面部悬空」：在颈侧做一个可调气囊把高度补上，让脸颊落进一个凹槽里，而不是被压平。这个结构决定了后面所有的形态。'
      ],
      specs: [['放弃', '凝胶降温层'],
              ['关键结构', '颈侧气囊 + 面部悬空凹槽'],
              ['材料', '热敏复合棉 · 纳米雾化 · PE 中空管']] },

    { type: 'steps', title: '结构：十三件东西塞进一只枕头',
      note: '从爆炸图倒推，每一件都必须回答「它替用户做了什么」',
      items: [
        { no: '01', label: '颈侧气囊', desc: '侧睡时补足肩高差，仰睡时泄压。整张枕头的核心。' },
        { no: '02', label: '面部凹槽', desc: '让颧骨与法令纹区域悬空，压痕第二天早上明显更浅。' },
        { no: '03', label: '纳米雾化盘', desc: '夜间低速喷雾，配合精华使用，不弄湿枕面。' },
        { no: '04', label: '加热与传感', desc: '32°C 恒温，配合心率与体动判断深浅睡。' },
        { no: '05', label: '锂电池与主板', desc: '可拆洗设计，整机续航 5 晚。' }
      ] },

    { type: 'screens', title: 'App：把一夜的数据讲成一句话',
      note: '7 屏高保真 · 深色与浅色两套主题',
      layout: 'grid',
      items: [
        { src: 'assets/img/screens/sl-intro.webp', cap: '引导页 · 入睡即开始监测' },
        { src: 'assets/img/screens/sl-recovery.webp', cap: '皮肤修复度 · 一个数字说清一夜' },
        { src: 'assets/img/screens/sl-analytics.webp', cap: '睡眠分期 · 深睡 / 浅睡 / REM' },
        { src: 'assets/img/screens/sl-device.webp', cap: '设备控制 · 按摩、喷雾、香薰' },
        { src: 'assets/img/screens/sl-recovery-dark.webp', cap: '深色主题 · 夜间低亮度' },
        { src: 'assets/img/screens/sl-device-dark.webp', cap: '深色主题 · 睡前操作不刺眼' },
        { src: 'assets/img/screens/sl-analytics-dark.webp', cap: '深色主题 · 睡眠分期' }
      ] },

    { type: 'mock', src: 'assets/img/live-pillow.webp',
      cap: '实机场景 · 侧睡时脸颊落进凹槽，第二天早上的压痕会浅一些',
      note: 'In use — bedside at night',
      phones: ['assets/img/screens/sl-recovery.webp', 'assets/img/screens/sl-device.webp'] },

    { type: 'columns', title: '竞品：三条路线，都不完整',
      note: '按「智能能力」与「护肤收益」两个维度摆放',
      left: { h: '智能能力强、护肤收益低', items: ['Eight Sleep Pod 5 — 温控与睡眠分析，不管皮肤', 'MOONA Smart Pillow — 温控助眠，无护理'] },
      right: { h: '护肤有说法、智能能力弱', items: ['Beauty Sleep Pillow — 铜离子面料，无传感', '传统功能枕 — 颈椎支撑，无数据'] },
      note2: '空出来的那一格，就是这个项目的位置：智能能力与护肤收益同时成立。' },

    { type: 'palette', title: '视觉：薰衣草与深夜',
      note: '夜间界面必须低刺激：底色压深，强调色只用于「一个数字」',
      colors: [
        { hex: '#6946C8', name: '主紫 · 强调' },
        { hex: '#2B2B51', name: '夜蓝 · 底' },
        { hex: '#5A4273', name: '次级紫' },
        { hex: '#DAD5E5', name: '薰衣草灰' },
        { hex: '#F47A5A', name: '珊瑚 · 警示' }
      ] },

    { type: 'text', no: '03', title: '复盘：结构比界面难十倍',
      body: [
        'App 画到第四版就稳定了，枕头改了九版。气囊的位置每移动 10mm，面部压力分布就完全不一样，而这些只有在 1:1 模型上才看得出来。',
        '我没有做量产验证，也没有做长时间佩戴测试。所以这个项目能说的是「结构成立、体验成立」，不能说的是「有效」。这一点我写在交付文档的第一页。'
      ],
      specs: [['已完成', '1:1 结构模型 · 压力分布验证'],
              ['未完成', '量产工艺 · 长期功效测试'],
              ['诚实边界', '不宣称医疗或美容功效']] }
  ]
},

/* ============================ 03 ============================ */
{
  slug: 'virtuwear',
  index: '03',
  name: '虚拟试衣',
  en: 'VIRTUWEAR',
  kicker: 'Real-time virtual fitting, from webcam to garment',
  cat: '实时 3D / 交互系统',
  enCat: 'Real-time 3D · Interaction',
  year: '2026',
  theme: 'virtuwear',
  cover: 'assets/img/scene-virtuwear.webp',
  coverAlt: '暖灰墙前并排悬挂的三件服装，硬光投出长影',
  coverOverlay: [],
  intro: '把摄像头前的你，变成一个穿着真实布料、会跟着你动的数字人。',
  thesis: '线上买衣服缺的不是图片，是「穿在我身上」这件事本身。',
  facts: [
    ['角色', '技术选型 · 管线搭建 · 交互设计'],
    ['类型', '个人项目'],
    ['周期', '14 周'],
    ['产出', '可运行原型 · 3 套服装 · 30fps']
  ],

  sections: [

    { type: 'quote',
      text: '65% 的线上退货，原因只有一个：尺码不确定。不是不好看，是不敢买。',
      by: '项目起点 · 2026' },

    { type: 'text', no: '01', title: '问题：标准化尺码，标准化不了人',
      body: [
        '服装电商用 S/M/L 描述一个连续的人体，这件事从一开始就不成立。用户看到的是一件平铺的衣服和一位身高体重接近的模特，然后要靠想象力完成一次拟合。',
        '虚拟试衣被提了很多年，难点从来不是渲染，而是「实时」：布料要跟得上身体，遮挡要算得对，延迟要低到不晕。'
      ],
      specs: [['技术栈', 'Python · MediaPipe · UE5 · UDP'],
              ['关键指标', '30fps · 端到端延迟 < 120ms'],
              ['研究', '3 份行业报告 + 2 位从业者访谈']] },

    { type: 'nums', title: '三个数字决定了这个项目值得做', note: '',
      items: [
        { v: '65%', l: '退货源于尺码不确定', note: '线上服装退货首要原因' },
        { v: '40%', l: '退货可被虚拟试衣降低', note: '品牌方预估' },
        { v: '5.2M', l: '两年内潜在月活', note: '实时试衣市场规模' }
      ],
      insights: [
        { k: '65%', t: '退货源于尺码', d: '不是不好看，是不敢买。用户缺的不是图片，是「穿在我身上」这件事。' },
        { k: '40%', t: '可被降低', d: '品牌方预估的降幅。哪怕只兑现一半，也足够支撑一次实时试衣的算力成本。' },
        { k: '120ms', t: '延迟上限', d: '超过这个数，身体就会觉得画面在等人。这个数字比渲染精度更重要。' }
      ] },

    { type: 'text', no: '02', title: '失败：连续四次全紫屏',
      body: [
        '第一版管线是 Node.js 串 Python 串 UE5，跑通了但延迟 400ms，人动一下，数字人半秒后才动。看起来像网络卡，其实是三个进程在互相等。',
        '第二版砍掉 Node，Python 直接发 UDP 给 UE5。画面变成一整片紫色 —— 视觉映射写错了，骨骼坐标被当成颜色值送进了材质。这个 bug 花了两天才定位，因为它不报错。',
        '第三版才稳定：Python 只负责 33 个关键点的坐标，UE5 负责所有拟合与渲染，中间用固定的 JSON 结构传输。'
      ],
      specs: [['失败 1', 'Node 中转，延迟 400ms'],
              ['失败 2', '坐标进材质，全紫屏'],
              ['最终', 'Python → UDP → UE5，单跳']] },

    { type: 'steps', title: '管线：七个环节，一条数据流',
      note: '每一步都可单独替换，这是它能跑到 30fps 的原因',
      items: [
        { no: '01', label: '视频输入', desc: '普通网络摄像头，1280×720，不需要深度相机。' },
        { no: '02', label: '姿态识别', desc: 'MediaPipe 提取 33 个身体关键点，含手部与面部。' },
        { no: '03', label: 'UDP 传输', desc: 'JSON 打包，单跳直发 UE5，不经过任何中间层。' },
        { no: '04', label: '骨骼驱动', desc: '关键点映射到 UE5 骨骼，做平滑与缺失点插值。' },
        { no: '05', label: '布料拟合', desc: 'CLO3D 导出的服装按骨骼形变，实时解算褶皱。' },
        { no: '06', label: '遮挡遮罩', desc: '深度图判断手在前还是在后，解决穿模。' },
        { no: '07', label: '渲染输出', desc: '第三人称机位，实时合成到虚拟展厅。' }
      ] },

    { type: 'avatars', title: '服装与体型', note: '同一套管线，三种服装与不同体型的适配结果',
      items: [
        { src: 'assets/img/vw-leather.webp', cap: '皮夹克 · 硬挺廓形，肩线不塌' },
        { src: 'assets/img/vw-dress.webp', cap: '蓝长裙 · 垂坠与摆幅' },
        { src: 'assets/img/vw-utility.webp', cap: '机能外套 · 多层叠穿' }
      ] },

    { type: 'mock', src: 'assets/img/live-virtuwear.webp',
      cap: '实机场景 · 摄像头前的实时捕捉，屏幕上是同一具身体的数字版',
      note: 'In use — live capture',
      phones: [] },

    { type: 'text', no: '03', title: '交互：三步之内必须穿上',
      body: [
        '技术成立之后，剩下的问题是「用户要怎么用」。我把流程压到三步：选衣服、调细节（颜色、面料、版型）、开摄像头进入实时试穿。',
        '第三步是关键：不要求用户站到指定位置，也不要求特定手势。抬手就抬手，转身就转身 —— 系统跟着人，而不是人跟着系统。'
      ],
      specs: [['步骤', '选款 → 调细节 → 实时试穿'],
              ['机位', '第三人称，可自由绕行'],
              ['容错', '关键点丢失时保持上一帧姿态']] },

    { type: 'palette', title: '视觉：深紫底上的品红',
      note: '界面尽量退后，把注意力留给数字人',
      colors: [
        { hex: '#E5257B', name: '品红 · 强调' },
        { hex: '#2A0F3C', name: '深紫 · 底' },
        { hex: '#5B2E8C', name: '中紫' },
        { hex: '#8B7BB8', name: '雾紫 · 次级' },
        { hex: '#F2ECE1', name: '米白 · 文字' }
      ] },

    { type: 'text', no: '04', title: '复盘：这不是一个设计项目',
      body: [
        '做完之后我发现，这个项目里设计占的比重不到三成，七成是工程 —— 调延迟、修穿模、处理丢帧。但正是那七成决定了三成能不能成立。',
        '如果继续做，我会把布料解算搬到 GPU，并且放弃「完美遮挡」，用一层柔和阴影替代深度遮罩。用户不会注意到少算了一个像素，但会注意到卡。'
      ],
      specs: [['下一步', '布料解算上 GPU'],
              ['取舍', '放弃精确遮挡，换帧率'],
              ['已开源部分', 'Python 端关键点服务']] }
  ]
}

];
