// L4 解法模板：课件例题 7 的推理链。前提是两块带底色的方块，每用一条规则，方块就移动、拆开或合并：
// EI 把 ∃ 拿掉、x 翻成 a；Simplification 把一块拆成两块；UI 把 ∀ 落到 a；MP 让 C(a) 滑进箭头换出 E(a)；
// Conjunction 把两块并成一块；EG 把 a 翻回 x、套上 ∃。
import React from 'react';
import { C, Roll, Stage, Txt, prog, timeline, useTime } from '../kit.jsx';
import { Morph, layout, textW } from './l2-demorgan.jsx';

const CAPTIONS = [
  { dur: 5, text: '课件例题：前提 ∃x (C(x) ∧ ¬B(x)) 和 ∀x (C(x) → E(x))，要推出 ∃x (E(x) ∧ ¬B(x))。' },
  { dur: 4.6, text: '先做 EI：给那个没读过书的同学起一个新名字 a，∃ 拿掉，x 换成 a。' },
  { dur: 4.2, text: 'Simplification：∧ 两边各自为真，拆成 C(a) 和 ¬B(a) 两块。' },
  { dur: 4.2, text: 'UI：∀ 对每个人都成立，对 a 也成立，得到 C(a) → E(a)。' },
  { dur: 4.6, text: 'Modus Ponens：C(a) 滑进箭头的前件，条件满足，换出 E(a)。' },
  { dur: 4, text: 'Conjunction：E(a) 和 ¬B(a) 并成一块。' },
  { dur: 5.4, text: 'EG：手里有具体的 a，就能说「存在这样的 x」，结论得证。先 EI 再 UI，名字 a 才对得上。' },
];
const T = timeline(CAPTIONS).steps;

const S = 26;
const ln = (k, x, y, text, box = C.neutral, boxFrom) => ({ k, x, y, text, size: S, box, boxFrom });
const P1 = (x, y, v, box) => ln('P1', x, y, `1C:C( 1cx:${v} 1cc:) 1a:∧ 1n:¬ 1B:B( 1bx:${v} 1bc:)`, box);
const P1full = ln('P1', 170, 52, 'e1:∃ e1x:x 1o:( 1C:C( 1cx:x 1cc:) 1a:∧ 1n:¬ 1B:B( 1bx:x 1bc:) 1c:)');
const P2full = ln('P2', 470, 52, 'u2:∀ u2x:x 2o:( 2C:C( 2cx:x 2cc:) 2a:→ 2E:E( 2ex:x 2ec:) 2c:)');
const P2inst = ln('P2', 470, 136, '2C:C( 2cx:a* 2cc:) 2a:→ 2E:E( 2ex:a* 2ec:)');
const S1 = ln('S1', 96, 220, '1C:C( 1cx:a 1cc:)', C.neutral, 'P1');
const S2 = ln('S2', 250, 220, '1n:¬ 1B:B( 1bx:a 1bc:)', C.neutral, 'P1');
// MP 第一步：C(a) 那一块滑上去，正好盖在箭头前件 C(a) 上
const P2L = layout([P2inst]).map;
const DOCK_X = P2L.get('2C').x - textW('C(', S) / 2;
const F = [
  [P1full, P2full],
  [P1(170, 136, 'a*'), P2full],
  [S1, S2, P2full],
  [S1, S2, P2inst],
  [S2, P2inst, { ...S1, x: DOCK_X, y: 136, anchor: 'start', box: C.yellow }],
  [S2, ln('P2', 470, 220, '2E:E( 2ex:a 2ec:)', C.blue)],
  [ln('J', 300, 300, '2E:E( 2ex:a 2ec:) cj:∧* 1n:¬ 1B:B( 1bx:a 1bc:)', C.neutral, 'S2')],
  [ln('J', 300, 300, 'g:∃* gx:x* go:( 2E:E( 2ex:x! 2ec:) cj:∧ 1n:¬ 1B:B( 1bx:x! 1bc:) gc:)', C.blue)],
].map(layout);
const STEPS = [
  { at: T[1].start + 0.35, dur: 1.4 },
  { at: T[2].start + 0.35, dur: 1.4 },
  { at: T[3].start + 0.35, dur: 1.4 },
  { at: T[4].start + 0.3, dur: 1.1 },
  { at: T[4].start + 1.7, dur: 1.2 },
  { at: T[5].start + 0.35, dur: 1.4 },
  { at: T[6].start + 0.35, dur: 1.4 },
];
const RULE_OF_STEP = [1, 2, 3, 4, 4, 5, 6];
const RULES = ['', 'Existential Instantiation', 'Simplification', 'Universal Instantiation', 'Modus Ponens', 'Conjunction', 'Existential Generalization'];

function Scene() {
  const t = useTime();
  const enter = prog(t, 0, 0.6);
  let n = 0;
  let at = 0;
  STEPS.forEach((s, i) => {
    if (t >= s.at && RULE_OF_STEP[i] !== n) {
      n = RULE_OF_STEP[i];
      at = s.at;
    }
  });
  const p = n ? prog(t, at, 0.6) : 0;
  return (
    <Stage width={640} height={380}>
      <Morph frames={F} steps={STEPS} t={t} opacity={enter} />
      <Txt x={170} y={92} size={22} color={C.gray} opacity={enter * (1 - prog(t, STEPS[0].at, 0.5))}>前提 1</Txt>
      <Txt x={470} y={92} size={22} color={C.gray} opacity={enter * (1 - prog(t, STEPS[2].at, 0.5))}>前提 2</Txt>
      <Roll x={320} y={352} from={RULES[Math.max(0, n - 1)]} to={RULES[n]} p={p} size={24} color={C.inkBlue} />
    </Stage>
  );
}

export default { width: 640, height: 380, captions: CAPTIONS, Scene };
