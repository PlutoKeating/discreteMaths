// G5 例 7：恰好 2 个奇度顶点。逐个数度数 → 从偶度顶点 a 出发，走回 a 就卡住、b–f 剩着 →
// 改从奇度顶点 b 出发，一笔走到另一个奇度顶点 f → 涂出起点、终点各多出来的那一条边。
import React from 'react';
import { Arrow, C, Node, Roll, Stage, Txt, along, blend, glide, lin, pop, prog, timeline, useTime } from '../kit.jsx';

const P = { a: [60, 80], b: [236, 80], f: [148, 236], c: [390, 157], d: [566, 80], e: [566, 236] };
const EDGES = [['a', 'b'], ['a', 'f'], ['b', 'c'], ['b', 'f'], ['c', 'd'], ['c', 'f'], ['c', 'e'], ['d', 'e']];
const ORDER = ['a', 'b', 'f', 'c', 'd', 'e'];
const NR = 25;
const BADGE = { a: [0, -46], b: [0, -46], f: [0, 46], c: [0, -46], d: [0, -46], e: [0, 46] };
const same = (e, u, v) => (e[0] === u && e[1] === v) || (e[0] === v && e[1] === u);
const incident = (v) => EDGES.filter((e) => e.includes(v));
const DEG = Object.fromEntries(ORDER.map((v) => [v, incident(v).length]));
const ODD = ORDER.filter((v) => DEG[v] % 2);

const TRY = ['a', 'b', 'c', 'd', 'e', 'c', 'f', 'a']; // 从偶度顶点出发
const PATH = ['b', 'a', 'f', 'b', 'c', 'd', 'e', 'c', 'f']; // 课件答案
const legsOf = (w) => w.slice(1).map((v, n) => [w[n], v]);
const TRY_LEGS = legsOf(TRY);
const PATH_LEGS = legsOf(PATH);
const LEFT = EDGES.filter((e) => !TRY_LEGS.some(([u, v]) => same(e, u, v)));
const LEG = 0.7;

const COUNT_EACH = 0.22;
const countAt = {};
{
  let s = 0.5;
  ORDER.forEach((v) => {
    countAt[v] = s;
    s += DEG[v] * COUNT_EACH + 0.2;
  });
}
const COUNT_END = countAt.e + DEG.e * COUNT_EACH + 0.2;
const CAPTIONS = [
  { dur: COUNT_END + 1.8, text: `先数度数：${ODD.join('、')} 是 ${DEG[ODD[0]]}，其余都是偶数。恰好 2 个奇度顶点，所以没有 Euler circuit。` },
  { dur: 0.5 + TRY_LEGS.length * LEG + 2.8, text: `从偶度顶点 a 出发试试：走 ${TRY_LEGS.length} 条边就回到 a，a 的边全用完了，${LEFT.map((e) => e.join('–')).join('、')} 还没走，卡住。` },
  { dur: 1.0 + PATH_LEGS.length * LEG + 1.6, text: `改从奇度顶点 b 出发：${PATH.join(', ')}。${EDGES.length} 条边全部走完，停在另一个奇度顶点 f。` },
  { dur: 5.6, text: '中间每路过一次，一进一出成对用掉两条边。起点多出一条出去的，终点多出一条进来的，所以奇度顶点只能当起点和终点。' },
];
const T = timeline(CAPTIONS).steps;
const TRY_AT = T[1].start + 0.4;
const STUCK_AT = TRY_AT + TRY_LEGS.length * LEG;
const PATH_AT = T[2].start + 0.9;
const END_AT = PATH_AT + PATH_LEGS.length * LEG;
const PAINT = [
  { leg: 0, at: T[3].start + 0.4, label: '出发多用一条', pos: [148, 50] },
  { leg: PATH_LEGS.length - 1, at: T[3].start + 1.4, label: '最后进来一条', pos: [292, 244] },
];

function walker(t, legs, start) {
  const p = lin(t, start, legs.length * LEG);
  const n = Math.min(legs.length - 1, Math.floor(p * legs.length));
  const [u, v] = legs[n];
  return along(...P[u], ...P[v], p * legs.length - n);
}

function Scene() {
  const t = useTime();
  const counted = (v) => incident(v).filter((_, n) => t >= countAt[v] + n * COUNT_EACH).length;
  const flash = (edge) => {
    let s = 0;
    ORDER.forEach((v) => {
      const n = incident(v).indexOf(edge);
      if (n >= 0) s = Math.max(s, prog(t, countAt[v] + n * COUNT_EACH, 0.1) * (1 - prog(t, countAt[v] + n * COUNT_EACH + 0.15, 0.25)));
    });
    return s;
  };
  const oddOn = prog(t, COUNT_END, 0.6);
  const tryFade = 1 - prog(t, T[2].start + 0.1, 0.7);
  const stuck = prog(t, STUCK_AT, 0.5) * tryFade;
  const tryDot = prog(t, TRY_AT - 0.3, 0.3) * tryFade;
  const pathDot = prog(t, PATH_AT - 0.3, 0.3);
  const [tx, ty] = walker(t, TRY_LEGS, TRY_AT);
  const [px, py] = walker(t, PATH_LEGS, PATH_AT);
  const walkedTry = TRY_LEGS.filter((_, n) => t >= TRY_AT + (n + 1) * LEG).length;
  const walkedPath = PATH_LEGS.filter((_, n) => t >= PATH_AT + (n + 1) * LEG).length;
  const inPath = t >= T[2].start + 0.5;
  const walked = inPath ? walkedPath : walkedTry;
  const total = inPath ? EDGES.length : EDGES.length;
  const counterOn = prog(t, TRY_AT - 0.3, 0.4);
  const counterStep = inPath ? (walkedPath > 0 ? prog(t, PATH_AT + walkedPath * LEG, 0.25) : prog(t, T[2].start + 0.5, 0.3)) : walkedTry > 0 ? prog(t, TRY_AT + walkedTry * LEG, 0.25) : 1;
  const counterFrom = inPath ? (walkedPath > 0 ? walkedPath - 1 : walkedTry) : Math.max(0, walkedTry - 1);

  return (
    <Stage width={620} height={330}>
      {EDGES.map((e) => {
        const [x, y] = e;
        const left = LEFT.some((l) => same(l, x, y));
        const fl = flash(e);
        const warn = left ? stuck : 0;
        return (
          <Arrow
            key={x + y}
            x1={P[x][0]}
            y1={P[x][1]}
            x2={P[y][0]}
            y2={P[y][1]}
            r1={NR}
            r2={NR}
            head={false}
            color={blend(blend(C.line, C.alert, fl), C.alert, warn)}
            width={2 + fl * 3 + warn * 1.5}
            dashed={warn > 0.5}
          />
        );
      })}
      {TRY_LEGS.map(([u, v], n) => (
        <Arrow key={`t${n}`} x1={P[u][0]} y1={P[u][1]} x2={P[v][0]} y2={P[v][1]} r1={NR} r2={NR} p={lin(t, TRY_AT + n * LEG, LEG)} color={C.gray} width={2.4} opacity={tryFade} />
      ))}
      {PATH_LEGS.map(([u, v], n) => (
        <Arrow key={`p${n}`} x1={P[u][0]} y1={P[u][1]} x2={P[v][0]} y2={P[v][1]} r1={NR} r2={NR} p={lin(t, PATH_AT + n * LEG, LEG)} color={C.text} width={2.4} />
      ))}
      {PAINT.map((q) => {
        const [u, v] = PATH_LEGS[q.leg];
        return <Arrow key={q.leg} x1={P[u][0]} y1={P[u][1]} x2={P[v][0]} y2={P[v][1]} r1={NR} r2={NR} p={glide(t, q.at, 0.7)} color={C.inkYellow} width={5.5} />;
      })}

      {ORDER.map((name) => {
        const [x, y] = P[name];
        const c = counted(name);
        const badge = prog(t, countAt[name] - 0.1, 0.3);
        const step = c > 0 ? prog(t, countAt[name] + (c - 1) * COUNT_EACH, 0.2) : 0;
        const odd = DEG[name] % 2 ? oddOn : 0;
        return (
          <g key={name}>
            <Node x={x} y={y} r={NR} label={name} size={24} fill={blend(C.surface, C.peach, odd)} />
            <g style={{ opacity: badge, translate: `${x + BADGE[name][0]}px ${y + BADGE[name][1]}px`, scale: String(0.7 + 0.3 * badge) }}>
              <rect x={-18} y={-15} width={36} height={30} rx={15} style={{ fill: blend(C.blue, C.peach, odd), stroke: blend(C.blue, C.alert, odd), strokeWidth: 1.5 }} />
              <Roll x={0} y={1} from={String(Math.max(0, c - 1))} to={String(c)} p={step} size={20} weight={500} />
            </g>
          </g>
        );
      })}

      {/* 卡在 a：a 外圈一道红圈，旁边标出没走到的边 */}
      <circle cx={P.a[0]} cy={P.a[1]} r={NR + 6 + stuck * 6} style={{ fill: 'none', stroke: C.alert, strokeWidth: 2.2, opacity: stuck }} />
      <Txt x={208 + (1 - stuck) * 10} y={150} size={22} color={C.alert} anchor="start" opacity={stuck}>
        b–f 没走
      </Txt>

      <circle cx={tx} cy={ty} r={9} style={{ fill: C.gray, opacity: tryDot }} />
      <circle cx={px} cy={py} r={9} style={{ fill: C.alert, opacity: pathDot * (1 - prog(t, END_AT + 0.6, 0.4)) }} />
      <circle cx={P.f[0]} cy={P.f[1]} r={NR + 6} style={{ fill: 'none', stroke: C.text, strokeWidth: 2.2, opacity: pop(t, END_AT) * (1 - prog(t, T[3].start, 0.4)) }} />

      <g style={{ opacity: counterOn }}>
        <Txt x={398} y={26} size={22} color={C.gray} anchor="end">
          已走
        </Txt>
        <Roll x={420} y={26} from={String(counterFrom)} to={String(walked)} p={counterStep} size={22} weight={500} />
        <Txt x={440} y={26} size={22} color={C.gray} anchor="start">
          {`/ ${total} 条`}
        </Txt>
      </g>

      {PAINT.map((q) => {
        const p = prog(t, q.at + 0.4, 0.5);
        return (
          <Txt key={q.label} x={q.pos[0]} y={q.pos[1] + (1 - p) * 10} size={22} color={C.inkYellow} opacity={p}>
            {q.label}
          </Txt>
        );
      })}
    </Stage>
  );
}

export default { width: 620, height: 330, captions: CAPTIONS, Scene };
