# 离散数学学习空间（discreteMaths）

[正式站点](https://discretemath.milanolibrary.plutokeating.beer/) · [期末冲刺](https://discretemath.milanolibrary.plutokeating.beer/Final/)

以真实纯英文考卷（Midterm Test 01 / Test 02）为第一性原理构建的渐进式离散数学学习站点。每一门课都从零基础读者能懂的具体小问题出发，顺着攻克考卷真题的脉络水到渠成引出概念、交互实验与英文证明落笔示范，由 Cloudflare Workers 以静态资源形式发布。

期末冲刺站 `/Final/` 面向考前还剩 3 小时、能集中精力约 2 小时的学生。25 张练习卡先讲概念和规则，再用小例子演示换条件后如何判断。100 分钟内每卡做一道主练，另外 18 道加练按需选做。最后 20 分钟用纸笔闭卷完成 10 道混合题。其余 60 分钟留给休息与考前准备。

| 顺序 | 练习依据 | 分钟 | 重点 |
|---|---|---:|---|
| 逻辑与证明 | [Test 01](Logic-and-Proof/content/exam.md) Q1、2、4、5、6 | 22 | 翻译、推理、等价与英文证明 |
| 集合、函数与关系 | [Test 02](Relation/content/exam.md) Q1–5 | 28 | 双射、矩阵、性质证明、Hasse 图 |
| 计数 | Tutorial 07 Q1–13 | 25 | 隔板法、递推、分类计数与鸽巢原理 |
| 图论 | Tutorial 08、09 各 Q1–9 | 25 | 读图、构造、回路、平面图与着色 |
| [闭卷自测](Final/cards/k1.md) | 同题型变式 | 20 | 2 分钟读题、13 分钟写、5 分钟核对 |

期中范围用两份试卷确定知识点，其他章节用 Tutorial 确定知识点。再对照各章 Slides-2in1 补齐前置概念、同一知识点下的公式、条件、边界和变式。原卷 Test 01 从 Q2 跳至 Q4。每道练习注明题号。图的类型与握手定理见 [G1](Final/cards/g1.md)，课件与 Tutorial 对 simple 的不同判法见 [G3](Final/cards/g3.md)。点击虚线英文查释义，按 Esc 或点气泡外关闭。新版完成进度单独存放在本机，目录从首张未完成卡继续。

自测隐藏词义提示，展开答案可回看对应卡片。按每题独立达到的最高一步自评，做得出结果的题也计入读懂和起步。目标依次为读懂 10 题、动笔 9 题、得到结果 8 题、有把握全对 7 题。自评在当前标签页内保存，可手动清空。时间是练习预算，十题自评仅用于找薄弱点，无法预测真实试卷得分。

## 目录结构

```
.
├── index.html                 # 学习空间首页入口（Vite 多页面入口之一）
├── src/
│   ├── main.jsx               # 首页挂载
│   ├── Home.jsx               # 首页：课程追问卡片列表（Logic → Relation → Counting → Graph）
│   ├── styles.css             # Causally design system 令牌（仅浅色）+ 阅读器与交互教具样式
│   ├── fonts/                 # 随站打包的字体：Atkinson Hyperlegible Next、Host Grotesk、Geist、Noto Sans SC 分片（均为 OFL）
│   └── components/
│       ├── CourseReader.jsx   # 渐进式连续阅读器（左侧分幕问题目录、内嵌实验、真题落笔框、分级练习与三个工具抽屉）
│       ├── courseStorage.js   # 本机分课程隔离存储（已读进度、各节思考笔记与 Markdown 导出）
│       ├── GlossaryView.jsx   # 术语检索视图（支持一键跳回正文首次讲解处）
│       ├── Markdown.jsx       # react-markdown + GFM + KaTeX + 原生 HTML + Mermaid
│       ├── Mermaid.jsx        # Mermaid 图表渲染
│       ├── GraphFigure.jsx    # ```graph 代码块渲染：图论的图、关系有向图、Hasse 图、函数箭头图（SVG）
│       ├── graphSpec.js       # graph 描述语言的解析与布局（顶点坐标、五种边、自环、着色）
│       ├── anim/              # ```anim 代码块：Remotion Player 在页面里实时播放的 SVG 动画（不导出视频，按需加载）
│       │   ├── AnimFigure.jsx #   代码块占位与懒加载（scenes/ 由 import.meta.glob 自动注册）
│       │   ├── AnimPlayer.jsx #   视频式控件：播放/暂停、重播、拖动进度，字幕随时间轴切换；滚进视口自动播放
│       │   ├── kit.jsx        #   帧驱动图元与时间工具（glide、blend、Roll、Arrow、Node…），文件头写着连贯动作约定
│       │   └── scenes/*.jsx   #   每段动画一个文件，导出 { width, height, captions, Scene }
│       ├── Term.jsx           # 英文术语轻虚线点击释义气泡
│       └── markdownPreprocess.js # 术语自动识别与高亮预处理
├── Logic-and-Proof/           # 课程 01：逻辑与证明（以 Test 01 · 60 分为主线，4 幕 7 问，已开放）
│   ├── index.html             # 部署路径 /Logic-and-Proof/
│   ├── chapters/*.md          # 开篇引子与 s01–s07 问题式渐进正文
│   ├── content/exam.md        # Test 01 英文原题与中文逐句对照
│   ├── content/glossary.js    # 中英术语表（带正文讲解章节定位）
│   ├── src/                   # courseData.js、logicEngine.js、labs.jsx（3 座交互教具）、App.jsx、main.jsx
│   ├── Midterm-Review-Guide.md # 由 sync:guides 生成的纯 Markdown 渐进式离线同步讲义
│   ├── Midterm-Test-01.md     # 期中试卷 Test 01 原始转录（含手写附注）
│   └── Slides-2in1/、Tutorials/ # 课程 PDF（已 gitignore）
├── Relation/                  # 课程 02：集合、函数与二元关系（以 Test 02 · 76 分为主线，4 幕 12 问，已开放）
│   ├── index.html             # 部署路径 /Relation/
│   ├── chapters/*.md          # 开篇引子与 s01–s12 问题式渐进正文
│   ├── content/exam.md        # Test 02 英文原题与中文逐句对照
│   ├── content/glossary.js    # 中英术语表（101 条，带正文讲解章节定位）
│   ├── src/                   # courseData.js、engine.js、sandboxes.jsx（3 座交互教具）、App.jsx、main.jsx
│   ├── Midterm-Review-Guide.md # 由 sync:guides 生成的纯 Markdown 渐进式离线同步讲义
│   ├── Midterm-Test-02.md     # 期中试卷 Test 02 原始转录（76 分，含手写附注）
│   └── Slides-2in1/、Tutorials/ # 课程 PDF（已 gitignore）
├── Final/                     # 期末冲刺站（部署路径 /Final/，四组练习与闭卷自测）
│   ├── index.html
│   ├── cards/*.md             # 练习与自测正文，文件名即卡片 id，显示顺序由 manifest 决定
│   └── src/                   # manifest.js（学习顺序、题源、分钟数）、App.jsx（复习路线、卡片阅读器、十题自评）、main.jsx
├── Counting/ Graph/           # 计数与图论的课件、Tutorial PDF（已 gitignore；内容讲解在 Final/ 的 C、G 两组卡片）
├── Course-Info/               # 课程介绍 PDF（Course-Introduction.pdf，已 gitignore）
├── scripts/sync-guides.mjs    # 从课程源码同步生成两份离线 Midterm-Review-Guide.md
├── tests/*.test.mjs           # Node 原生测试（数学引擎、去术语堆砌检查、存储隔离、SSR 公式/粗体渲染校验、期末卡片结构、graph 图示解析与 anim 动画引用）
├── vite.config.js             # 多页面入口注册
├── wrangler.jsonc             # Cloudflare Workers 静态资源配置（托管 dist/）
└── package.json
```

## 本地开发与验证

```bash
npm ci
npm run dev          # 本地开发：/ 、 /Logic-and-Proof/ 、 /Relation/ 与 /Final/
npm run sync:guides  # 同步生成两门课的离线纯 Markdown 讲义
npm test             # 运行全部单元测试、教学叙事与 KaTeX/SSR 渲染检查
npm run build        # 构建静态产物至 dist/
npm run preview      # 本地预览生产构建产物
```

## 部署（Cloudflare Workers）

本仓库日常变更已获长期发布授权。验证通过后将本次修改全部提交到 `main`，确认 `git status --porcelain` 无输出，直接执行 `git push origin main`。Cloudflare Workers Builds 自动执行 `npm run build` 与 `npx wrangler deploy` 发布 `dist/`。发布后核对远端提交、构建状态、线上页面与本地工作区。

## 新增或修改一门课程

1. 在章节目录创建 `chapters/opening.md`、`chapters/s01.md`… 及 `src/courseData.js`（遵循「具体情境切入 → 对话式追问 → 水到渠成首次定名 → 内嵌预测实验 → 考场英文落笔框 → 折叠分级练习/选读」结构），并在 `App.jsx` 挂载 `<CourseReader />`。
2. 在 `vite.config.js` 注册入口，在 `src/Home.jsx` 标记 `ready: true`。
3. 运行 `npm run sync:guides && npm test && npm run build` 确保离线讲义、公式块独立成行及 SSR 渲染零错误。

## 新增或修改一张期末考点卡

1. 在 `Final/src/manifest.js` 登记 `id`、`minutes`、标题与英文关键词。保持练习合计 100 分钟、自测 20 分钟。独立考点须有试卷或 Tutorial 依据。用课件补全同一考点的其他情况，不能只讲原题用到的一条。
2. 在 `Final/cards/<id>.md` 用 `> **一句话**：` 写解题直觉，在 `## 先懂概念` 中给出直觉、符号、规则和例子。用 `**换个问法**` 演示条件变化后的判断与理由，再在 `## 动笔练习` 下给 1–3 题。阅读器将首题标为主练，后续题标为加练。用 `### 例 1 · Test 01 Q1a 改编` 等标题标记来源。保留英文题干，依次写 `**题意**`、`**思路**`、折叠英文答案，最后用 `**自查**` 提醒易错点。自测按 `### 01` 至 `### 10` 分题，中文提示与回看链接都放入折叠答案。
3. 需要画图时写 ```` ```graph ```` 代码块：`nodes: a(0,0) b(80,0)[显示文字]#1`、`edges: a-b a>b a=b a..b a@ a-b:标签`、`text: x,y 文字`、`caption: 图注`。
4. 需要动画时写 ```` ```anim ```` 代码块：第一行是 `src/components/anim/scenes/` 下的文件名（不带 `.jsx`），其余行是图注。场景按 `kit.jsx` 文件头的约定写成连贯动作：状态变化靠移动、变形和渐变完成，不做幻灯片式的翻页。
   表格内的演示沿用同一播放器。见 [关系矩阵与复合](Final/cards/r3.md)，末列用 `<span data-anim="r3-matrix" data-variant="union">并</span>` 指定场景和运算，点击后在该行下方展开。[三种闭包](Final/cards/r5.md) 的演示同步显示新线路和矩阵中新增的 1。
   R1–R6 在概念、算法和标准答案旁用 `<div data-demo="r5-methods" data-variant="warshall">逐轮选中转点</div>` 按需展开演示。省略 `data-variant` 使用默认场景。矩阵演示共用 `src/components/anim/relationMatrix.jsx`，每轮保留输入和输出，拖动时按当前帧还原。
   [G2 的典型图示](Final/cards/g2.md) 在表格单元格中使用带顶点和边的内联 SVG，配合 `graph-sample` 样式在窄屏显示为左图右文。例 2 的 `g2-qn` 动画从线段逐维构造到四维立方体，最后用 8 条橙色边连接两份三维立方体。
5. 期末词表在 `Final/src/terms.js`，同义写法用 `|` 分隔。`Final/src/glossary.js` 合并两门课程的词表，按卡片选择同名词释义，优先匹配完整短语。公式与绘图指令保留原样。
6. 运行 `npm test && npm run build`。
