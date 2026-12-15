# 离散数学学习空间（discreteMaths）

以真实纯英文考卷（Midterm Test 01 / Test 02）为第一性原理构建的渐进式离散数学学习站点。每一门课都从零基础读者能懂的具体小问题出发，顺着攻克考卷真题的脉络水到渠成引出概念、交互实验与英文证明落笔示范，由 Cloudflare Workers 以静态资源形式发布。

期末冲刺站 `/Final/` 是面向应试的另一条线：按 Logic、Set / Function / Relation、Counting、Graph 四个模块整理 29 张考点卡，每张卡固定五段（这是什么、怎么考、解法模板、例题与英文标准答案、扣分点）。

期末总览、目录、正文、图注和折叠答案中的虚线英文可点击查中文释义，按 Esc 或点气泡外关闭。例题先保留英文原题，再给中文题意和从定义或约束出发的思路，最后展开核对标准答案。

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
├── Final/                     # 期末冲刺站（部署路径 /Final/，覆盖四个模块全部考点）
│   ├── index.html
│   ├── cards/*.md             # 考点卡正文，文件名即卡片 id（l1–l5、r1–r8、c1–c6、g1–g8、k1–k2）
│   └── src/                   # manifest.js（模块、卡片、考频等级）、App.jsx（全课地图 + 卡片阅读器，本机记录已掌握进度）、main.jsx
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
npm install
npm run dev          # 本地开发：/ 、 /Logic-and-Proof/ 、 /Relation/ 与 /Final/
npm run sync:guides  # 同步生成两门课的离线纯 Markdown 讲义
npm test             # 运行全部单元测试、教学叙事与 KaTeX/SSR 渲染检查
npm run build        # 构建静态产物至 dist/
npm run preview      # 本地预览生产构建产物
```

## 部署（Cloudflare Workers）

仓库已连接 Cloudflare Workers Builds，推送到 `main` 即自动执行 `npm run build` 与 `npx wrangler deploy` 发布 `dist/`。

## 新增或修改一门课程

1. 在章节目录创建 `chapters/opening.md`、`chapters/s01.md`… 及 `src/courseData.js`（遵循「具体情境切入 → 对话式追问 → 水到渠成首次定名 → 内嵌预测实验 → 考场英文落笔框 → 折叠分级练习/选读」结构），并在 `App.jsx` 挂载 `<CourseReader />`。
2. 在 `vite.config.js` 注册入口，在 `src/Home.jsx` 标记 `ready: true`。
3. 运行 `npm run sync:guides && npm test && npm run build` 确保离线讲义、公式块独立成行及 SSR 渲染零错误。

## 新增或修改一张期末考点卡

1. 在 `Final/src/manifest.js` 对应模块的 `cards` 里登记 `id`、考频等级 `level`（3 必考、2 常考、1 了解）、标题与副标题。
2. 新建 `Final/cards/<id>.md`：以 `> **一句话**：…` 开头，随后依次是 `## 1. 这是什么`、`## 2. 怎么考`、`## 3. 解法模板`、`## 4. 例题`、`## 5. 扣分点` 五个固定小节；每道例题在 `### 例 N · 来源` 下放原题，再分别用 `**题意** …` 和 `**思路** …` 写两个短段，最后放折叠的 `<details><summary>标准答案</summary>`（`<summary>` 后、`</details>` 前各空一行）。速查组（k 开头）不受五段结构约束。
3. 需要画图时写 ```` ```graph ```` 代码块：`nodes: a(0,0) b(80,0)[显示文字]#1`、`edges: a-b a>b a=b a..b a@ a-b:标签`、`text: x,y 文字`、`caption: 图注`。
4. 需要动画时写 ```` ```anim ```` 代码块：第一行是 `src/components/anim/scenes/` 下的文件名（不带 `.jsx`），其余行是图注。场景按 `kit.jsx` 文件头的约定写成连贯动作：状态变化靠移动、变形和渐变完成，不做幻灯片式的翻页。
5. 期末词表在 `Final/src/terms.js`，同义写法用 `|` 分隔。`Final/src/glossary.js` 合并两门课程的词表，按卡片选择同名词释义，优先匹配完整短语。公式与绘图指令保留原样。
6. 运行 `npm test && npm run build`。
