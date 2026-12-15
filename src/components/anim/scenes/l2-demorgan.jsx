// L2 De Morgan's Laws：¬ 沿括号滑进去分给 p 和 q，∧ 原地转 180° 变成 ∨；右侧真值表逐行代入，两列一样。
//
// 本文件同时导出逻辑卡（l1–l5）共用的「公式变形」工具：Morph / morphTokens / layout / textW。
// 一个公式写成一串用空格隔开的记号，每个记号可以带一个 key：
//   key:文字      同一个 key 在前后两帧之间连续滑动；文字不同时就地变形（∧ ↔ ∨ 转 180°，其余竖向翻牌）
//   key:文字^src  新出现的记号从上一帧 src 的位置飞出来（例如一个 ¬ 分成两个）
//   key:文字_dst  这一帧里它并进 dst：滑到 dst 的位置并淡掉（例如一串式子塌缩成一个真值）
//   末尾 * 用 alert 色，~ 用灰色，! 用 ink-blue
//   SP（零宽空格 \u200b）是不可见的小间隔，用在量词变量后面
// 不写 key 的记号按「行 key / 文字 / 第几次出现」自动编号，只在同一行内追踪。
import React from 'react';
import { Easing, interpolate } from 'remotion';
import { Box, C, Roll, Stage, Txt, blend, glide, lin, mix, prog, timeline, useTime } from '../kit.jsx';

// ———————————————————— 公式变形工具 ————————————————————
const OPS = new Set(['∧', '∨', '→', '↔', '⊕', '≡', '=', '≠', '+', '−', '<', '>', '≥', '≤', '|']);
const CW = {
  '(': 0.36, ')': 0.36, '[': 0.36, ']': 0.36, '¬': 0.62, '∧': 0.7, '∨': 0.7, '→': 1, '↔': 1.1, '⊕': 0.78, '≡': 0.74,
  '=': 0.6, '≠': 0.6, '+': 0.6, '−': 0.6, '<': 0.6, '>': 0.6, '≥': 0.6, '≤': 0.6, ',': 0.32, '∀': 0.66, '∃': 0.6,
  '\u200b': 0.32, '²': 0.36, '³': 0.36, '·': 0.3, ' ': 0.3, '|': 0.3, '?': 0.55, '✓': 0.8, '✗': 0.8,
};
export function textW(s, size) {
  let w = 0;
  for (const ch of s) w += CW[ch] ?? (/[一-鿿]/.test(ch) ? 1 : /[A-Z]/.test(ch) ? 0.66 : /[0-9]/.test(ch) ? 0.58 : 0.56);
  return w * size + (OPS.has(s) ? 0.5 * size : 0);
}

const MOD = { '*': C.alert, '~': C.gray, '!': C.inkBlue };
function parseTok(item) {
  const m = item.match(/^(?:([A-Za-z0-9#]+):)?(.+?)(?:\^([A-Za-z0-9#]+))?(?:_([A-Za-z0-9#]+))?([*~!]?)$/);
  return { key: m[1], s: m[2], from: m[3], into: m[4], color: MOD[m[5]] };
}

// lines: [{ k, x, y, text, size = 30, anchor = 'middle', color, weight, box, boxFrom }] → 每个记号的位置与每行的底框
export function layout(lines) {
  const map = new Map();
  const boxes = new Map();
  for (const L of lines) {
    const size = L.size ?? 30;
    const toks = L.text.trim().split(/\s+/).map(parseTok);
    const seen = {};
    toks.forEach((t) => {
      if (!t.key) {
        seen[t.s] = (seen[t.s] || 0) + 1;
        t.key = `${L.k}/${t.s}/${seen[t.s]}`;
      }
    });
    const vis = toks.filter((t) => !t.into);
    const ws = vis.map((t) => textW(t.s, size));
    const total = ws.reduce((a, b) => a + b, 0);
    const x0 = L.anchor === 'start' ? L.x : L.anchor === 'end' ? L.x - total : L.x - total / 2;
    let x = x0;
    const base = { size, line: L.k, weight: L.weight ?? 400 };
    vis.forEach((t, i) => {
      map.set(t.key, { ...base, ...t, color: t.color ?? L.color ?? C.text, x: x + ws[i] / 2, y: L.y });
      x += ws[i];
    });
    toks.filter((t) => t.into).forEach((t) => map.set(t.key, { ...base, ...t, color: t.color ?? L.color ?? C.text, x: 0, y: L.y }));
    if (L.box) boxes.set(L.k, { x0: x0 - size * 0.45, x1: x + size * 0.45, y: L.y, size, fill: L.box, from: L.boxFrom });
  }
  for (const v of map.values()) {
    if (v.into) {
      const d = map.get(v.into);
      v.x = d.x;
      v.y = d.y;
    }
  }
  return { map, boxes };
}

const EASES = {
  glide: (t, at, dur) => glide(t, at, dur),
  lin: (t, at, dur) => lin(t, at, dur),
  in: (t, at, dur) => interpolate(t, [at, at + dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.55, 0, 1, 0.6) }),
  out: (t, at, dur) => interpolate(t, [at, at + dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0, 0.4, 0.45, 1) }),
};
const ROTATE = new Set(['∧∨', '∨∧']);

// frames：layout() 的结果数组；steps[i] = { at, dur, ease } 描述 frames[i] → frames[i + 1]。
export function morphTokens(frames, steps, t) {
  let i = -1;
  steps.forEach((s, n) => {
    if (t >= s.at) i = n;
  });
  if (i < 0) {
    const out = [];
    frames[0].map.forEach((v, key) => {
      if (!v.into) out.push({ key, x: v.x, y: v.y, s: v.s, size: v.size, color: v.color, weight: v.weight, op: 1, rot: 0, sy: 1, scale: 1 });
    });
    return { toks: out, boxes: [...frames[0].boxes.entries()].map(([k, b]) => ({ k, ...b, op: 1 })) };
  }
  const st = steps[i];
  const p = EASES[st.ease ?? 'glide'](t, st.at, st.dur);
  const A = frames[i];
  const B = frames[i + 1];
  const vis = (F, k) => {
    const v = F.map.get(k);
    return v && !v.into ? v : null;
  };
  const keys = new Set([...A.map.keys(), ...B.map.keys()]);
  const toks = [];
  keys.forEach((key) => {
    const a = vis(A, key);
    const bAny = B.map.get(key);
    const b = vis(B, key);
    const o = { key, rot: 0, sy: 1, scale: 1, op: 1 };
    if (a && b) {
      // 越过别的记号时走弧线让开：往右的从上面过，往左的从下面过
      const dx = b.x - a.x;
      const passes = Math.abs(b.y - a.y) < 4 && [...keys].some((j) => {
        if (j === key) return false;
        const aj = vis(A, j);
        const bj = vis(B, j);
        return aj && bj && Math.abs(aj.y - a.y) < 4 && Math.sign(a.x - aj.x) !== Math.sign(b.x - bj.x);
      });
      const arc = passes ? Math.sign(dx) * Math.min(a.size * 0.9, a.size * 0.5 + Math.abs(dx) * 0.15) : 0;
      Object.assign(o, { x: mix(a.x, b.x, p), y: mix(a.y, b.y, p) - arc * Math.sin(Math.PI * p), size: mix(a.size, b.size, p), color: blend(a.color, b.color, p), weight: p < 0.5 ? a.weight : b.weight });
      if (a.s === b.s || p >= 1) o.s = b.s;
      else if (ROTATE.has(a.s + b.s)) Object.assign(o, { s: a.s, rot: 180 * p });
      else Object.assign(o, { s: p < 0.5 ? a.s : b.s, sy: Math.max(0.02, Math.abs(Math.cos(Math.PI * p))) });
    } else if (a && bAny) {
      // 并进别的记号
      Object.assign(o, { x: mix(a.x, bAny.x, p), y: mix(a.y, bAny.y, p), s: a.s, size: a.size, color: a.color, weight: a.weight, op: 1 - interpolate(p, [0.35, 0.95], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), scale: 1 - 0.35 * p });
    } else if (a) {
      Object.assign(o, { x: a.x, y: a.y - a.size * 0.5 * p, s: a.s, size: a.size, color: a.color, weight: a.weight, op: 1 - p });
    } else if (b) {
      const src = b.from ? vis(A, b.from) ?? vis(B, b.from) : null;
      if (src) Object.assign(o, { x: mix(src.x, b.x, p), y: mix(src.y, b.y, p), op: Math.min(1, p * 3) });
      else Object.assign(o, { x: b.x, y: b.y - (1 - p) * b.size * 0.5, op: interpolate(p, [0.15, 0.85], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), scale: 0.7 + 0.3 * p });
      Object.assign(o, { s: b.s, size: b.size, color: b.color, weight: b.weight });
    } else return;
    toks.push(o);
  });
  const bks = new Set([...A.boxes.keys(), ...B.boxes.keys()]);
  const boxes = [];
  bks.forEach((k) => {
    const a = A.boxes.get(k);
    const b = B.boxes.get(k);
    if (a && b) boxes.push({ k, x0: mix(a.x0, b.x0, p), x1: mix(a.x1, b.x1, p), y: mix(a.y, b.y, p), size: b.size, fill: blend(a.fill, b.fill, p), op: 1 });
    else if (a) boxes.push({ k, ...a, op: 1 - p });
    else if (b.from && A.boxes.get(b.from)) {
      // 新的底框从上一帧的 boxFrom 底框里分出来
      const f = A.boxes.get(b.from);
      boxes.push({ k, x0: mix(f.x0, b.x0, p), x1: mix(f.x1, b.x1, p), y: mix(f.y, b.y, p), size: b.size, fill: blend(f.fill, b.fill, p), op: 1 });
    } else boxes.push({ k, ...b, op: p });
  });
  return { toks, boxes };
}

export function Tokens({ toks, opacity = 1 }) {
  return (
    <g style={{ opacity }}>
      {toks.map((o) => (
        <g key={o.key} transform={`translate(${o.x} ${o.y}) rotate(${o.rot}) scale(${o.scale} ${o.scale * o.sy})`} style={{ opacity: o.op }}>
          <Txt x={0} y={0} size={o.size} color={o.color} weight={o.weight}>
            {o.s}
          </Txt>
        </g>
      ))}
    </g>
  );
}

export function Boxes({ boxes, opacity = 1 }) {
  return boxes.map((b) => (
    <Box key={b.k} x={b.x0} y={b.y - b.size * 0.78} w={b.x1 - b.x0} h={b.size * 1.56} r={12} fill={b.fill} stroke="none" opacity={b.op * opacity} />
  ));
}

export function Morph({ frames, steps, t, opacity = 1 }) {
  const { toks, boxes } = morphTokens(frames, steps, t);
  return (
    <g>
      <Boxes boxes={boxes} opacity={opacity} />
      <Tokens toks={toks} opacity={opacity} />
    </g>
  );
}

export const TF = (v) => (v ? 'T' : 'F');
export const SP = '\u200b';
export const ROWS2 = [[true, true], [true, false], [false, true], [false, false]];

// ———————————————————— 场景：De Morgan ————————————————————
const nand = (p, q) => !(p && q);
const orNot = (p, q) => !p || !q;
const nor = (p, q) => !(p || q);
const andNot = (p, q) => !p && !q;
if (ROWS2.some(([p, q]) => nand(p, q) !== orNot(p, q) || nor(p, q) !== andNot(p, q))) throw new Error('De Morgan 不成立？');

const CAPTIONS = [
  { dur: 3.6, text: '¬(p ∧ q) 读作「没有两门都及格」：p 是第一门及格，q 是第二门及格。' },
  { dur: 5.4, text: '否定号滑进括号，分给 p 和 q 各一个；同时 ∧ 转半圈变成 ∨。得到 ¬p ∨ ¬q：「至少一门不及格」。' },
  { dur: 5.6, text: '逐行代入四种情况：两列的真值每一行都相同，所以 ¬(p ∧ q) ≡ ¬p ∨ ¬q。' },
  { dur: 5, text: '另一条同理：¬(p ∨ q) 是「一门都没及格」，否定分进去，∨ 翻成 ∧，得到 ¬p ∧ ¬q。' },
  { dur: 4.4, text: '两条一起记：否定分进括号的同时，∧ 与 ∨ 互换。只加否定、不换联结词，是最常见的扣分。' },
];
const T = timeline(CAPTIONS).steps;

const LX = 92;
const RX = 262;
const law = (y, op, flip, k) => [
  layout([{ k, x: LX, y, text: `${k}n:¬ ${k}o:( ${k}p:p ${k}a:${op} ${k}q:q ${k}c:)` }]),
  layout([
    { k: `${k}g`, x: LX, y, color: C.gray, text: `${k}g1:¬^${k}n ${k}g2:(^${k}o ${k}g3:p^${k}p ${k}g4:${op}^${k}a ${k}g5:q^${k}q ${k}g6:)^${k}c` },
    { k: `${k}e`, x: (LX + RX) / 2 + 6, y, text: `${k}eq:≡` },
    { k, x: RX, y, text: `${k}n:¬ ${k}p:p ${k}a:${flip} ${k}n2:¬^${k}n ${k}q:q` },
  ]),
];
const LAW1 = law(84, '∧', '∨', 'A');
const LAW2 = law(262, '∨', '∧', 'B');
const STEP1 = [{ at: T[1].start + 0.5, dur: 1.7 }];
const STEP2 = [{ at: T[3].start + 0.4, dur: 1.7 }];

// 右侧真值表
const TX = [392, 432, 506, 590];
const TY0 = 64;
const ROW_H = 40;
const SCAN = T[2].start + 0.3;
const ROW_DT = 1.05;

function Scene() {
  const t = useTime();
  const enter = prog(t, 0, 0.6);
  const read1 = prog(t, T[1].start + 1.8, 0.6);
  const law2On = prog(t, T[3].start - 0.3, 0.6);
  const read2 = prog(t, T[3].start + 1.8, 0.6);
  const tableOn = prog(t, T[2].start - 0.2, 0.6);
  const barY = TY0 + 44 + [1, 2, 3].reduce((s, r) => s + glide(t, SCAN + r * ROW_DT - 0.15, 0.55), 0) * ROW_H;
  const barOn = prog(t, SCAN - 0.2, 0.4) * (1 - prog(t, SCAN + 4 * ROW_DT, 0.5));
  const swapP = prog(t, T[4].start + 0.3, 0.8);

  return (
    <Stage width={640} height={360}>
      <g style={{ opacity: enter }}>
        <Morph frames={LAW1} steps={STEP1} t={t} />
        <Roll x={LX + (RX - LX) * read1} y={140} from="没有两门都及格" to="至少一门不及格" p={read1} size={22} color={C.gray} />
      </g>

      <g style={{ opacity: law2On }}>
        <Morph frames={LAW2} steps={STEP2} t={t} />
        <Roll x={LX + (RX - LX) * read2} y={318} from="一门都没及格" to="两门都不及格" p={read2} size={22} color={C.gray} />
      </g>

      {/* ∧ ↔ ∨ 互换的提示：结尾时两条律的联结词同时描边 */}
      {[84, 262].map((y) => (
        <circle key={y} cx={RX} cy={y} r={20 + 6 * swapP} style={{ fill: 'none', stroke: C.alert, strokeWidth: 2, opacity: swapP * (1 - 0.4 * prog(t, T[4].start + 1.4, 1)) }} />
      ))}

      <g style={{ opacity: tableOn * (1 - law2On * 0.65) }}>
        <rect x={TX[0] - 24} y={barY - ROW_H / 2 + 2} width={TX[3] - TX[0] + 66} height={ROW_H - 4} rx={10} style={{ fill: C.yellow, opacity: barOn }} />
        {['p', 'q', '¬(p∧q)', '¬p∨¬q'].map((h, j) => (
          <Txt key={h} x={TX[j]} y={TY0} size={22} color={C.gray}>
            {h}
          </Txt>
        ))}
        {ROWS2.map(([p, q], r) => {
          const y = TY0 + 44 + r * ROW_H;
          const at = SCAN + r * ROW_DT + 0.25;
          const v = prog(t, at, 0.4);
          const ok = prog(t, at + 0.45, 0.4);
          return (
            <g key={r}>
              <Txt x={TX[0]} y={y} size={22}>{TF(p)}</Txt>
              <Txt x={TX[1]} y={y} size={22}>{TF(q)}</Txt>
              {[nand(p, q), orNot(p, q)].map((val, j) => (
                <g key={j}>
                  <Box x={TX[2 + j] - 22} y={y - 16} w={44} h={32} r={8} fill={C.blue} stroke="none" scale={ok} opacity={ok > 0 ? 1 : 0} />
                  <Roll x={TX[2 + j]} y={y} from="?" to={TF(val)} p={v} size={22} weight={v > 0.5 ? 500 : 400} color={blend(C.gray, C.text, v)} />
                </g>
              ))}
            </g>
          );
        })}
      </g>
      <Txt x={(TX[2] + TX[3]) / 2} y={TY0 + 44 + 4 * ROW_H} size={22} color={C.inkBlue} opacity={prog(t, SCAN + 4 * ROW_DT, 0.5) * (1 - law2On * 0.65)}>
        两列相同 ⇒ ≡
      </Txt>
    </Stage>
  );
}

export default { width: 640, height: 360, captions: CAPTIONS, Scene };
