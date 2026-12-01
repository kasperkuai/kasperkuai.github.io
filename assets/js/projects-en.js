/* =========================================================
   项目英文文案层
   与 projects.js 的 sections 按索引一一对应。
   缺失字段自动回落到中文原稿，所以这里只写需要英文的部分。
   ========================================================= */
window.PROJECTS_EN = {

/* ============================ 01 ============================ */
'culinary-connect': {
  kicker: 'Culinary Connect — ordering in a Hong Kong cha chaan teng',
  cat: 'Interaction Design · Service Design',
  intro: 'Helping visitors who don\'t speak Cantonese order the right cup of iced lemon tea — "no ice, less sweet".',
  statementEn: 'A cha chaan teng is not difficult because the food is unfamiliar. It is difficult because the ordering moment compresses three things into one second: an internal shorthand, a Cantonese accent, and the tempo of a full house. This project turns that second into something a first-time visitor can survive — and a regular never notices.',
  statementZh: '茶餐厅的难，不在菜，而在点单那一秒：内部缩写、粤语口音、满座的节奏同时压过来。这个项目要做的，是让第一次来的人过得了这一秒，让熟客完全感觉不到它的存在。',
  facts: [
    ['Role', 'Sole designer — research, interaction, UI, prototype'],
    ['Type', 'Self-initiated'],
    ['Duration', '12 weeks'],
    ['Output', '11 hi-fi screens · 5 service modules']
  ],
  sections: [
    { /* quote */
      text: 'I sat in a booth with a menu full of "walk green", "flying sand, no milk", "winter T". The waiter spoke a language I could not parse. That was the moment I understood: this is not a language problem, it is a rules problem.',
      by: 'Starting point — Hong Kong, 2025'
    },
    { /* text 01 */
      title: 'The problem: blocked by three things at once',
      body: [
        'The efficiency of a cha chaan teng comes from an internal shorthand. Locals say it in a second; visitors have to translate, decode the rules, and decide whether to hurry — all inside that same second.',
        'Splitting the complaint data by type, service attitude and quality take 35%, language barriers 25%. Together they are sixty percent. They are not two problems: when language fails, service is perceived as rude.'
      ],
      specs: [['Methods', 'Desk research · observation · 6 interviews'],
              ['Source', 'Hong Kong Consumer Council complaint data'],
              ['Insight', 'Language barriers are misread as bad service']]
    },
    { /* donut */
      title: 'Where the complaints cluster',
      note: 'Complaint types against cha chaan tengs',
      segments: [
        { label: 'Service attitude & quality' }, { label: 'Language barrier' },
        { label: 'Price & portion' }, { label: 'Ordering & serving time' },
        { label: 'Payment methods' }, { label: 'Service performance' }
      ],
      insights: [
        { k: '35%', t: 'Service attitude', d: 'When language fails, service reads as rudeness — two complaint types, one cause.' },
        { k: '25%', t: 'Language barrier', d: 'The blocker is rarely spoken Cantonese; it is the internal shorthand printed on the menu.' },
        { k: '60%', t: 'Combined', d: 'Six in ten complaints sit inside one minute of ordering, not in the food. That is where the design belongs.' }
      ]
    },
    { /* bars */
      title: 'Where visitors get stuck',
      note: 'Complaint distribution: regulars vs. visitors',
      legend: ['Reading the menu', 'Deciding what to order', 'Length of the meal'],
      rows: [{ label: 'Regulars' }, { label: 'Visitors' }]
    },
    { /* text 02 */
      title: 'Research: two people at the same table',
      body: [
        'I interviewed six people and converged on two opposing portraits. A 22-year-old exchange student, afraid of ordering wrong, afraid of being rushed, unable to read the menu. A 65-year-old regular, five visits a week, who wants to point once and be understood.',
        'One interface has to serve both. The answer was not two versions, but making explanation appear on demand: regulars see familiar names; visitors tap once to unfold pinyin, Cantonese pronunciation, and one plain-language sentence.'
      ],
      specs: [['Persona A', '22 · exchange student · first time in Hong Kong'],
              ['Persona B', '65 · local regular · 5 visits a week'],
              ['Principle', 'Explanation on demand, never interrupting regulars']]
    },
    { /* screens */
      title: 'The interface: from doorway to last sip',
      note: 'Home, role select, translation, community — 11 hi-fi screens',
      items: [
        { cap: 'Home · breakfast / mains / drinks' },
        { cap: 'Hand-drawn welcome · four ways in' },
        { cap: 'Role select · chef / customer / waiter' },
        { cap: 'Role brief · your goal this round' },
        { cap: 'Menu translation · shorthand into plain English' },
        { cap: 'Cantonese word card · one word a day' },
        { cap: 'Shop detail · transport, queue, taxi' },
        { cap: 'Dish detail · ingredients & allergens' }
      ]
    },
    { /* mock */
      cap: 'In use · raising the ordering card so the waiter can read it — the exit of the whole flow',
      note: 'In use — at the table'
    },
    { /* text 03 */
      title: 'Translation is not a dictionary — it is a rulebook',
      body: [
        'Translated word by word, "walk green, flying sand no milk, less sweet" becomes a meaningless string. What actually needs to travel is: no scallion, no oil in the soup, evaporated milk without sugar, less sugar.',
        'So I built a rule table, not a lexicon. The system recognises four classes of modifiers and assembles them in three segments — main, topping, drink — into one English sentence. Confirmed, it becomes a card you hold up.',
        'This is the one place the design is deliberately inelegant: a screen of text, no icons, no gradients. Because in the restaurant it has to survive being lifted and shown to a stranger.'
      ],
      specs: [['Layers', 'Main / topping / drink, three segments'],
              ['Coverage', '32 common abbreviations'],
              ['Deliverable', 'An ordering card you can hold up']]
    },
    { /* steps */
      title: 'Five service modules',
      note: 'Not five pages — five behaviours that need designing',
      items: [
        { label: 'Map & navigation', desc: 'Find a shop by what you crave, not by distance. Queue time and signature dishes on the pin.' },
        { label: 'Order translation', desc: 'Cantonese shorthand → plain English → a card you can show.' },
        { label: 'Queue game', desc: 'Turn the wait into one round of cooking, and teach three dish names on the way.' },
        { label: 'Community', desc: 'One feed for both sides: locals write how to order, visitors write what went wrong.' },
        { label: 'Reviews', desc: 'Rated not on "tasty" but on "will the waiter rush you".' }
      ]
    },
    { /* palette */
      title: 'Visual: ice blue and hand-drawn line',
      note: 'Ice blue holds the information density down; line illustrations keep the old feeling of the room',
      colors: [{ name: 'Ice blue · primary' }, { name: 'Mint · state' },
               { name: 'Coral · accent' }, { name: 'Grey · secondary text' }, { name: 'White · ground' }]
    },
    { /* text 04 */
      title: 'Reflection: the game was the first thing skipped',
      body: [
        'Of the five modules, the queue game was my favourite idea and the most skipped in testing. People waiting do not want to learn to cook; they want to know how long is left.',
        'If I did it again, I would demote the game to a queue timer with three dish-name easter eggs, and spend the saved effort on phrase coverage — that is where users actually get stuck.'
      ],
      specs: [['Keep', 'Order translation, shop detail'],
              ['Demote', 'Queue game → queue timer'],
              ['Next', 'Expand 32 phrases to 120']]
    }
  ]
},

/* ============================ 02 ============================ */
'sleep-pillow': {
  kicker: 'A pillow that repairs skin while you sleep',
  cat: 'Product Design · Service System',
  intro: 'My mother has had insomnia for ten years, and has slept on her side for ten years. I wanted a pillow that could do something for her while she sleeps.',
  statementEn: 'Every sleep product solves "falling asleep". None of them solve "what your face looks like afterwards". For seven hours a night, the cheek is pressed flat against a surface, and the repair window is broken by every turn. This project puts support and care into the same object — because they share one variable: sleeping posture.',
  statementZh: '所有睡眠产品都在解决「睡得着」，没有人解决「睡完之后脸是什么样」。一夜七小时，脸颊被压平，修复窗口被每一次翻身打断。这个项目把支撑与护理放进同一件东西里 —— 因为它们共享同一个变量：睡姿。',
  facts: [
    ['Role', 'Product definition · structure · app design'],
    ['Type', 'Self-initiated'],
    ['Duration', '16 weeks'],
    ['Output', '1:1 structural model · 7 app screens']
  ],
  sections: [
    { /* quote */
      text: 'My mother has chronic insomnia and sleeps on her side. The first thing she does in the morning is look in the mirror, to see how much the crease has faded. Nothing on the market manages both at once.',
      by: 'Starting point — Wuhan, 2026'
    },
    { /* text 01 */
      title: 'The problem: posture and skin were split into two markets',
      body: [
        'Sleep products handle pressure and support. Beauty devices handle collagen and moisture. Both categories are mature, and the space between them is empty: the seven hours when a face is pressed against something.',
        'Mechanical compression from side-sleeping deepens nasolabial folds and facial asymmetry, while light sleep and frequent turning interrupt the skin\'s repair window. Two problems, one shared variable — posture.'
      ],
      specs: [['Research', '2 in-depth interviews · 42 questionnaires'],
              ['Core variable', 'Posture → compression / repair window'],
              ['Angle', 'One pillow for both support and care']]
    },
    { /* nums */
      title: 'How common sleep problems are',
      note: 'Main sleep complaints reported by adults surveyed',
      items: [
        { l: 'Difficulty falling asleep', note: 'The largest affected group' },
        { l: 'Light sleep, easily woken' }, { l: 'Snoring' },
        { l: 'Hard to fall back asleep' }, { l: 'No significant problem', note: 'Outside the target group' }
      ],
      insights: [
        { k: '32%', t: 'Falling asleep', d: 'The largest group. They do not need more sleep content — they need seven undisturbed hours after lying down.' },
        { k: '26%', t: 'Light sleep', d: 'Frequent turning breaks the skin repair window, compounding the compression from side-sleeping.' },
        { k: '93%', t: 'Affected', d: 'Once the 7% with no complaint are excluded, almost everyone is a candidate for this pillow.' }
      ]
    },
    { /* donut */
      title: 'What material people pay for',
      note: 'Pillow material preference',
      segments: [{ label: 'Memory foam' }, { label: 'Down' }, { label: 'Cotton' },
                 { label: 'Polyester' }, { label: 'Latex' }]
    },
    { /* text 02 */
      title: 'Trade-off: not a softer pillow',
      body: [
        'The first version added a gel layer — cooler, softer. It did not solve compression: pressure comes from the height difference between shoulder and pillow in side-sleeping, not from firmness.',
        'The real answer was a neck bolster plus a face recess: an adjustable air chamber on the neck side to make up the height, and a hollow where the cheek falls in instead of being flattened. That structure determined every form decision after it.'
      ],
      specs: [['Dropped', 'Gel cooling layer'],
              ['Key structure', 'Neck air chamber + face recess'],
              ['Materials', 'Thermosensitive foam · nano mist · PE hollow tube']]
    },
    { /* steps */
      title: 'Structure: thirteen parts inside one pillow',
      note: 'Working backwards from the exploded view, every part must answer "what does it do for the user"',
      items: [
        { label: 'Neck air chamber', desc: 'Makes up shoulder height in side-sleeping, releases in back-sleeping. The core of the whole pillow.' },
        { label: 'Face recess', desc: 'Keeps cheekbones and nasolabial area suspended; the crease is visibly shallower next morning.' },
        { label: 'Nano mist disc', desc: 'Low-speed mist at night, used with serum, without wetting the pillow surface.' },
        { label: 'Heat & sensing', desc: 'Constant 32°C, with heart rate and movement to judge sleep depth.' },
        { label: 'Battery & board', desc: 'Removable for washing; five nights per charge.' }
      ]
    },
    { /* screens */
      title: 'The app: one night, told as one sentence',
      note: '7 hi-fi screens · dark and light themes',
      items: [
        { cap: 'Onboarding · monitoring starts as you fall asleep' },
        { cap: 'Skin recovery · one number for one night' },
        { cap: 'Sleep stages · deep / light / REM' },
        { cap: 'Device control · massage, mist, aroma' },
        { cap: 'Dark theme · low brightness at night' },
        { cap: 'Dark theme · gentle controls before sleep' },
        { cap: 'Dark theme · sleep stages' }
      ]
    },
    { /* mock */
      cap: 'In use · side-sleeping, the cheek falls into the recess; the crease is shallower in the morning',
      note: 'In use — bedside at night'
    },
    { /* columns */
      title: 'Competition: three routes, all incomplete',
      note: 'Placed on two axes: intelligence and skincare benefit',
      left: { h: 'Smart, but no skincare', items: ['Eight Sleep Pod 5 — temperature and sleep analysis, no skin', 'MOONA Smart Pillow — thermal sleep aid, no care'] },
      right: { h: 'Skincare claims, little intelligence', items: ['Beauty Sleep Pillow — copper fabric, no sensing', 'Functional pillows — cervical support, no data'] },
      note2: 'The empty quadrant is where this project sits: intelligence and skincare at the same time.'
    },
    { /* palette */
      title: 'Visual: lavender and deep night',
      note: 'A night interface must be low-stimulus: deep ground, accent used for exactly one number',
      colors: [{ name: 'Primary purple · accent' }, { name: 'Night blue · ground' },
               { name: 'Secondary purple' }, { name: 'Lavender grey' }, { name: 'Coral · alert' }]
    },
    { /* text 03 */
      title: 'Reflection: structure is ten times harder than interface',
      body: [
        'The app stabilised by the fourth version. The pillow went through nine. Every 10mm the air chamber moved changed the pressure distribution completely — and that was only visible on a 1:1 model.',
        'I did not do production validation, nor long-term wear testing. So this project can claim "the structure holds, the experience holds". It cannot claim "it works". That is on the first page of the handover document.'
      ],
      specs: [['Done', '1:1 model · pressure distribution validation'],
              ['Not done', 'Production tooling · long-term efficacy'],
              ['Honest limit', 'No medical or cosmetic claims']]
    }
  ]
},

/* ============================ 03 ============================ */
'virtuwear': {
  kicker: 'Real-time virtual fitting, from webcam to garment',
  cat: 'Real-time 3D · Interaction',
  intro: 'Turning the person in front of the webcam into a digital body wearing real cloth, moving with you.',
  statementEn: 'Online clothing does not lack images. It lacks the one thing images cannot give: this garment, on this body. 65% of returns come down to not daring to buy a size. VIRTUWEAR is an attempt to make the fitting room something you can enter from a browser — and to make it fast enough that the body does not feel like it is waiting.',
  statementZh: '线上买衣服缺的不是图片，是「穿在我身上」这件事本身。65% 的退货，原因只是不敢确定尺码。VIRTUWEAR 想让试衣间变成能从浏览器走进去的地方 —— 而且要快到身体不觉得自己在等。',
  facts: [
    ['Role', 'Tech selection · pipeline · interaction design'],
    ['Type', 'Self-initiated'],
    ['Duration', '14 weeks'],
    ['Output', 'Runnable prototype · 3 garments · 30fps']
  ],
  sections: [
    { /* quote */
      text: 'Sixty-five percent of online returns have one reason: uncertain sizing. Not "it looked bad" — "I didn\'t dare".',
      by: 'Starting point — 2026'
    },
    { /* text 01 */
      title: 'The problem: standard sizes cannot standardise people',
      body: [
        'Describing a continuous human body with S/M/L was never going to work. The user sees a flat garment and a model with a similar height and weight, then has to complete a fitting in their imagination.',
        'Virtual fitting has been discussed for years. The hard part was never rendering — it was real time: cloth that keeps up with the body, occlusion that is computed correctly, latency low enough not to make you dizzy.'
      ],
      specs: [['Stack', 'Python · MediaPipe · UE5 · UDP'],
              ['Targets', '30fps · end-to-end latency < 120ms'],
              ['Research', '3 industry reports + 2 practitioner interviews']]
    },
    { /* nums */
      title: 'Three numbers made this worth building',
      note: '',
      items: [
        { l: 'Returns caused by uncertain sizing', note: 'Top reason for online clothing returns' },
        { l: 'Returns reducible by virtual fitting', note: 'Brand estimate' },
        { l: 'Potential monthly users in two years', note: 'Real-time fitting market size' }
      ],
      insights: [
        { k: '65%', t: 'Sizing returns', d: 'Not "it looked bad" — "I did not dare". What is missing is not imagery but this garment on this body.' },
        { k: '40%', t: 'Reducible', d: 'A brand estimate. Even half of it would cover the compute cost of real-time fitting.' },
        { k: '120ms', t: 'Latency ceiling', d: 'Past this point the body feels the picture waiting for it. This number matters more than render fidelity.' }
      ]
    },
    { /* text 02 */
      title: 'Failure: four consecutive all-purple screens',
      body: [
        'The first pipeline chained Node.js, Python and UE5. It ran, at 400ms latency: you moved, the digital body moved half a second later. It looked like network lag, but three processes were waiting on each other.',
        'The second version dropped Node; Python sent UDP straight to UE5. The screen turned solid purple — the visual mapping was wrong, bone coordinates were being fed into a material as colour values. It took two days to find, because it threw no error.',
        'The third version was stable: Python sends only 33 keypoints, UE5 does all fitting and rendering, and a fixed JSON shape sits between them.'
      ],
      specs: [['Failure 1', 'Node relay, 400ms latency'],
              ['Failure 2', 'Coordinates into material, purple screen'],
              ['Final', 'Python → UDP → UE5, single hop']]
    },
    { /* steps */
      title: 'Pipeline: seven stages, one data stream',
      note: 'Every stage is independently replaceable — that is why it reaches 30fps',
      items: [
        { label: 'Video input', desc: 'An ordinary webcam, 1280×720. No depth camera required.' },
        { label: 'Pose estimation', desc: 'MediaPipe extracts 33 body keypoints, including hands and face.' },
        { label: 'UDP transport', desc: 'JSON packets, one hop straight into UE5, no middleware.' },
        { label: 'Skeleton driving', desc: 'Keypoints mapped to the UE5 skeleton, with smoothing and gap interpolation.' },
        { label: 'Cloth fitting', desc: 'Garments exported from CLO3D deform with the skeleton; wrinkles solved in real time.' },
        { label: 'Occlusion mask', desc: 'A depth pass decides whether a hand is in front or behind, fixing clipping.' },
        { label: 'Render output', desc: 'Third-person camera, composited live into a virtual showroom.' }
      ]
    },
    { /* avatars */
      title: 'Garments and bodies',
      note: 'One pipeline, three garments, different body adaptations',
      items: [
        { cap: 'Leather jacket · structured shoulder line that holds' },
        { cap: 'Blue dress · drape and swing' },
        { cap: 'Utility jacket · layered construction' }
      ]
    },
    { /* mock */
      cap: 'In use · live capture in front of the webcam; the same body, digital, on screen',
      note: 'In use — live capture'
    },
    { /* text 03 */
      title: 'Interaction: dressed in three steps',
      body: [
        'Once the technology held, the question became how a person uses it. I compressed the flow to three steps: pick a garment, adjust detail (colour, fabric, cut), then open the camera and step in.',
        'The third step is the key one: no marker on the floor, no required gesture. Raise a hand and the body raises a hand. Turn and it turns. The system follows the person, not the other way round.'
      ],
      specs: [['Steps', 'Pick → adjust → live fitting'],
              ['Camera', 'Third person, free orbit'],
              ['Tolerance', 'Hold the last pose when keypoints are lost']]
    },
    { /* palette */
      title: 'Visual: magenta on deep purple',
      note: 'The interface steps back so attention stays on the digital body',
      colors: [{ name: 'Magenta · accent' }, { name: 'Deep purple · ground' },
               { name: 'Mid purple' }, { name: 'Haze purple · secondary' }, { name: 'Bone white · text' }]
    },
    { /* text 04 */
      title: 'Reflection: this is not a design project',
      body: [
        'When it was done I realised design was less than thirty percent of it. Seventy percent was engineering — chasing latency, fixing clipping, handling dropped frames. But that seventy percent is what decides whether the thirty percent holds.',
        'If I continued, I would move cloth solving to the GPU and give up "perfect occlusion" for a soft shadow. Nobody notices a missing pixel; everybody notices a stutter.'
      ],
      specs: [['Next', 'Cloth solving on GPU'],
              ['Trade-off', 'Drop exact occlusion for frame rate'],
              ['Open sourced', 'Python keypoint service']]
    }
  ]
}

};
