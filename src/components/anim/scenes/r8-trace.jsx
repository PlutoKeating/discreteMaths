import React from 'react';
import { Arrow, C, Node, Stage, Txt, blend, glide, pop, timeline, useTime } from '../kit.jsx';

const width = 580;
const height = 360;

// 每条路线都是顺着覆盖边走的，数组里的点按实际行进顺序给出。
function trace(positions, edges, steps, labels = {}, build = false) {
  const captions = steps.map(({ text, dur = 4 }) => ({ text, dur }));
  const times = timeline(captions).steps;
  const vertices = Object.keys(positions).map(Number);
  const radius = v => labels[v] ? 40 : 29;

  function Scene() {
    const t = useTime();
    const on = i => glide(t, times[i].start, 0.45) *
      (i === steps.length - 1 ? 1 : 1 - glide(t, times[i + 1].start - 0.2, 0.6));
    const line = (a, b, p, color, weight, key) => (
      <Arrow key={key} x1={positions[a][0]} y1={positions[a][1]} x2={positions[b][0]} y2={positions[b][1]}
        r1={radius(a)} r2={radius(b)} head={false} color={color} p={p} width={weight} />
    );
    return (
      <Stage width={width} height={height}>
        {!build && edges.map(([a, b], j) => line(a, b, glide(t, j * 0.09, 0.55), C.gray, 2.4, j))}
        {steps.map(({ paths = [] }, i) => (
          <g key={i} opacity={build ? 1 : on(i)}>
            {paths.map((path, j) => path.slice(1).map((b, k) =>
              line(path[k], b, glide(t, times[i].start + 0.6 + 0.6 * k + j * 0.15, 0.7),
                build ? blend(C.gray, C.inkBlue, on(i)) : C.inkBlue, 4, `${j}-${k}`)))}
          </g>
        ))}
        {vertices.map((v, k) => {
          const [x, y] = positions[v];
          let fill = C.surface;
          steps.forEach(({ focus, answer = [] }, i) => {
            if (focus.includes(v)) fill = blend(fill, C.blue, on(i));
            if (answer.includes(v)) fill = blend(fill, C.yellow, on(i) * glide(t, times[i].start + 1.8, 0.6));
          });
          return <Node key={v} x={x} y={y} r={radius(v)} label={labels[v] || v} size={24} fill={fill} scale={pop(t, k * 0.06)} />;
        })}
        {steps.map(({ title, result }, i) => {
          const start = times[i].start;
          const y = 180 + (i - (steps.length - 1) / 2) * 82;
          return (
            <g key={i} transform={`translate(449 ${y})`}>
              <Txt x={0} y={-19} size={24} color={C.gray} opacity={glide(t, start, 0.5)}>{title}</Txt>
              <Txt x={0} y={16} size={25} weight={550} color={C.inkBlue} opacity={glide(t, start + 1.8, 0.6)}>{result}</Txt>
            </g>
          );
        })}
      </Stage>
    );
  }
  return { width, height, captions, Scene };
}

const exam = { 1: [204, 318], 5: [120, 226], 13: [288, 226], 10: [43, 134], 65: [204, 134], 650: [120, 42] };
const covers = [[1, 5], [1, 13], [5, 10], [5, 65], [13, 65], [10, 650], [65, 650]];
const diamond = { 1: [160, 306], 2: [58, 180], 3: [262, 180], 6: [160, 54] };
const sides = [[1, 2], [1, 3], [2, 6], [3, 6]];

export const variants = {
  bounds: trace({ 1: [160, 318], 2: [58, 226], 3: [262, 226], 6: [160, 134], 12: [160, 42] },
    sides.concat([[6, 12]]), [
      { focus: [2, 3], paths: [[2, 1], [3, 1]], answer: [1], title: '2 和 3 向下', result: '下界只有 1',
        text: '在整除图里，从 2 和 3 向下找共同因数。只有 1，它就是最大下界。' },
      { focus: [2, 3], paths: [[2, 6, 12], [3, 6]], answer: [6, 12], title: '2 和 3 向上', result: '上界有 6、12',
        text: '沿线向上，两边都能到 6，再往上都能到 12。两个上界都在子集外。' },
      { focus: [6, 12], paths: [[6, 12]], answer: [6], title: '比较两个上界', result: '最小上界是 6',
        text: '6 能走到 12，所以 6 在全部上界之下。' },
    ]),
  missing: trace({ 1: [155, 295], 2: [60, 88], 3: [250, 88] }, [[1, 2], [1, 3]], [
    { focus: [1, 2], paths: [[1, 2]], answer: [1, 2], title: '1 和 2 可比', result: 'GLB = 1，LUB = 2',
      text: '集合中只有 1、2、3。1 整除 2，这对点直接取较小的 1 和较大的 2。' },
    { focus: [2, 3], paths: [[2, 1], [3, 1]], answer: [1], title: '2 和 3 向下', result: '最大下界是 1',
      text: '2 和 3 向下都能到 1，它们有最大下界。' },
    { focus: [2, 3], title: '2 和 3 向上', result: '没有公共上界',
      text: '向上都无路可走。2 和 3 互不整除，集合里也没有它们的公倍数，所以不是格。' },
  ]),
  failure: trace({ 1: [151, 303], 2: [62, 175], 3: [240, 175], 12: [62, 48], 18: [240, 48] },
    [[1, 2], [1, 3], [2, 12], [3, 12], [2, 18], [3, 18]], [
      { focus: [2, 3], paths: [[2, 12], [3, 12]], answer: [12], title: '2 和 3 都能到', result: '12 是上界',
        text: '只看 {1, 2, 3, 12, 18} 的整除关系。12 是 2 和 3 的公倍数。' },
      { focus: [2, 3], paths: [[2, 18], [3, 18]], answer: [12, 18], title: '另一个上界', result: '18 也是上界',
        text: '18 同样是公倍数。6 不在集合中，不能把它补进图里。' },
      { focus: [12, 18], title: '12 和 18 不可比', result: '没有最小上界',
        text: '12 和 18 互不整除。两个上界都是极小上界，却没有一个是最小上界，所以不是格。' },
    ]),
  power: trace(diamond, sides, [
    { focus: [2, 3], title: '按包含关系比较', result: '两个单元素集不可比',
      text: '从空集分别加入 p 或 q。两个单元素集都没有包含对方，所以不是全序。' },
    { focus: [2, 3], paths: [[2, 1], [3, 1]], answer: [1], title: '向下取交集', result: '最大下界是 ∅',
      text: '两边都包含空集。它是这对集合的交集，也是最大下界。' },
    { focus: [2, 3], paths: [[2, 6], [3, 6]], answer: [6], title: '向上取并集', result: '最小上界是 {p,q}',
      text: '并集是最小上界。其他点对都可比，直接取两端，所以这个幂集是格。' },
  ], { 1: '∅', 2: '{p}', 3: '{q}', 6: '{p,q}' }),
  draw: trace(exam, covers, [
    { focus: [1], paths: [[1, 5], [1, 13]], title: '从 1 出发', result: '只连 5、13',
      text: '每个数都是 1 的倍数。只有 5 和 13 与 1 之间插不进第三个点。' },
    { focus: [5, 13], paths: [[5, 10], [5, 65], [13, 65]], title: '再往上一层', result: '65 覆盖 5 和 13',
      text: '5 向上连 10 和 65。13 不能整除 10，只向上连 65。' },
    { focus: [10, 65], paths: [[10, 650], [65, 650]], title: '接到 650', result: '共 7 条覆盖边',
      text: '10 和 65 都连到 650。5 能经 10 到 650，省掉 5 与 650 的直连线。' },
  ], {}, true),
  subset: trace(exam, covers, [
    { focus: [5, 10, 13], paths: [[10, 5]], answer: [5, 13], title: 'b)  5、10、13', result: '极小元 5、13',
      text: '只看蓝色子集。10 下方有 5，排除 10。1 不在子集内，5 和 13 都是极小元。' },
    { focus: [5, 10, 65], paths: [[5, 10], [5, 65]], answer: [10, 65], title: 'c)  5、10、65', result: '没有最大元',
      text: '换成 5、10、65。10 和 65 不可比，谁也压不住另一方。650 不在子集里。' },
  ]),
  lattice: trace(exam, covers, [
    { focus: [5, 13], paths: [[5, 1], [13, 1], [5, 65], [13, 65]], answer: [1, 65], title: '5 和 13', result: 'GLB = 1，LUB = 65',
      text: '5 与 13 不可比，已经排除了全序。向下汇合在 1，向上最先汇合在 65。' },
    { focus: [10, 13], paths: [[10, 5, 1], [13, 1], [10, 650], [13, 65, 650]], answer: [1, 650], title: '10 和 13', result: 'GLB = 1，LUB = 650',
      text: '10 和 13 的最小公倍数 130 不在图中。图中共同上界只有 650。' },
    { focus: [10, 65], paths: [[10, 5], [65, 5], [10, 650], [65, 650]], answer: [5, 650], title: '10 和 65', result: 'GLB = 5，LUB = 650',
      text: '第三对也有最大下界和最小上界。其余点对都可比，取两端即可，所以是格。' },
  ]),
};
const { captions, Scene } = variants.power;
export default { width, height, captions, Scene };
