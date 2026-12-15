// G7：K₃,₃ 的最后一条边画不进去。六边形 6 条边 → ae 走里面、bf 绕外面 → 最后一条 cd 先走里面撞上 ae，
// 缩回来再绕外面一大圈，撞上 bf。撞点由折线求交实时算出。
import React from 'react';
import { C, Node, Roll, Stage, Txt, glide, pop, prog, timeline, useTime } from '../kit.jsx';

const BLUE = ['a', 'b', 'c'];
const RING = ['a', 'd', 'b', 'e', 'c', 'f']; // 六边形上蓝黄交替
const P = Object.fromEntries(RING.map((v, k) => [v, [300 + 118 * Math.cos(((-90 + 60 * k) * Math.PI) / 180), 200 + 118 * Math.sin(((-90 + 60 * k) * Math.PI) / 180)]]));
const NR = 24;

// Catmull-Rom 样条采样成折线
function spline(pts, n = 24) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k += 1) {
      const s = k / n;
      const s2 = s * s;
      const s3 = s2 * s;
      out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * s + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * s2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * s3)));
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
const line = (u, v) => spline([P[u], P[v]], 40);
function hitOf(path, target, from = 0) {
  // 跳过起点附近的一小段，免得和起点所在的边算成相交
  for (let i = from + 1; i < path.length; i += 1) {
    const [p1, p2] = [path[i - 1], path[i]];
    for (let j = 1; j < target.length; j += 1) {
      const [p3, p4] = [target[j - 1], target[j]];
      const d = (p2[0] - p1[0]) * (p4[1] - p3[1]) - (p2[1] - p1[1]) * (p4[0] - p3[0]);
      if (Math.abs(d) < 1e-9) continue;
      const s = ((p3[0] - p1[0]) * (p4[1] - p3[1]) - (p3[1] - p1[1]) * (p4[0] - p3[0])) / d;
      const u = ((p3[0] - p1[0]) * (p2[1] - p1[1]) - (p3[1] - p1[1]) * (p2[0] - p1[0])) / d;
      if (s >= 0 && s <= 1 && u >= 0 && u <= 1) return { frac: (i - 1 + s) / (path.length - 1), at: [p1[0] + s * (p2[0] - p1[0]), p1[1] + s * (p2[1] - p1[1])] };
    }
  }
  return null;
}
// 取折线前 f 部分
function partial(path, f) {
  const x = f * (path.length - 1);
  const k = Math.floor(x);
  const pts = path.slice(0, k + 1);
  if (k < path.length - 1) {
    const [a, b] = [path[k], path[k + 1]];
    pts.push([a[0] + (b[0] - a[0]) * (x - k), a[1] + (b[1] - a[1]) * (x - k)]);
  }
  return pts;
}
const d = (pts) => (pts.length > 1 ? `M${pts.map((q) => q.map((n) => n.toFixed(1)).join(' ')).join(' L')}` : '');

const HEX = RING.map((v, k) => [v, RING[(k + 1) % 6]]);
const AE = line('a', 'e');
// 绕外圈的边：极坐标下从一个顶点的角度转到另一个，半径先鼓出去再收回
function around(a1, a2, bulge, shape = 1, n = 90) {
  return Array.from({ length: n + 1 }, (_, k) => {
    const s = k / n;
    const a = ((a1 + (a2 - a1) * s) * Math.PI) / 180;
    const rr = 118 + bulge * Math.pow(Math.sin(Math.PI * s), shape);
    return [300 + rr * Math.cos(a), 200 + rr * Math.sin(a)];
  });
}
const angOf = (v) => -90 + 60 * RING.indexOf(v);
const BF = around(angOf('b'), angOf('f') - 360, 52);
const TRY_IN = line('c', 'd');
const TRY_OUT = around(angOf('c'), angOf('d'), 66, 0.6);
const HIT_IN = hitOf(TRY_IN, AE, 4);
const HIT_OUT = hitOf(TRY_OUT, BF, 6);

const CAPTIONS = [
  { dur: 4.8, text: 'K₃,₃：蓝 {a, b, c}，黄 {d, e, f}，跨组两两相连，共 9 条边。先沿六边形画 6 条，没有交叉。' },
  { dur: 5, text: '第 7 条 ae 从中间穿过去；第 8 条 bf 中间已经被 ae 隔开，只能绕到外面。到这里仍然没有交叉。' },
  { dur: 4, text: '最后一条 cd：走里面，撞上 ae。' },
  { dur: 6.2, text: '退回来走外面，绕一大圈，还是撞上 bf。怎么绕都要穿过已有的边，所以 K₃,₃ 不是平面图。' },
];
const T = timeline(CAPTIONS).steps;
const hexAt = (k) => 0.6 + k * 0.5;
const AE_AT = T[1].start + 0.3;
const BF_AT = T[1].start + 1.6;
const IN_AT = T[2].start + 0.3;
const OUT_AT = T[3].start + 0.3;

function Attempt({ t, path, hit, at, dur, back }) {
  const go = glide(t, at, dur);
  const ret = back ? glide(t, back, 0.8) : 0;
  const f = hit.frac * go * (1 - ret);
  const burst = prog(t, at + dur - 0.05, 0.5);
  const pts = partial(path, f);
  const tip = pts[pts.length - 1];
  return (
    <g>
      <path d={d(pts)} style={{ fill: 'none', stroke: C.alert, strokeWidth: 3, strokeLinecap: 'round', strokeDasharray: '9 6' }} />
      {f > 0.001 && <circle cx={tip[0]} cy={tip[1]} r={7} style={{ fill: C.alert }} />}
      <circle cx={hit.at[0]} cy={hit.at[1]} r={10 + burst * 14} style={{ fill: 'none', stroke: C.alert, strokeWidth: 2.6, opacity: burst > 0 ? (1 - burst * 0.7) * (1 - ret) : 0 }} />
    </g>
  );
}

function Scene() {
  const t = useTime();
  const drawn = HEX.filter((_, k) => t >= hexAt(k) + 0.45).length + (t >= AE_AT + 0.8 ? 1 : 0) + (t >= BF_AT + 1.4 ? 1 : 0);
  const drawnAt = drawn <= 6 ? hexAt(drawn - 1) + 0.45 : drawn === 7 ? AE_AT + 0.8 : BF_AT + 1.4;
  const verdict = prog(t, T[3].start + 3.4, 0.6);

  return (
    <Stage width={600} height={400}>
      {HEX.map(([u, v], k) => (
        <path key={u + v} d={d(partial(line(u, v), glide(t, hexAt(k), 0.5)))} style={{ fill: 'none', stroke: C.text, strokeWidth: 2.2 }} />
      ))}
      <path d={d(partial(AE, glide(t, AE_AT, 0.8)))} style={{ fill: 'none', stroke: C.text, strokeWidth: 2.2 }} />
      <path d={d(partial(BF, glide(t, BF_AT, 1.4)))} style={{ fill: 'none', stroke: C.text, strokeWidth: 2.2 }} />

      <Attempt t={t} path={TRY_IN} hit={HIT_IN} at={IN_AT} dur={1.1} back={T[3].start} />
      <Attempt t={t} path={TRY_OUT} hit={HIT_OUT} at={OUT_AT + 0.6} dur={2.2} />

      {RING.map((v, k) => (
        <Node key={v} x={P[v][0]} y={P[v][1]} r={NR} label={v} size={24} fill={BLUE.includes(v) ? C.blue : C.yellow} scale={pop(t, 0.05 + k * 0.08)} />
      ))}

      <g style={{ opacity: prog(t, 0.6, 0.4) }}>
        <Txt x={24} y={372} size={22} color={C.gray} anchor="start">
          已画
        </Txt>
        <Roll x={86} y={372} from={String(Math.max(0, drawn - 1))} to={String(drawn)} p={drawn ? prog(t, drawnAt, 0.3) : 1} size={22} weight={500} />
        <Txt x={102} y={372} size={22} color={C.gray} anchor="start">
          / 9 条
        </Txt>
      </g>
      <Txt x={576} y={372 + (1 - verdict) * 10} size={24} weight={500} color={C.alert} anchor="end" opacity={verdict}>
        nonplanar
      </Txt>
    </Stage>
  );
}

export default { width: 600, height: 400, captions: CAPTIONS, Scene };
