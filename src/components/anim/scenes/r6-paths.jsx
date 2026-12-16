import React from 'react';
import { Arrow, C, Loop, Node, Stage, Txt, glide, mix, useTime } from '../kit.jsx';

const width = 560;
const height = 300;

// 三行分别表示两个前提关系和它们的交集。最后一行保留两边都能推出的箭头。
function intersection(kind, messages) {
  const labels = kind === 'loop' ? ['a'] : kind === 'path' ? ['a', 'b', 'c'] : ['a', 'b'];
  const points = labels.map((_, i) => 322 + (i - (labels.length - 1) / 2) * 166);
  const captions = messages.map(text => ({ dur: 3.6, text }));
  function Scene() {
    const t = useTime();
    return <Stage width={width} height={height}>
      {['R', 'S', 'R ∩ S'].map((name, k) => {
        const y = 54 + 94 * k;
        const given = glide(t, k === 2 ? 0 : 1 + k * 0.6, 0.75);
        const absent = messages.length === 4 ? glide(t, 10.8 + k * 0.5, 0.8) : 0;
        const goal = glide(t, k === 2 ? 7.4 : 3.8 + k * 1.1, 1) * (1 - absent);
        const collapse = kind === 'equal' ? goal : 0;
        const xs = points.map(x => mix(x, 322, collapse));
        return <g key={name}>
          <Txt x={63} y={y} size={27} weight={500}>{name}</Txt>
          {kind === 'loop' && <Loop x={322} y={y} r={23} p={goal} width={4} color={C.inkBlue} />}
          {kind === 'path' && <Arrow x1={xs[0]} x2={xs[2]} y1={y} y2={y} r1={23} r2={23}
            bend={-76} p={goal} width={3} color={C.inkBlue} />}
          {xs.slice(1).map((x, i) => <Arrow key={i} x1={xs[i]} y1={y} x2={x} y2={y} r1={23} r2={23}
            bend={xs.length === 2 ? -30 : 0} p={given} width={3} opacity={1 - Math.min(1, 2 * collapse)} />)}
          {xs.length === 2 && <Arrow x1={xs[1]} x2={xs[0]} y1={y} y2={y} r1={23} r2={23}
            bend={-30} p={kind === 'equal' ? given : goal} color={C.inkBlue} width={3} opacity={1 - Math.min(1, 2 * collapse)} />}
          {xs.map((x, i) => <Node key={i} x={x} y={y} r={23} size={26} label={labels[i]}
            fill={k === 2 ? C.yellow : C.surface} opacity={1 - collapse} />)}
          {messages.length === 4 && <Txt x={492} y={y} size={23} color={C.alert} opacity={absent}>
            {kind === 'loop' ? '无自环' : '无回程'}
          </Txt>}
          {kind === 'equal' && <Loop x={322} y={y} r={32} angle={0} p={collapse} width={4} color={C.inkBlue} />}
          {kind === 'equal' && <Node x={322} y={y} r={32} size={23} fill={C.blue} label="a=b" opacity={collapse} />}
        </g>;
      })}
    </Stage>;
  }
  return { width, height, captions, Scene };
}

const captions = [
  { dur: 3, text: 'R 只有 1 到 2，S 只有 2 到 3。各自都接不出两步路，所以各自传递。' },
  { dur: 3, text: '把两个关系取并集，原来分属两张图的箭头在 2 接上了。' },
  { dur: 4, text: '虚线标出缺少的 1 到 3。并集有两步路却没有直达，不传递。' },
];
function Scene() {
  const t = useTime();
  const merge = glide(t, 3, 1.8);
  const missing = glide(t, 6, 1);
  return <Stage width={width} height={height}>
    {['R', 'S'].map((name, k) => {
      const y = mix(75 + 150 * k, 161, merge);
      return <g key={name}>
        <Txt x={54} y={y} size={28} opacity={1 - merge}>{name}</Txt>
        <Arrow x1={147 + k * 165} x2={312 + k * 165} y1={y} y2={y} r1={26} r2={26}
          width={4} color={k ? C.inkYellow : C.inkBlue} />
        {[1, 2, 3].map(n => <Node key={n} x={147 + (n - 1) * 165} y={y} label={n} size={28} r={26} />)}
      </g>;
    })}
    <Txt x={56} y={161} size={26} opacity={merge}>R ∪ S</Txt>
    <Arrow x1={147} x2={477} y1={161} y2={161} bend={-150} r1={26} r2={26} dashed p={missing} width={3} color={C.alert} />
    <Txt x={312} y={47} size={28} opacity={missing} color={C.alert}>缺 1 → 3</Txt>
    <circle cx={mix(174, 450, glide(t, 4.7, 1.6))} cy={161} r={7} fill={C.inkBlue}
      opacity={glide(t, 4.6, 0.3) - glide(t, 6.2, 0.3)} />
  </Stage>;
}
function Reverse() {
  const t = useTime();
  return <Stage width={width} height={height}>
    {['a', 'b', 'c'].map((label, i) => <Node key={label} x={76 + i * 204} y={146} label={label} size={31} r={32} />)}
    {['R', 'S'].map((name, i) => {
      const x = 76 + i * 204;
      const forward = glide(t, 0.3 + 1.5 * i, 1.2);
      const back = glide(t, 4 + 2 * (1 - i), 1.3);
      return <g key={name}>
        <Arrow x1={x} x2={x + 204} y1={146} y2={146} bend={-85} r1={32} r2={32} p={forward} width={3} />
        <Txt x={x + 102} y={67} size={29} opacity={forward}>{name}</Txt>
        <Arrow x1={x + 204} x2={x} y1={146} y2={146} bend={-85} r1={32} r2={32} p={back} width={3} color={C.inkBlue} />
        <Txt x={x + 102} y={221} size={29} opacity={back} color={C.inkBlue}>{name}⁻¹</Txt>
      </g>;
    })}
    <Txt x={280} y={271} size={28} opacity={glide(t, 7.5, 0.7)}>(S ∘ R)⁻¹ = R⁻¹ ∘ S⁻¹</Txt>
  </Stage>;
}

export const variants = {
  union: { width, height, Scene: Union, captions: [
    { dur: 4, text: "若去程属于 R，R 的对称性就保证返程也在 R。两条边一起进入并集。" },
    { dur: 4, text: "若去程属于 S，同样能在 S 里找到返程。" },
    { dur: 2.5, text: "并集中的每条边至少来自一边，因此总有返程。" },
  ] },
  loop: intersection('loop', ['任取 a，在两个关系里分别检查自环。', '若两边都自反，两个关系都含有这条自环。', '交集也含有它。对任意 a 都成立，所以交集自反。', '改为两边都反自反，两边都缺的自环也不会进入交集。']),
  return: intersection('return', ['任取交集中的 a → b。它必须同时属于 R 和 S。', '两边各自对称，所以都能推出 b → a。', '返程也在交集里，因此交集对称。', '改为两边都非对称，返程在两边都被禁止，交集也没有返程。']),
  equal: intersection('equal', ['暂设交集有双向箭头，把两个端点分别记作 a、b。', '两条边在两个关系中都存在，分别用反对称性，推出 a 和 b 是同一点。', '交集里的双向箭头也只能是自环，因此交集反对称。']),
  path: intersection('path', ['任取交集中的两步路。每一步都同时出现在 R 和 S。', '在两个关系中分别用传递性，得到相同的直达边。', '直达边属于两边，所以也属于交集。']),
  reverse: { width, height, Scene: Reverse, captions: [
    { dur: 4, text: '去程先走 R，再走 S，中转点是 b。' },
    { dur: 3.5, text: '从 c 返回，先沿 S 的逆走到 b，再沿 R 的逆走到 a。' },
    { dur: 3, text: '右边的关系先走。反过来读回程，也能恢复原来的两步路。' },
  ] },
};
export default { width, height, captions, Scene };

function Union() {
  const t = useTime();
  return <Stage width={width} height={height}>
    {['R', 'S', 'R ∪ S'].map((name,k) => {
      const y = 54 + 95*k;
      return <g key={name}>
        <Txt x={73} y={y} size={27}>{name}</Txt>
        {['a','b','c'].map((v,j) => <Node key={v} x={171+156*j} y={y} label={v} size={27} />)}
        {[0,1].map(j => (j === k || k === 2) && <g key={j}>
          {[false,true].map(back => <Arrow key={String(back)}
            x1={171+156*(j+Number(back))} x2={171+156*(j+Number(!back))}
            y1={y} y2={y} bend={-42} r1={23} r2={23} width={3} color={j ? C.inkYellow : C.inkBlue}
            p={glide(t, 4*j + (k===2 ? 1.7 : 0) + Number(back)*0.85, 0.75)} />)}
        </g>)}
      </g>;
    })}
  </Stage>;
}
