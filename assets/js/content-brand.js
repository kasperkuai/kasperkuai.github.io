/* =========================================================
   KASPER® brand copy layer.
   Augments CONTENT.zh / CONTENT.en with brand-level strings.
   All project data, metrics and awards stay untouched.
   ========================================================= */
(function () {
  'use strict';
  var C = window.CONTENT;
  if (!C) return;

  C.meta.brand = 'KASPER® / DIGITAL STUDIO';
  C.meta.roleEn = 'Creative Technologist / Interdisciplinary Designer';
  C.meta.roleZh = '创意技术人 / 跨学科设计师';
  C.meta.statement = 'DESIGNING BEYOND THE VISIBLE.';
  C.meta.creedZh = '版型是身体的界面，流程是行为的版式。';
  C.meta.creedEn = 'A pattern is the interface of the body; a flow is the layout of behaviour.';

  C.zh.brand = {
    navWork: '作品', navExp: '实验', navAbout: '关于', navContact: '联系',
    heroLine1: 'DESIGNING', heroLine2: 'BEYOND THE', heroLine3: 'VISIBLE.',
    heroRole: '创意技术人 / 跨学科设计师',
    heroDesc: '以设计为起点，以技术为媒介，探索人与数字世界之间的新型体验。',
    heroCreed: C.meta.creedZh,
    explore: '探索作品',
    worksTitle: 'SELECTED WORKS / 2024—2026',
    worksNote: '从版房到屏幕，三个项目保留了取舍、失败和最后留下来的细节。每个封面都写着同一句话：版型是身体的界面，流程是行为的版式。',
    creedShort: '版型是身体的界面，流程是行为的版式。',
    philosophyNo: '03 — PHILOSOPHY',
    philosophyL1: 'DESIGN IS NOT JUST',
    philosophyL2: 'WHAT WE SEE.',
    philosophyL3: 'IT’S WHAT WE',
    philosophyL4: 'EXPERIENCE.',
    philosophyDesc: 'I explore the space between human needs, visual language and emerging technologies.',
    philosophyZh: '我在人的需求、视觉语言和新技术之间工作。设计不止于被看见，它发生在被使用的那一刻。',
    philosophyCreed: C.meta.creedZh,
    processTitle: '工序带 / HOW I WORK',
    processNote: '观察 → 定义 → 制作 → 复盘。每一步都从一句话的真实动作开始。',
    expsTitle: 'EXPERIMENTS / BEYOND THE FRAME',
    expsNote: '四个方向，同一套语法：把看不见的结构变成能被触摸的界面。',
    contactL1: 'HAVE AN IDEA?',
    contactL2: 'LET’S EXPLORE IT.'
  };

  C.en.brand = {
    navWork: 'WORK', navExp: 'EXPERIMENTS', navAbout: 'ABOUT', navContact: 'CONTACT',
    heroLine1: 'DESIGNING', heroLine2: 'BEYOND THE', heroLine3: 'VISIBLE.',
    heroRole: 'Creative Technologist / Interdisciplinary Designer',
    heroDesc: 'An interdisciplinary creative practice exploring the intersection of design, technology and human experience.',
    heroCreed: C.meta.creedEn,
    explore: 'EXPLORE WORK',
    worksTitle: 'SELECTED WORKS / 2024—2026',
    worksNote: 'From the pattern room to the screen, three projects keep their trade-offs, dead ends and the few details that survived. Every cover carries the same line: a pattern is the interface of the body; a flow is the layout of behaviour.',
    creedShort: 'A pattern is the interface of the body; a flow is the layout of behaviour.',
    philosophyNo: '03 — PHILOSOPHY',
    philosophyL1: 'DESIGN IS NOT JUST',
    philosophyL2: 'WHAT WE SEE.',
    philosophyL3: 'IT’S WHAT WE',
    philosophyL4: 'EXPERIENCE.',
    philosophyDesc: 'I explore the space between human needs, visual language and emerging technologies.',
    philosophyZh: '我在人的需求、视觉语言和新技术之间工作。',
    philosophyCreed: C.meta.creedEn,
    processTitle: 'PROCESS BELT / HOW I WORK',
    processNote: 'Observe → Frame → Build → Reflect. Each step begins with one concrete action.',
    expsTitle: 'EXPERIMENTS / BEYOND THE FRAME',
    expsNote: 'Four directions, one grammar: turning invisible structure into an interface you can touch.',
    contactL1: 'HAVE AN IDEA?',
    contactL2: 'LET’S EXPLORE IT.'
  };

  /* Concrete first-person observations — one per project, time/place/action. */
  C.zh.workObs = {
    'culinary-connect': '我在香港的卡座坐了三个早晨，才看懂「走青」不是口味，是一套只有熟客才掌握的语法。',
    'sleep-pillow': '凌晨两点，我把母亲的枕头气囊挪了 10mm，第二天的压痕照片就变了。',
    'virtuwear': '连续四次紫屏之后，管线终于在摄像头前跑到 30fps，我在屏幕前站了很久。'
  };
  C.en.workObs = {
    'culinary-connect': 'I sat in a Hong Kong booth for three mornings before I understood that “zau ceng” is not a taste — it is a grammar only regulars know.',
    'sleep-pillow': 'At 2am I moved the pillow’s air cell by 10mm; the pressure photo the next morning was completely different.',
    'virtuwear': 'After four purple screens in a row, the pipeline finally held 30fps in front of the webcam. I stood there for a while.'
  };

  /* Process belt: hand-drawn-line style steps, rendered as inline SVG (no icon library). */
  C.zh.process = [
    { no: '01', title: '观察', en: 'OBSERVE', desc: '去现场，坐下来，看手怎么动。', note: '在茶餐厅坐了三个早晨。' },
    { no: '02', title: '定义', en: 'FRAME', desc: '把问题缩到一句话，写清不做什么。', note: '「六成投诉发生在点单那一分钟。」' },
    { no: '03', title: '制作', en: 'BUILD', desc: '设计稿和代码同时推进，在真机上调。', note: '气囊挪 10mm，压力分布就变了。' },
    { no: '04', title: '复盘', en: 'REFLECT', desc: '写一页「哪里不成立」，留给下一个项目。', note: '遮挡的边缘仍有瑕疵。' }
  ];
  C.en.process = [
    { no: '01', title: 'Observe', en: 'OBSERVE', desc: 'Go to the place. Sit down. Watch how hands move.', note: 'Three mornings in a cha chaan teng.' },
    { no: '02', title: 'Frame', en: 'FRAME', desc: 'Shrink the problem to one sentence; write what you will not do.', note: '“Six in ten complaints sit inside one minute.”' },
    { no: '03', title: 'Build', en: 'BUILD', desc: 'Design and code move together; tune on the real device.', note: 'Move the air cell 10mm, the pressure map changes.' },
    { no: '04', title: 'Reflect', en: 'REFLECT', desc: 'Write one page on “where this fails” for the next project.', note: 'Occlusion still shows edge artifacts.' }
  ];

  /* Experiments — thumbnails reuse existing own-assets, no fabricated media. */
  var exps = [
    { k: 'GENERATIVE GRAPHICS', img: 'assets/img/note-02.webp', en: 'Pendulum study — motion traced as paper ribbon.', zh: '摆锤研究 · 用纸带记录运动轨迹。' },
    { k: 'AI MOTION', img: 'assets/img/live-virtuwear.webp', en: 'Webcam capture → 33 landmarks → skeletal drive.', zh: '摄像头捕捉 → 33 个关键点 → 骨骼驱动。' },
    { k: 'SPATIAL EXPERIENCE', img: 'assets/img/live-culinary.webp', en: 'An order card designed to be held up across a table.', zh: '一张 Designed to be held up 的点单卡。' },
    { k: 'INTERACTION STUDIES', img: 'assets/img/note-01.webp', en: 'Paper signatures — an index of how sections fold.', zh: '书帖研究 · 一页纸如何折成索引。' }
  ];
  C.en.exps = exps.map(function (x) { return { k: x.k, img: x.img, d: x.en }; });
  C.zh.exps = exps.map(function (x) { return { k: x.k, img: x.img, d: x.zh }; });
})();
