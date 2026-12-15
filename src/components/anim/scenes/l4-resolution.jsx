// L4 Resolution：p 和 ¬p 分别从两张「或」式里飞出来在中间相撞抵消，剩下的 q、r 落下来用 ∨ 接上；
// 然后 p 的取值在 T、F 之间翻牌，每种情况下被否掉的那一项划掉，留下的那一项与结论里的同名项一起亮起。
import React from 'react';
import { C, Roll, Stage, Txt, blend, prog, timeline, useTime } from '../kit.jsx';
import { Morph, layout } from './l2-demorgan.jsx';

// 两种情况下：哪张前提的已知项为 F，它的另一项就被迫为 T（由代码推出）
const CASES = [true, false].map((p) => {
  const premises = [
    [['ap', p], ['aq', null]],
    [['bn', !p], ['br', null]],
  ];
  const hit = premises.find(([[, v]]) => v === false);
  return { p, forced: { strike: hit[0][0], key: hit[1][0], res: hit[1][0] === 'aq' ? 'rq' : 'rr' } };
});

const CAPTIONS = [
  { dur: 4.4, text: 'Resolution：手里有两个「或」式 p ∨ q 和 ¬p ∨ r，里面有一对互补的 p 与 ¬p。' },
  { dur: 5, text: 'p 与 ¬p 飞出来相撞抵消，剩下的 q 和 r 用 ∨ 接在一起：q ∨ r。' },
  { dur: 5.4, text: '为什么成立：p 为 T 时，第二张里的 ¬p 为 F，只能靠 r 为真。' },
  { dur: 5.4, text: 'p 为 F 时，第一张里的 p 为 F，只能靠 q 为真。两种情况总有一个成立，所以 q ∨ r。' },
  { dur: 4, text: '用之前先把条件句改写成「或」式，例如 c → m 写成 ¬c ∨ m。' },
];
const T = timeline(CAPTIONS).steps;

const PY = 70;
const A = { k: 'A', x: 160, y: PY, text: 'ap:p ao:∨ aq:q', size: 34 };
const B = { k: 'B', x: 440, y: PY, text: 'bn:¬ bp:p bo:∨ br:r', size: 34 };
const F = [
  [A, B],
  [A, B, { k: 'X', x: 300, y: 140, text: 'xp:p^ap* xn:¬^bn* xq:p^bp*', size: 34 }],
  [A, B, { k: 'X', x: 300, y: 140, text: 'xp:p_xz xn:¬_xz xq:p_xz xz:​' }, { k: 'R', x: 300, y: 236, text: 'rq:q^aq ro:∨^ao rr:r^br', size: 38, weight: 500 }],
].map(layout);
const STEPS = [
  { at: T[1].start + 0.3, dur: 1.2 },
  { at: T[1].start + 1.6, dur: 1.3 },
];
const POS = new Map([...F[2].map.entries()].map(([k, v]) => [k, v]));

function Scene() {
  const t = useTime();
  const enter = prog(t, 0, 0.6);
  const boom = prog(t, STEPS[1].at + 0.3, 0.6);
  const caseOn = prog(t, T[2].start + 0.2, 0.5);
  const flip = prog(t, T[3].start + 0.2, 0.5);
  const tail = prog(t, T[4].start, 0.6);
  const hl = (i) => (i === 0 ? caseOn * (1 - flip) : flip) * (1 - tail);

  return (
    <Stage width={600} height={320}>
      {/* 情况分析：高亮被迫为真的项，划掉为假的项 */}
      {CASES.map(({ forced }, i) => {
        const h = hl(i);
        return (
          <g key={i} style={{ opacity: h }}>
            {[forced.key, forced.res].map((k) => {
              const v = POS.get(k);
              return <rect key={k} x={v.x - 22} y={v.y - 26} width={44} height={52} rx={10} style={{ fill: C.blue }} />;
            })}
            {(() => {
              const v = POS.get(forced.strike);
              const w = forced.strike === 'bn' ? [POS.get('bn').x - 12, POS.get('bp').x + 12] : [v.x - 14, v.x + 14];
              return <line x1={w[0]} y1={v.y} x2={w[0] + (w[1] - w[0]) * h} y2={v.y} style={{ stroke: C.alert, strokeWidth: 3, strokeLinecap: 'round' }} />;
            })()}
          </g>
        );
      })}
      <Morph frames={F} steps={STEPS} t={t} opacity={enter} />
      <circle cx={300} cy={140} r={16 + boom * 30} style={{ fill: 'none', stroke: C.alert, strokeWidth: 2.4, opacity: boom > 0 && boom < 1 ? 1 - boom : 0 }} />
      <Txt x={160} y={PY - 46} size={22} color={C.gray} opacity={enter}>前提 1</Txt>
      <Txt x={440} y={PY - 46} size={22} color={C.gray} opacity={enter}>前提 2</Txt>

      <g style={{ opacity: caseOn * (1 - tail) }}>
        <Txt x={252} y={292} size={24} color={C.gray}>p =</Txt>
        <rect x={276} y={274} width={36} height={36} rx={9} style={{ fill: blend(C.yellow, C.peach, flip) }} />
        <Roll x={294} y={293} from="T" to="F" p={flip} size={24} weight={500} />
      </g>
      <Txt x={300} y={292} size={22} color={C.gray} opacity={tail}>
        c → m  ⇒  ¬c ∨ m
      </Txt>
    </Stage>
  );
}

export default { width: 600, height: 320, captions: CAPTIONS, Scene };
