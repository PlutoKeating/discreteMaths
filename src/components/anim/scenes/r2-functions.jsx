import React from 'react';
import { Arrow, Box, C, Node, Roll, Stage, Txt, blend, glide, mix, useTime } from '../kit.jsx';

const width = 560;
const height = 314;
const steps = (...lines) => lines.map(text => ({ dur: 3, text }));

function Sets() {
  const t = useTime();
  const select = glide(t, 3, 1);
  const mark = glide(t, 0.4, 1);
  const empty = glide(t, 6, 1);
  return (
    <Stage width={width} height={height}>
      <Box x={34} y={22} w={265} h={125} fill={C.beige} />
      <Txt x={65} y={52} size={26}>A</Txt>
      <Box x={103} y={50} w={72} h={72} fill={C.blue} stroke={C.inkBlue} opacity={select} />
      <Node x={139} y={86} label="1" size={28} r={24} fill={blend(C.surface, C.yellow, mark)} />
      <Node x={231} y={86} label="2" size={28} r={24} />
      <Txt x={415} y={51} size={30} opacity={mark}>1 ∈ A</Txt>
      <Txt x={415} y={111} size={30} opacity={select}>{'{1} ⊆ A'}</Txt>
      <g transform={`translate(0 ${(1 - empty) * 30})`} opacity={empty}>
        <Box x={40} y={175} w={185} h={74} />
        <Box x={335} y={175} w={185} h={74} />
        <Box x={393} y={190} w={69} h={44} fill={C.blue} stroke={C.inkBlue} opacity={glide(t, 8, 1)} />
        <Txt x={132} y={280} size={26}>|∅| = 0</Txt>
        <Txt x={428} y={280} size={26} opacity={glide(t, 8, 1)}>{'|{∅}| = 1'}</Txt>
      </g>
    </Stage>
  );
}

function arrows(targets, count, conclusion) {
  const row = (i, n) => 147 + (i - (n - 1) / 2) * 72;
  function Scene() {
    const t = useTime();
    return (
      <Stage width={width} height={height}>
        <Txt x={112} y={24} size={24}>定义域 A</Txt>
        <Txt x={363} y={24} size={24}>余域 B</Txt>
        <Txt x={489} y={24} size={23}>原像数</Txt>
        {targets.map((to, i) => (
          <g key={i}>
            <Node x={112} y={row(i, targets.length)} label={'abc'[i]} size={26} r={24} />
            <Arrow x1={112} y1={row(i, targets.length)} x2={363} y2={row(to, count)}
              r1={25} r2={25} p={glide(t, i * 1.1 + 0.2, 1)} width={3} color={C.inkBlue} />
          </g>
        ))}
        {Array.from({ length: count }, (_, j) => {
          const hits = targets.flatMap((to, i) => to === j ? [glide(t, i * 1.1 + 1, 0.45)] : []);
          const y = row(j, count);
          return (
            <g key={j}>
              <Node x={363} y={y} label={j + 1} size={26} r={24}
                fill={blend(blend(C.surface, C.blue, hits[0] ?? 0), C.yellow, hits[1] ?? 0)} />
              <Roll x={489} y={y} from={hits.length === 2 ? 1 : 0} to={hits.length}
                opacity={glide(t, 3.6, 0.6)} p={glide(t, 3.6, 0.6)} size={28} />
            </g>
          );
        })}
        <Txt x={280} y={278} size={25} opacity={glide(t, 4, 0.7)}>{conclusion}</Txt>
      </Stage>
    );
  }
  return { width, height, Scene, captions: steps('看左边，每个输入都恰好发出一支箭头。', '看右边，着色的点组成值域。数一数每个点有几个原像。', conclusion) };
}

function Even() {
  const t = useTime();
  const cut = glide(t, 3, 1.5);
  const back = glide(t, 6, 1.5);
  return (
    <Stage width={width} height={height}>
      <Txt x={88} y={32} size={26}>ℤ</Txt>
      <Roll x={428} y={32} size={26} from="ℤ" to="2ℤ" p={cut} />
      <Txt x={256} y={32} size={26}>x ↦ 2x</Txt>
      {[-1, 0, 1].map((x, i) => {
        const y = 80 + i * 77;
        return <g key={x}>
          <Node x={88} y={y} r={22} size={24} label={x} />
          <Node x={428} y={y} r={22} size={24} label={2 * x} fill={C.blue} />
          <Arrow x1={88} y1={y} x2={428} y2={y} r1={24} r2={24} p={glide(t, 0.4 * i, 0.8)} />
          <Arrow x1={428} y1={y} x2={88} y2={y} r1={24} r2={24} bend={-48} color={C.inkBlue} p={back} />
        </g>;
      })}
      {[-1, 1].map(v => <Node key={v} x={476 + cut * 48} y={157 + v * 38.5} label={v}
        size={24} r={20} fill={C.peach} opacity={1 - cut} />)}
      <Txt x={280} y={288} size={24} opacity={back}>2x ↦ x</Txt>
    </Stage>
  );
}

function Calculate({ example = false }) {
  const t = useTime();
  const move = glide(t, 3, 1.3);
  const sum = glide(t, 6, 1.5);
  const product = glide(t, 9, 1);
  return (
    <Stage width={width} height={height}>
      <Txt x={280} y={32} size={26}>{example ? 'f(x) = x² + 5，g(x) = 3x² + 5' : 'x = 1，f(x) = x + 1，g(x) = 3x + 1'}</Txt>
      <Txt x={80} y={106} size={25}>g ∘ f</Txt>
      <Box x={148} y={76} w={182} h={60} fill={C.blue} />
      <Txt x={239} y={106} size={26} opacity={1 - move}>f(x)</Txt>
      <Txt x={mix(239, 425, move)} y={106} size={26} opacity={move}>{example ? 'x² + 5' : '2'}</Txt>
      <Txt x={425} y={106} size={26} opacity={1 - move}>g</Txt>
      <Txt x={239} y={106} size={26} opacity={move}>{example ? 'x² + 5' : '2'}</Txt>
      <Arrow x1={334} y1={106} x2={349} y2={106} p={move} />
      <Txt x={365} y={106} size={26} opacity={move}>g(</Txt>
      <Txt x={485} y={106} size={26} opacity={move}>)</Txt>
      <Txt x={280} y={163} size={26} opacity={glide(t, 4.4, 0.6)}>{example ? '3(x² + 5)² + 5 = 3x⁴ + 30x² + 80' : 'g(2) = 3 × 2 + 1 = 7'}</Txt>
      <g transform={`translate(0 ${(1 - sum) * 26})`} opacity={sum}>
        <Txt x={80} y={225} size={25}>f + g</Txt>
        <Txt x={327} y={225} size={25}>{example ? '(x² + 5) + (3x² + 5)' : '2 + 4 = 6'}</Txt>
      </g>
      <Txt x={280} y={279} size={26} opacity={product}>{example ? '= 4x² + 10' : '(f · g)(1) = 2 × 4 = 8'}</Txt>
    </Stage>
  );
}

function Branches() {
  const t = useTime();
  const left = glide(t, 3, 1.2);
  const right = glide(t, 6, 1.2);
  const y = 1 + glide(t, 1, 1.5) - 2 * glide(t, 8, 1.8);
  return (
    <Stage width={width} height={height}>
      <Arrow x1={26} y1={240} x2={535} y2={240} />
      <Arrow x1={280} y1={265} x2={280} y2={18} />
      <Txt x={536} y={265} size={23}>x</Txt>
      <Txt x={304} y={24} size={23}>y</Txt>
      <line x1={28} x2={532} y1={240 - y * 45} y2={240 - y * 45} stroke={C.inkBlue} strokeDasharray="6 5" strokeWidth={3} />
      {[-1, 1].map(sign => (
        <g key={sign} opacity={sign < 0 ? 1 - left + right : 1 - right}>
          <path d={`M280 240 l${sign * 243} -121.5`} fill="none" stroke={C.text} strokeWidth={4} />
          <circle cx={280 + sign * 90 * y} cy={240 - 45 * y} r={8} fill={C.alert} />
          <Txt x={280 + sign * 138} y={72} size={27}>{sign < 0 ? 'x = −2y' : 'x = 2y'}</Txt>
        </g>
      ))}
      <Txt x={280} y={286} size={25}>y ≥ 0</Txt>
    </Stage>
  );
}

function Range() {
  const t = useTime();
  const y = -1 + glide(t, 2, 1.8) + 2 * glide(t, 5, 2.5);
  const cy = 195 - 45 * y;
  return (
    <Stage width={width} height={height}>
      <Arrow x1={26} y1={195} x2={535} y2={195} />
      <Arrow x1={280} y1={265} x2={280} y2={18} />
      <Txt x={532} y={218} size={23}>x</Txt>
      <Txt x={303} y={24} size={23}>y</Txt>
      <path d="M37 73.5 L280 195 L523 73.5" stroke={C.text} strokeWidth={4} fill="none" />
      <line x1={28} x2={532} y1={cy} y2={cy} stroke={C.inkBlue} strokeDasharray="6 5" strokeWidth={3} />
      <path d="M280 195 V30" pathLength={1} strokeDasharray={`${glide(t, 4, 3)} 1`} stroke={C.inkBlue} strokeWidth={7} />
      <Txt x={124} y={30} size={24}>y = {y.toFixed(1)}</Txt>
      {[-1, 1].map(sign => <circle key={sign} cx={280 + sign * 90 * y} cy={cy} r={8} fill={C.alert} opacity={glide(t, 3.7, 0.2)} />)}
      <Txt x={280} y={282} size={26} opacity={glide(t, 5, 1)}>h(2y) = y     (y ≥ 0)</Txt>
    </Stage>
  );
}

const captions = steps('数字 1 是集合 A 的一个成员。', '把 1 单独圈起来，就得到 A 的真子集。', '左边的空盒没有成员。右边放入一个空盒。', '右边这个集合有一个成员，这个成员恰好是空集。');
export default { width, height, captions, Scene: Sets };
export const variants = {
  monotone: { width, height, Scene: Monotone, captions: steps("移动水平线。左图输入越大，输出越大。", "右图输入越大，输出越小。两图的水平线各只有一个交点。", "一般地，两个输入若有大小之分，严格单调就保证输出不同，所以是单射。") },
  injective: arrows([0, 2], 3, '至多一支，单射。2 没有原像，不满射。'),
  surjective: arrows([0, 0, 1], 2, '至少一支，满射。1 有两个原像，不单射。'),
  bijective: arrows([1, 0, 2], 3, '每点恰好一支，既单又满。'),
  even: { width, height, Scene: Even, captions: steps('取几个整数看。输出全是偶数，1 没有原像。', '从余域中去掉全部奇数，只留偶数。', '箭头可以掉头了。每个偶数恰好来自它的一半。') },
  arithmetic: { width, height, Scene: Calculate, captions: steps('把 1 代入，先得到 f(1) = 2。', '复合把这个 2 送进 g，得到 7。', '求和时两个函数都接收 1，结果相加。', '求积也让两个函数都接收 1，结果相乘。') },
  example: { width, height, Scene: () => <Calculate example />, captions: steps('先找内层 f 的输出。', '把整个输出放进 g，再平方、乘 3、加 5。', '求和时，两个函数用同一个 x。', '平方项和常数项各自合并。') },
  range: { width, height, Scene: Range, captions: steps('负数对应的水平线碰不到图像。', '水平线升到零，第一次碰到图像。零也在值域中。', '任取非负的 y，输入 2y 就能得到它。值域是全部非负实数。') },
  branches: { width, height, Scene: Branches, captions: steps('水平线在正高度有两个交点，两个输入互为相反数。', '只留非负输入，每个非负目标恰好对应一个输入。', '也可以只留非正输入，这时取左边的交点。', '水平线落到零，两个方案都必须保留原点。') },
};

function Monotone() {
  const t = useTime();
  const y = 186 - 116 * glide(t, 0.6, 3) + 116 * glide(t, 4.5, 3);
  return <Stage width={width} height={height}>
    {[-1, 1].map((s, i) => <g key={s} transform={`translate(${140 + 280*i} 125)`}>
      <Arrow x1={-115} y1={0} x2={115} y2={0} />
      <Arrow x1={0} y1={102} x2={0} y2={-102} />
      <path d={`M-90 ${-90*s} L90 ${90*s}`} stroke={C.text} strokeWidth={4} />
      <line x1={-110} x2={110} y1={y-125} y2={y-125} stroke={C.inkBlue} strokeDasharray="7 4" strokeWidth={3} />
      <circle cx={s*(y-125)} cy={y-125} r={8} fill={C.alert} />
      <Txt x={0} y={144} size={26}>{i ? '严格递减' : '严格递增'}</Txt>
    </g>)}
  </Stage>;
}
