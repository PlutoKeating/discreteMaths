// R1 第 1 节「先看一个最小的例子」与模板 A：集合画成箱子，花括号就是箱壁。
// A = {1, {1}} 的两样直接元素滑下来排成「清单」；随后几个待查的东西沿下方轨道滑过来，
// 在每一项下面升起比对：形状一致就合进去（∈ 成立），对不上就抖一下落回去继续走。
// 最后查 {1} ⊆ A：{1} 的箱壁打开，里面的 1 自己去清单里找。
import React from 'react';
import { Box, C, Stage, Txt, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

// 元素：字符串是数字，数组是集合
const A = ['1', ['1']];
const fmt = (s) => (Array.isArray(s) ? `{${s.map(fmt).join(', ')}}` : s);
const same = (x, y) => fmt(x) === fmt(y);
const PAD = 9;
const GAP = 10;
const size = (s) => {
  if (!Array.isArray(s)) return [28, 34];
  const parts = s.map(size);
  const w = parts.reduce((a, [pw]) => a + pw, 0) + GAP * Math.max(0, s.length - 1) + 2 * PAD;
  const h = Math.max(34, ...parts.map(([, ph]) => ph)) + 2 * PAD;
  return [w, h];
};

function Token({ spec, x, y, wall = 1, color = C.text, fill = C.surface }) {
  if (!Array.isArray(spec))
    return (
      <Txt x={x} y={y + 1} size={24} weight={500} color={color}>
        {spec}
      </Txt>
    );
  const [w, h] = size(spec);
  let cx = x - w / 2 + PAD;
  return (
    <g>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={10} style={{ fill, stroke: color, strokeWidth: 1.8, opacity: wall, fillOpacity: wall }} />
      {spec.map((c, k) => {
        const [cw] = size(c);
        const at = cx + cw / 2;
        cx += cw + GAP;
        return <Token key={k} spec={c} x={at} y={y} color={color} fill={C.surface} />;
      })}
    </g>
  );
}

const AX = 230;
const AY = 66;
const SLOT_Y = 186;
const SX = [170, 300];
const LANE = 292;
const LOG_X = 440;

// 子元素在 A 箱子里的位置
const childX = (() => {
  const [w] = size(A);
  let cx = AX - w / 2 + PAD;
  return A.map((c) => {
    const [cw] = size(c);
    const at = cx + cw / 2;
    cx += cw + GAP;
    return at;
  });
})();

const PROBES = [
  { spec: '1', op: '∈' },
  { spec: ['1'], op: '∈' },
  { spec: [['1']], op: '∈' },
  { spec: ['1'], op: '⊆' },
];
const CAPTIONS = [
  { dur: 4.0, text: 'A = {1, {1}} 是一个箱子，里面直接放着两样东西：数字 1，和装着 1 的小箱子 {1}。' },
  { dur: 4.2, text: '拆掉最外层括号，得到直接元素清单：1 和 {1}。问 ∈，就是问左边整个东西在不在清单里。' },
  { dur: 3.4, text: '1 ∈ A？1 原样出现在清单里，成立。' },
  { dur: 4.8, text: '{1} ∈ A？第一项是数字 1，形状对不上；第二项正是 {1}，成立。' },
  { dur: 5.8, text: '{{1}} ∈ A？两层括号的东西不在清单里，不成立。括号层数必须完全一致。' },
  { dur: 6.4, text: '{1} ⊆ A？打开 {1}，它的元素只有 1，1 在清单里，成立。{1} 既是 A 的元素，也是 A 的子集。' },
];
const T = timeline(CAPTIONS).steps;

// 一个东西沿轨道逐项比对的关键帧
function search(start, spec, fromX) {
  let tt = start;
  const keys = [[tt, fromX, LANE]];
  const shakes = [];
  let hit = -1;
  tt += 0.9;
  keys.push([tt, SX[0], LANE]);
  for (let k = 0; k < A.length; k += 1) {
    if (k > 0) keys.push([(tt += 0.7), SX[k], LANE]);
    if (same(spec, A[k])) {
      keys.push([(tt += 0.6), SX[k], SLOT_Y]);
      hit = k;
      break;
    }
    keys.push([(tt += 0.4), SX[k], LANE - 46]);
    shakes.push(tt);
    keys.push([(tt += 0.5), SX[k], LANE - 46]);
    keys.push([(tt += 0.35), SX[k], LANE]);
  }
  if (hit < 0) keys.push([(tt += 0.6), SX[A.length - 1] + 70, LANE]);
  return { keys, shakes, hit, end: tt };
}
const PLANS = PROBES.map((p, n) => {
  const start = T[n + 2].start + 0.2;
  if (p.op === '∈') return { ...search(start, p.spec, -60), open: null };
  // ⊆：先滑到清单左侧，箱壁打开，每个元素各自去找
  const openAt = start + 0.9;
  const inner = p.spec.map((c) => search(openAt + 0.5, c, 70));
  return { keys: [[start, -60, LANE], [openAt, 70, LANE]], shakes: [], open: openAt, inner, hit: inner.every((s) => s.hit >= 0) ? 0 : -1, end: Math.max(...inner.map((s) => s.end)) };
});

function posAt(t, keys) {
  let x = keys[0][1];
  let y = keys[0][2];
  for (let k = 1; k < keys.length; k += 1) {
    const g = glide(t, keys[k - 1][0], keys[k][0] - keys[k - 1][0]);
    x += (keys[k][1] - keys[k - 1][1]) * g;
    y += (keys[k][2] - keys[k - 1][2]) * g;
  }
  return [x, y];
}
const shakeOf = (t, list) => list.reduce((s, at) => s + (t > at ? Math.sin((t - at) * 44) * 6 * (1 - prog(t, at, 0.5)) : 0), 0);

function Scene() {
  const t = useTime();
  const drop = glide(t, T[1].start + 0.3, 1.1);
  const slotOn = prog(t, T[1].start + 0.9, 0.5);

  return (
    <Stage width={620} height={340}>
      <Txt x={AX - size(A)[0] / 2 - 16} y={AY} size={24} weight={500} anchor="end" opacity={prog(t, 0.2, 0.5)}>
        A =
      </Txt>
      <g style={{ translate: `${AX}px ${AY}px`, scale: String(pop(t, 0.3)) }}>
        <Token spec={A} x={0} y={0} />
      </g>

      {/* 清单：A 的直接元素滑下来 */}
      <Txt x={SX[0] - 70} y={SLOT_Y} size={22} color={C.gray} anchor="end" opacity={slotOn}>
        清单
      </Txt>
      {A.map((c, k) => {
        const [w, h] = size(c);
        const lit = PLANS.reduce((s, p, n) => {
          const on = p.hit === k || (p.inner && p.inner.some((q) => q.hit === k));
          if (!on) return s;
          const at = p.inner ? Math.max(...p.inner.map((q) => q.end)) : p.end;
          return Math.max(s, prog(t, at - 0.1, 0.3) * (1 - prog(t, T[n + 2].start + CAPTIONS[n + 2].dur - 0.3, 0.4)));
        }, 0);
        return (
          <g key={k}>
            <Box x={SX[k] - w / 2 - 10} y={SLOT_Y - h / 2 - 10} w={w + 20} h={h + 20} r={14} fill={C.blue} stroke={C.border} dashed opacity={slotOn} />
            <Box x={SX[k] - w / 2 - 10} y={SLOT_Y - h / 2 - 10} w={w + 20} h={h + 20} r={14} fill={C.purple} stroke="none" opacity={lit} />
            <g style={{ opacity: drop > 0 ? 1 : 0 }}>
              <Token spec={c} x={mix(childX[k], SX[k], drop)} y={mix(AY, SLOT_Y, drop) - Math.sin(Math.PI * drop) * 20} fill={C.surface} />
            </g>
          </g>
        );
      })}
      <line x1={40} y1={LANE + 32} x2={420} y2={LANE + 32} style={{ stroke: C.line, strokeWidth: 2, opacity: prog(t, T[2].start, 0.5) }} />

      {/* 待查的东西 */}
      {PROBES.map((p, n) => {
        const plan = PLANS[n];
        const start = plan.keys[0][0];
        const nextStart = n + 1 < PLANS.length ? PLANS[n + 1].keys[0][0] : 1e9;
        const out = prog(t, nextStart - 0.4, 0.4);
        if (t < start - 0.01 || out >= 1) return null;
        const failFade = plan.hit < 0 && !plan.open ? prog(t, plan.end - 0.3, 0.5) * 0.7 : 0;
        if (!plan.open) {
          const [x, y] = posAt(t, plan.keys);
          return (
            <g key={n} style={{ opacity: (1 - out) * (1 - failFade) }}>
              <Token spec={p.spec} x={x + shakeOf(t, plan.shakes)} y={y} color={plan.hit < 0 && t > plan.shakes[plan.shakes.length - 1] ? C.alert : C.text} />
            </g>
          );
        }
        const [x, y] = posAt(t, plan.keys);
        const opening = prog(t, plan.open, 0.6);
        return (
          <g key={n} style={{ opacity: 1 - out }}>
            <g style={{ translate: `${x}px ${y}px`, scale: String(1 + opening * 0.4) }}>
              <rect x={-size(p.spec)[0] / 2} y={-size(p.spec)[1] / 2} width={size(p.spec)[0]} height={size(p.spec)[1]} rx={10} style={{ fill: 'none', stroke: C.text, strokeWidth: 1.8, opacity: 1 - opening }} />
            </g>
            {p.spec.map((c, k) => {
              const [cx, cy] = t < plan.inner[k].keys[0][0] ? [x, y] : posAt(t, plan.inner[k].keys);
              return <Token key={k} spec={c} x={cx + shakeOf(t, plan.inner[k].shakes)} y={cy} />;
            })}
          </g>
        );
      })}

      {/* 结论记录 */}
      {PROBES.map((p, n) => {
        const at = PLANS[n].end;
        const q = prog(t, at, 0.5);
        const ok = PLANS[n].hit >= 0;
        return (
          <g key={`log${n}`} style={{ opacity: q }}>
            <Txt x={LOG_X + (1 - q) * 20} y={130 + n * 50} size={24} anchor="start" color={ok ? C.text : C.alert}>
              {`${fmt(p.spec)} ${ok ? p.op : p.op === '∈' ? '∉' : '⊈'} A`}
            </Txt>
            <Txt x={600} y={130 + n * 50} size={24} weight={500} color={ok ? C.inkBlue : C.alert}>
              {ok ? '✓' : '✗'}
            </Txt>
          </g>
        );
      })}
    </Stage>
  );
}

export default { width: 620, height: 340, captions: CAPTIONS, Scene };
