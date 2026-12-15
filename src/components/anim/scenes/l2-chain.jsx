// L2 解法模板第 2–5 步，用期中 Test 01 Q2 b) 演示：p → (q → r) 一步步变形成 (p ∧ q) → r。
// 同一串记号连续变形：箭头吐出 ¬ 变成 ∨、括号挪位、两个 ¬ 合并并把 ∨ 翻成 ∧、最后 ¬ 和 ∨ 收回成箭头。
import React from 'react';
import { C, Roll, Stage, Txt, blend, glide, prog, timeline, useTime } from '../kit.jsx';
import { Morph, layout } from './l2-demorgan.jsx';

const CAPTIONS = [
  { dur: 4.2, text: '期中真题：p → (q → r) 和 (p ∧ q) → r 等价吗？先从带两层箭头的左边出发。' },
  { dur: 4.4, text: '第 2 步消箭头：外层的 → 吐出一个 ¬ 给前件 p，自己变成 ∨。' },
  { dur: 3.8, text: '里层的箭头同样处理：q → r 变成 ¬q ∨ r。' },
  { dur: 4.2, text: '全是 ∨，括号可以挪：Associative Laws 把 ¬p 和 ¬q 归到一组。' },
  { dur: 4.8, text: '再倒着用 De Morgan：两个 ¬ 合成一个提到括号外，∨ 翻成 ∧。' },
  { dur: 4.4, text: '第 5 步靠拢目标：¬A ∨ r 写回 A → r，正好是右边的式子。' },
  { dur: 4.4, text: '每一步只做一种变形，右边写上依据。停在 ¬(p ∧ q) ∨ r 不算证完，要写回箭头。' },
];
const T = timeline(CAPTIONS).steps;

const Y = 150;
const X = 300;
const F = [
  'p a1:→ o:( q a2:→ r c:)',
  'n1:¬^a1 p a1:∨ o:( q a2:→ r c:)',
  'n1:¬ p a1:∨ o:( n2:¬^a2 q a2:∨ r c:)',
  'o:( n1:¬ p a1:∨ n2:¬ q c:) a2:∨ r',
  'n1:¬ o:( p a1:∧ n2:¬_n1 q c:) a2:∨ r',
  'o:( p a1:∧ q c:) a2:→ r n1:¬_a2',
].map((text) => layout([{ k: 'f', x: X, y: Y, text, size: 34 }]));
const STEPS = [1, 2, 3, 4, 5].map((n) => ({ at: T[n].start + 0.35, dur: 1.5 }));
const LAWS = ['', 'by p → q ≡ ¬p ∨ q', 'by p → q ≡ ¬p ∨ q', 'by Associative Laws', "by De Morgan's Laws", 'by p → q ≡ ¬p ∨ q'];

function Scene() {
  const t = useTime();
  const enter = prog(t, 0, 0.6);
  // 当前步号与律名：随每一步起跳滚动
  let n = 0;
  STEPS.forEach((s, i) => {
    if (t >= s.at) n = i + 1;
  });
  const p = n > 0 ? prog(t, STEPS[n - 1].at, 0.6) : 0;
  const done = prog(t, STEPS[4].at + 1.4, 0.6);
  const rows = Math.min(5, n);
  return (
    <Stage width={600} height={340}>
      <Txt x={300} y={46} size={22} color={C.gray} opacity={enter}>
        目标：(p ∧ q) → r
      </Txt>
      <rect x={130} y={Y - 34} width={340} height={68} rx={16} style={{ fill: blend(C.surface, C.blue, done), opacity: enter }} />
      <g style={{ opacity: enter }}>
        <Morph frames={F} steps={STEPS} t={t} />
      </g>
      <Txt x={300} y={Y + 70} size={22} color={C.gray} opacity={n > 0 ? 1 : 0}>
        ≡
      </Txt>
      <Roll x={300} y={Y + 108} from={LAWS[Math.max(0, n - 1)]} to={LAWS[n]} p={p} size={24} color={C.inkBlue} />
      {/* 步数刻度：每完成一步，一个小格从左往右填上 */}
      {[0, 1, 2, 3, 4].map((i) => {
        const f = i < rows ? glide(t, STEPS[i].at + 0.6, 0.6) : 0;
        return (
          <g key={i}>
            <rect x={196 + i * 44} y={300} width={36} height={8} rx={4} style={{ fill: C.neutral }} />
            <rect x={196 + i * 44} y={300} width={36 * f} height={8} rx={4} style={{ fill: C.inkBlue }} />
          </g>
        );
      })}
    </Stage>
  );
}

export default { width: 600, height: 340, captions: CAPTIONS, Scene };
