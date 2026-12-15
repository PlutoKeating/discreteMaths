// G5 课件图 G₁：逐个顶点数度数（边一条条亮起、数字滚动）→ 一个点匀速走完 Euler circuit →
// 画笔沿「进 a、出 a」的两条边涂色，说明为什么度数必须是偶数。
import React from 'react';
import { Arrow, C, Node, Roll, Stage, Txt, along, blend, glide, lin, pop, prog, timeline, useTime } from '../kit.jsx';

const P = { c: [100, 70], b: [330, 70], a: [215, 180], d: [100, 290], f: [330, 290] };
const EDGES = [['c', 'b'], ['c', 'a'], ['b', 'a'], ['a', 'd'], ['a', 'f'], ['d', 'f']];
const WALK = ['a', 'c', 'b', 'a', 'd', 'f', 'a'];
const ORDER = ['c', 'b', 'a', 'd', 'f']; // 数度数的顺序
const NR = 25;
const BADGE = { c: [-48, -30], b: [48, -30], a: [-58, 0], d: [-48, -30], f: [48, -30] };
const incident = (v) => EDGES.filter((e) => e.includes(v));
const COUNT_EACH = 0.32; // 每数一条边
const legs = WALK.slice(1).map((to, n) => [WALK[n], to]);
const LEG = 0.8;

const countAt = {};
{
  let s = 0.6;
  ORDER.forEach((v) => {
    countAt[v] = s;
    s += incident(v).length * COUNT_EACH + 0.25;
  });
}
const COUNT_END = countAt.f + incident('f').length * COUNT_EACH + 0.25;
const CAPTIONS = [
  { dur: COUNT_END + 1.6, text: '先数度数：顶点连着几条边，度数就是几。a 是 4，b、c、d、f 都是 2，没有奇度顶点，所以有 Euler circuit。' },
  { dur: 0.6 + legs.length * LEG + 1.2, text: '从 a 出发：a → c → b → a → d → f → a。6 条边各走一次，回到起点。' },
  { dur: 4.6, text: '为什么必须是偶数：每路过一次 a，一条边进来、一条边出去，成对用掉。' },
  { dur: 4.8, text: '起点也一样：出发用掉一条，最后回来再用一条，又凑成一对。a 用掉两对，度数 4。只有起点 ≠ 终点时，这两个顶点才是奇数。' },
];
const T = timeline(CAPTIONS).steps;
const WALK_AT = T[1].start + 0.4;

const legIndex = (u, v) => legs.findIndex(([x, y]) => (x === u && y === v) || (x === v && y === u));
// 涂色的两对：先 b→a、a→d（蓝），再 a→c 与 f→a（黄）
const PAINT = [
  { leg: 2, at: T[2].start + 0.5, color: C.inkBlue },
  { leg: 3, at: T[2].start + 1.2, color: C.inkBlue },
  { leg: 0, at: T[3].start + 0.5, color: C.inkYellow },
  { leg: 5, at: T[3].start + 1.2, color: C.inkYellow },
];
const PAINT_DUR = 0.7;

function Scene() {
  const t = useTime();

  const counted = (v) => incident(v).filter((_, n) => t >= countAt[v] + n * COUNT_EACH).length;
  // 正在被数的那条边闪一下
  const flash = (edge) => {
    let s = 0;
    ORDER.forEach((v) => {
      const n = incident(v).indexOf(edge);
      if (n >= 0) s = Math.max(s, prog(t, countAt[v] + n * COUNT_EACH, 0.12) * (1 - prog(t, countAt[v] + n * COUNT_EACH + 0.18, 0.3)));
    });
    return s;
  };

  // 一笔画：整条路匀速
  const walkP = lin(t, WALK_AT, legs.length * LEG);
  const legNow = Math.min(legs.length - 1, Math.floor(walkP * legs.length));
  const [u, v] = legs[legNow];
  const [dx, dy] = along(...P[u], ...P[v], walkP * legs.length - legNow);
  const dotOn = prog(t, WALK_AT - 0.3, 0.3) * (1 - prog(t, WALK_AT + legs.length * LEG, 0.3));

  // 画笔沿要涂的边走一遍
  const painting = PAINT.find((q) => t >= q.at && t < q.at + PAINT_DUR);
  const pen = painting ? along(...P[legs[painting.leg][0]], ...P[legs[painting.leg][1]], glide(t, painting.at, PAINT_DUR)) : null;
  const aFocus = prog(t, T[2].start + 0.2, 0.5);

  return (
    <Stage width={560} height={360}>
      {EDGES.map((e) => {
        const [x, y] = e;
        const n = legIndex(x, y);
        const [from, to] = legs[n];
        const done = lin(t, WALK_AT + n * LEG, LEG);
        const paint = PAINT.find((q) => q.leg === n);
        const fl = flash(e);
        return (
          <g key={x + y}>
            <Arrow x1={P[x][0]} y1={P[x][1]} x2={P[y][0]} y2={P[y][1]} r1={NR} r2={NR} head={false} color={blend(C.line, C.alert, fl)} width={2 + fl * 3} />
            <Arrow x1={P[from][0]} y1={P[from][1]} x2={P[to][0]} y2={P[to][1]} r1={NR} r2={NR} p={done} color={C.text} width={2.4} />
            {paint && <Arrow x1={P[from][0]} y1={P[from][1]} x2={P[to][0]} y2={P[to][1]} r1={NR} r2={NR} p={glide(t, paint.at, PAINT_DUR)} color={paint.color} width={5.5} />}
            <Txt
              x={(P[from][0] + P[to][0]) / 2 + (P[to][1] - P[from][1]) * 0.12}
              y={(P[from][1] + P[to][1]) / 2 - (P[to][0] - P[from][0]) * 0.12}
              size={22}
              color={C.alert}
              weight={500}
              opacity={done >= 1 ? pop(t, WALK_AT + (n + 1) * LEG - 0.05) : 0}
            >
              {n + 1}
            </Txt>
          </g>
        );
      })}

      {Object.entries(P).map(([name, [x, y]]) => {
        const c = counted(name);
        const badge = prog(t, countAt[name] - 0.1, 0.3);
        const step = c > 0 ? prog(t, countAt[name] + (c - 1) * COUNT_EACH, 0.22) : 0;
        const fill = name === 'a' ? blend(C.surface, C.neutral, aFocus) : C.surface;
        return (
          <g key={name}>
            <Node x={x} y={y} r={NR} label={name} size={24} fill={fill} />
            <g style={{ opacity: badge, translate: `${x + BADGE[name][0]}px ${y + BADGE[name][1]}px`, scale: String(0.7 + 0.3 * badge) }}>
              <rect x={-18} y={-15} width={36} height={30} rx={15} style={{ fill: C.blue }} />
              <Roll x={0} y={1} from={String(Math.max(0, c - 1))} to={String(c)} p={step} size={20} weight={500} />
            </g>
          </g>
        );
      })}

      <circle cx={dx} cy={dy} r={9} style={{ fill: C.alert, opacity: dotOn }} />
      {pen && <circle cx={pen[0]} cy={pen[1]} r={8} style={{ fill: painting.color }} />}

      {[
        ['进 b→a', C.inkBlue, 190, PAINT[0].at],
        ['出 a→d', C.inkBlue, 220, PAINT[1].at],
        ['出发 a→c', C.inkYellow, 260, PAINT[2].at],
        ['回来 f→a', C.inkYellow, 290, PAINT[3].at],
      ].map(([label, color, y, at]) => {
        const p = prog(t, at + 0.3, 0.5);
        return (
          <Txt key={label} x={424 + (1 - p) * 14} y={y} size={22} color={color} anchor="start" opacity={p}>
            {label}
          </Txt>
        );
      })}
    </Stage>
  );
}

export default { width: 560, height: 360, captions: CAPTIONS, Scene };
