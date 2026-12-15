// R8 例 1（期中 Test 02 Q5）：在 ({1,5,10,13,65,650}, |) 的 Hasse 图上用光点找上界、lub、下界、glb。
// 两个光点从子集的两个元素出发沿线往上（往下）蔓延，走过的点分别染蓝、染黄，两色叠成紫色的就是公共的界；
// 再在紫色点里挑最低（最高）的那个。可达集合、交集与 lub、glb 全部由代码算出。
import React from 'react';
import { Arrow, C, Node, Stage, Txt, along, blend, pop, prog, timeline, useTime } from '../kit.jsx';

const S = [1, 5, 10, 13, 65, 650];
const divides = (a, b) => b % a === 0;
const isCover = (a, b) => a !== b && divides(a, b) && !S.some((z) => z !== a && z !== b && divides(a, z) && divides(z, b));
const COVERS = S.flatMap((a) => S.filter((b) => isCover(a, b)).map((b) => [a, b]));

// 从 s 出发沿覆盖关系蔓延：返回每个点的到达深度与走过的边
function flood(s, dir) {
  const depth = new Map([[s, 0]]);
  const edges = [];
  let frontier = [s];
  for (let d = 0; frontier.length; d += 1) {
    const next = [];
    frontier.forEach((u) =>
      S.filter((v) => (dir === 'up' ? isCover(u, v) : isCover(v, u))).forEach((v) => {
        edges.push({ from: u, to: v, d });
        if (!depth.has(v)) {
          depth.set(v, d + 1);
          next.push(v);
        }
      })
    );
    frontier = next;
  }
  return { depth, edges };
}

const QUERIES = [
  { set: [13, 65], dir: 'up' },
  { set: [10, 65], dir: 'down' },
].map((q) => {
  const floods = q.set.map((s) => flood(s, q.dir));
  const common = S.filter((v) => floods.every((f) => f.depth.has(v)));
  // lub：上界里能整除其余所有上界的那个；glb：下界里被其余所有下界整除的那个
  const best = common.find((x) => common.every((y) => (q.dir === 'up' ? divides(x, y) : divides(y, x))));
  return { ...q, floods, common, best };
});
const [UQ, LQ] = QUERIES;
const list = (xs, dir) => [...xs].sort((a, b) => (dir === 'up' ? a - b : b - a)).join('、');

const CAPTIONS = [
  { dur: 2.8, text: '例 1 的 Hasse 图：{1, 5, 10, 13, 65, 650} 上的整除关系。' },
  { dur: 5.2, text: `求 {${UQ.set.join(', ')}} 的上界：从 ${UQ.set[0]} 和 ${UQ.set[1]} 各放光点往上爬。${UQ.set[0]} 走过的点染蓝，${UQ.set[1]} 走过的点染黄，出发点自己也算。` },
  { dur: 4.8, text: `两种颜色叠成紫色的点就是上界：${list(UQ.common, 'up')}。上界里最低的 ${UQ.best} 是 lub。` },
  { dur: 5.4, text: `求 {${LQ.set.join(', ')}} 的下界：这次光点往下爬。${LQ.set[0]} 走过的点染蓝，${LQ.set[1]} 走过的点染黄。` },
  { dur: 4.8, text: `公共的下界是 ${list(LQ.common, 'down')}，其中最高的 ${LQ.best} 就是 glb。` },
];
const T = timeline(CAPTIONS).steps;

const GRID = { 650: [100, 0], 10: [40, 70], 65: [160, 70], 5: [100, 140], 13: [220, 140], 1: [160, 210] };
const P = Object.fromEntries(S.map((v) => [v, [100 + GRID[v][0] * 1.3, 46 + GRID[v][1] * 1.3]]));
const NR = 26;
const LEG = 0.8;
const INK = [C.inkBlue, C.inkYellow];
const QSTART = [T[1].start + 0.4, T[3].start + 0.4];
const QEND = [T[3].start + 0.1, 9999];
// 第 k 个出发点比第 0 个晚 0.5 秒
const startOf = (qi, k) => QSTART[qi] + k * 0.5;

function Scene() {
  const t = useTime();
  // 每个点被第 k 个光点染色的程度（离开本题时褪回）
  const tint = (qi, k, v) => {
    const d = QUERIES[qi].floods[k].depth.get(v);
    if (d === undefined) return 0;
    return prog(t, startOf(qi, k) + d * LEG - 0.1, 0.4) * (1 - prog(t, QEND[qi], 0.7));
  };
  const fillOf = (v) => {
    let fill = C.surface;
    [0, 1].forEach((qi) => {
      const a = tint(qi, 0, v);
      const b = tint(qi, 1, v);
      fill = blend(fill, C.blue, a * (1 - b));
      fill = blend(fill, C.yellow, b * (1 - a));
      fill = blend(fill, C.purple, a * b);
    });
    return fill;
  };
  const pick = [prog(t, T[2].start + 1.4, 0.6), prog(t, T[4].start + 1.2, 0.6)];
  const result = [prog(t, T[2].start + 0.3, 0.6), prog(t, T[4].start + 0.3, 0.6)];

  return (
    <Stage width={620} height={350}>
      {COVERS.map(([a, b], n) => (
        <Arrow key={`${a}-${b}`} x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} r1={NR} r2={NR} head={false} p={prog(t, 0.3 + n * 0.12, 0.6)} width={2.2} />
      ))}

      {/* 出发点的外圈 */}
      {QUERIES.map((q, qi) =>
        q.set.map((s, k) => {
          const on = prog(t, startOf(qi, k) - 0.4, 0.4) * (1 - prog(t, QEND[qi], 0.7));
          return <circle key={`s${qi}${s}`} cx={P[s][0]} cy={P[s][1]} r={NR + 5} style={{ fill: 'none', stroke: INK[k], strokeWidth: 2.4, opacity: on }} />;
        })
      )}
      {/* lub / glb 的强调圈 */}
      {QUERIES.map((q, qi) => (
        <circle key={`b${qi}`} cx={P[q.best][0]} cy={P[q.best][1]} r={NR + 10 + 6 * (1 - pick[qi])} style={{ fill: 'none', stroke: C.alert, strokeWidth: 2.6, opacity: pick[qi] * (1 - prog(t, QEND[qi], 0.7)) }} />
      ))}

      {S.map((v, n) => (
        <Node key={v} x={P[v][0]} y={P[v][1]} r={NR} label={v} size={22} fill={fillOf(v)} scale={pop(t, 0.1 + n * 0.06)} />
      ))}

      {/* 蔓延的光点 */}
      {QUERIES.map((q, qi) =>
        q.floods.map((f, k) =>
          f.edges.map(({ from, to, d }) => {
            const s = startOf(qi, k) + d * LEG;
            const p = (t - s) / LEG;
            if (p <= 0 || p >= 1) return null;
            const [x, y] = along(...P[from], ...P[to], p);
            return <circle key={`${qi}${k}${from}${to}`} cx={x} cy={y} r={7} style={{ fill: INK[k] }} />;
          })
        )
      )}

      {QUERIES.map((q, qi) => {
        const y0 = qi === 0 ? 96 : 236;
        return (
          <g key={`r${qi}`}>
            <Txt x={446} y={y0 + (1 - result[qi]) * 8} anchor="start" size={22} opacity={result[qi]}>
              {`${q.dir === 'up' ? '上界' : '下界'}：${list(q.common, q.dir)}`}
            </Txt>
            <Txt x={446} y={y0 + 40 + (1 - pick[qi]) * 8} anchor="start" size={22} color={C.alert} weight={500} opacity={pick[qi]}>
              {`${q.dir === 'up' ? 'lub' : 'glb'} = ${q.best}`}
            </Txt>
          </g>
        );
      })}
    </Stage>
  );
}

export default { width: 620, height: 350, captions: CAPTIONS, Scene };
