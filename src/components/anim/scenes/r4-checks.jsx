import React from 'react';
import { Box, C, Stage, Txt, blend, glide, useTime } from '../kit.jsx';

// 两位编号 ij 指向第 i 行第 j 列，行列均从 1 起算。每一步同步照亮证据和对应判断。
function scan(rows, steps, labels = rows.map((_, i) => i + 1)) {
  const width = 560;
  const height = 300;
  const size = Math.min(64, 240 / rows.length);
  const offset = (240 - size * rows.length) / 2;
  const captions = steps.map(([, , text]) => ({ dur: 3.2, text }));
  function Scene() {
    const t = useTime();
    const enter = (k, delay = 0) => glide(t, k * 3.2 + delay, 0.52);
    const active = (k, delay) => enter(k, delay) - enter(k + 1);
    const line = 250 / steps.length;
    return (
      <Stage width={width} height={height}>
        <g transform={`translate(${44 + offset} ${44 + offset})`}>
          {labels.map((v, i) => <g key={i}>
            <Txt x={size * (i + 0.5)} y={-21} size={24} color={C.inkBlue}>{v}</Txt>
            <Txt x={-23} y={size * (i + 0.5)} size={24} color={C.inkBlue}>{v}</Txt>
          </g>)}
          {rows.map((row, i) => [...row].map((v, j) => {
            const key = (i + 1) * 10 + j + 1;
            const p = Math.max(...steps.map(([cells], k) => {
              const index = cells.indexOf(key);
              return index < 0 ? 0 : active(k, index * 0.32);
            }));
            return <g key={key} transform={`translate(${j * size} ${i * size})`}>
              <Box x={2} y={2} w={size - 4} h={size - 4} r={8}
                fill={blend(C.surface, v === '1' ? C.blue : C.yellow, p)} stroke={blend(C.line, C.inkBlue, p)} />
              <Txt x={size / 2} y={size / 2} size={31} weight={520} color={v === '1' ? C.text : blend(C.gray, C.text, p)}>{v}</Txt>
            </g>;
          }))}
        </g>
        {steps.map(([, label], k) => {
          const p = enter(k, 0.45);
          const y = 30 + (k + 0.5) * line;
          return <g key={k} opacity={p}>
            <Box x={302} y={y - 23} w={246} h={46} fill={C.beige} stroke="none" opacity={active(k)} />
            <Txt x={425 + (1 - p) * 14} y={y} size={24}>{label}</Txt>
          </g>;
        })}
      </Stage>
    );
  }
  return { width, height, captions, Scene };
}

const diagonal = [11, 22, 33];
const reflexive = scan(['110', '010', '001'], [
  [diagonal, '1 → 1，2 → 2，3 → 3', '沿主对角线逐格看，每个点都有自环。'],
  [[12], '1 → 2 不影响自反', '对角线外允许有别的 1，自反只要求每个点都能回到自己。'],
]);
const irreflexive = scan(['010', '001', '000'], [
  [diagonal, '自环数为 0', '对角线三个 0 分别排除了三个自环。'],
  [[12, 23], '仍可有 1 → 2 → 3', '只要没有自环就反自反，不同点之间仍可相连。'],
]);
const symmetric = scan(['010', '101', '010'], [
  [[12, 21], '1 ↔ 2', '从第 1 行第 2 列的 1 出发，检查镜像位置也是 1。'],
  [[23, 32], '2 ↔ 3', '另一对箭头也有去有回。'],
  [[13, 31], '1、3 两边都为 0', '剩下的一对镜像格全为 0，也相等。对称成立。'],
]);
const antisymmetric = scan(['110', '011', '001'], [
  [[12, 21], '1 → 2，不能返回', '不同点之间有去就不能有回。'],
  [[23, 32, 13, 31], '其余各对也无双向', '检查剩下两对，镜像格从未同时为 1。'],
  [diagonal, '允许自环', '自环的两端是同一点，符合反对称。'],
]);
const asymmetric = scan(['010', '001', '000'], [
  [[12, 21, 23, 32], '每条边都没有回程', '把每个 1 的行列交换，找到的都是 0。'],
  [diagonal, '自环也不允许', '自环本身就是自己的回程。这里没有自环，非对称成立。'],
]);
const transitive = scan(['011', '001', '000'], [
  [[12, 23], '1 → 2 → 3', '第一条边的列号 2 与第二条边的行号 2 相同，能接上。'],
  [[12, 23, 13], '直达 1 → 3 已有', '从第一条边取行号 1，从第二条边取列号 3，交点是 1。'],
  [[31, 32, 33], '3 没有下一步', '第 3 行全为 0。刚才是唯一的两步路，传递成立。'],
]);
const mapping = scan(['010', '010', '100'], [
  [[11, 12, 13], '1 的输出为 2', '只数第 1 行的 1，恰好一个。'],
  [[21, 22, 23], '2 的输出也为 2', '两行都指向 2 也可以，函数允许不同输入共用一个输出。'],
  [[31, 32, 33], '3 的输出为 1', '最后一行也只有一个 1，所以这是函数。'],
]);

const pairs = scan(['01000', '00100', '11000', '00001', '00010'], [
  [[11, 22, 33, 44, 55], '反自反，非自反', '把六个有序对写入矩阵。主对角线全为 0，等价关系和偏序都不成立。'],
  [[12, 21], '1 → 2 缺回程', '第 2 行第 1 列为 0，否定对称。'],
  [[23, 32], '2 ↔ 3', '不同点之间有来回，否定反对称。'],
  [[23, 32, 22], '缺 2 → 2', '2 经 3 能到 2，却没有自环，否定传递。'],
  [[31, 32], '3 有两个输出', '第 3 行有两个 1，否定函数。'],
]);
const friends = scan(['110', '110', '001'], [
  [[11, 22, 33], '每人都与自己同组', '用甲乙朋友集合相同、丙不同的例子。每个人的集合都等于自身。'],
  [[12, 21], '甲 ↔ 乙', '甲乙不同却能来回，所以没有反对称，也不能构成偏序。'],
  [[11, 12], '甲有两个输出', '甲同时指向甲和乙，函数不成立。'],
  [[11, 12, 21, 22, 33], '同组内全部相连', '同组内任意两步都有直达，且每条边有回程。若人人各自一组，就只剩对角线。'],
], ['甲', '乙', '丙']);
const integers = [-1, 1, 2, 4, 16];
const square = scan(integers.map(x => integers.map(y => Number(x * x >= y)).join('')), [
  [[11, 22, 33, 44, 55], '整数满足 x² ≥ x', '只画五个整数的局部矩阵。一般地，整数 x 满足 x(x−1) ≥ 0，所以自反。'],
  [[32, 23], '2 → 1 缺回程', '2 的平方是 4，1 的平方是 1。前者够大，后者小于 2，所以不对称。'],
  [[12, 21], '−1 ↔ 1', '两个不同整数的平方都是 1，能来回，违反反对称。'],
  [[34, 45, 35], '2 → 4 → 16', '2 和 4 的平方依次是 4 和 16。但 4 小于 16，缺少 2 到 16 的直达。'],
  [[32, 34], '2 至少有两个输出', '2 指向 1，也指向 4，排除函数。缺少传递性已经排除了等价关系和偏序。'],
], integers);

const identity = scan(["100", "010", "001"], [
  [diagonal, "只有三个自环", "每个点只连自己，能接上的两步路也都回到自己，所以自反且传递。"],
  [[12, 21, 13, 31, 23, 32], "镜像位置全是 0", "每个自环本身就是返程，不同点之间没有来回，对称和反对称同时成立。"],
  [diagonal, "既是偏序也是等价", "这就是相等关系。它既能作为偏序，也把每个点分成单独一类。"],
]);

export const variants = { identity, reflexive, irreflexive, symmetric, antisymmetric, asymmetric, transitive, mapping, pairs, friends, square };
const { width, height, captions, Scene } = pairs;
export default { width, height, captions, Scene };
