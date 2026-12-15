// R4 第 3 节「计数」，取 n = 3：关系 = 一张 3×3 的 0-1 矩阵。对角线 3 格依次染蓝，
// 其余 6 格两两配对：(j,i) 从 (i,j) 里沿镜像方向滑出来。随后逐个性质：格子里的「填法数」滚动更新，
// 右侧的乘积公式与「逐个枚举 512 个关系」的验证数一起滚动。验证数由下面的穷举实时算出。
import React from 'react';
import { Box, C, Roll, Stage, Txt, blend, glide, pop, prog, timeline, useTime } from '../kit.jsx';

const N = 3;
const idx = [0, 1, 2];
const PAIRS = idx.flatMap((i) => idx.filter((j) => j > i).map((j) => [i, j]));

// 穷举全部 2^(n²) 个关系
const ALL = Array.from({ length: 2 ** (N * N) }, (_, m) => idx.map((i) => idx.map((j) => (m >> (i * N + j)) & 1)));
const isRefl = (M) => idx.every((i) => M[i][i]);
const isSym = (M) => PAIRS.every(([i, j]) => M[i][j] === M[j][i]);
const isAnti = (M) => PAIRS.every(([i, j]) => !(M[i][j] && M[j][i]));
const isAsym = (M) => isAnti(M) && idx.every((i) => !M[i][i]);
const PROPS = [
  { name: '无要求', diag: 2, pair: 4, opts: '00 01 10 11', test: () => true, why: '每格随便填' },
  { name: '自反', diag: 1, pair: 4, opts: '00 01 10 11', test: isRefl, why: '对角线必须全是 1' },
  { name: '对称', diag: 2, pair: 2, opts: '00 11', test: isSym, why: '每对两格必须相同' },
  { name: '反对称', diag: 2, pair: 3, opts: '00 01 10', test: isAnti, why: '每对不能同为 1' },
  { name: '非对称', diag: 1, pair: 3, opts: '00 01 10', test: isAsym, why: '反对称，且对角线全是 0' },
].map((p) => ({ ...p, count: ALL.filter(p.test).length, formula: p.diag ** N * p.pair ** PAIRS.length }));

const SUP = { 1: '¹', 2: '²', 3: '³' };
const INTRO = 5.0;
const EACH = 4.2;
const CAPTIONS = [
  { dur: INTRO, text: 'n = 3：一个关系就是一张 3×3 的 0-1 矩阵。对角线 3 格（蓝）单独填，其余 6 格按 (i,j)、(j,i) 配成 3 对（黄）一起填。' },
  ...PROPS.map((p) => ({
    dur: EACH,
    text: `${p.name}：${p.why}。对角线每格 ${p.diag} 种，每对 ${p.pair} 种（${p.opts.split(' ').join('、')}），共 ${p.diag}${SUP[N]} · ${p.pair}${SUP[PAIRS.length]} = ${p.formula} 个。`,
  })),
  { dur: 4.2, text: `一般地，对角线 n 格、配对 n(n−1)/2 对，把每类格子的填法数相乘：例如对称的关系有 2ⁿ · 2^(n(n−1)/2) 个。` },
];
const T = timeline(CAPTIONS).steps;
const propAt = PROPS.map((_, k) => T[k + 1].start);

const MX = 46;
const MY = 76;
const CELL = 66;
const cellC = (i, j) => [MX + j * CELL + CELL / 2, MY + i * CELL + CELL / 2];
const RX = 300;

// 第 k 个性质已开始后的状态：返回 [前一个, 当前, 滚动进度]
function stage(t, stagger = 0) {
  let k = -1;
  propAt.forEach((s, n) => {
    if (t >= s + stagger) k = n;
  });
  if (k < 0) return [null, null, 0];
  return [k > 0 ? PROPS[k - 1] : null, PROPS[k], prog(t, propAt[k] + stagger, 0.45)];
}

function R({ x, y, t, get, stagger = 0, size = 24, weight = 500, color = C.text, anchor = 'middle' }) {
  const [a, b, p] = stage(t, stagger);
  if (!b) return null;
  return <Roll x={x} y={y} from={a ? String(get(a)) : String(get(b))} to={String(get(b))} p={a ? p : 1} size={size} weight={weight} color={color} anchor={anchor} opacity={a ? 1 : p} />;
}

function Scene() {
  const t = useTime();
  const diagOn = (i) => prog(t, 0.5 + i * 0.35, 0.4);
  const pairOn = (k) => glide(t, 1.9 + k * 0.5, 0.8);
  const show = prog(t, propAt[0], 0.5);

  return (
    <Stage width={640} height={340}>
      <Box x={MX} y={MY} w={CELL * N} h={CELL * N} r={12} fill="none" />
      {idx.map((i) => {
        const [x, y] = cellC(i, i);
        return (
          <g key={`d${i}`}>
            <Box x={x - CELL / 2 + 4} y={y - CELL / 2 + 4} w={CELL - 8} h={CELL - 8} r={10} fill={C.blue} stroke="none" scale={pop(t, 0.5 + i * 0.35)} />
            <Txt x={x} y={y} size={22} color={C.gray} opacity={diagOn(i) * (1 - show)}>
              ?
            </Txt>
            <R x={x} y={y + 1} t={t} get={(p) => p.diag} stagger={i * 0.12} />
          </g>
        );
      })}
      {PAIRS.map(([i, j], k) => {
        const [x1, y1] = cellC(i, j);
        const [x2, y2] = cellC(j, i);
        const p = pairOn(k);
        // 下三角格从它的搭档格里沿镜像方向滑出来
        const bx = x1 + (x2 - x1) * p;
        const by = y1 + (y2 - y1) * p;
        return (
          <g key={`p${k}`}>
            <Box x={bx - CELL / 2 + 4} y={by - CELL / 2 + 4} w={CELL - 8} h={CELL - 8} r={10} fill={blend(C.yellow, C.neutral, show * 0.6)} stroke="none" opacity={p > 0 ? 1 : 0} />
            <Box x={x1 - CELL / 2 + 4} y={y1 - CELL / 2 + 4} w={CELL - 8} h={CELL - 8} r={10} fill={C.yellow} stroke="none" scale={pop(t, 1.5 + k * 0.5)} />
            <line x1={x1} y1={y1} x2={bx} y2={by} style={{ stroke: C.inkYellow, strokeWidth: 2, strokeDasharray: '4 4', opacity: 0.7 * p * (1 - show) }} />
            <Txt x={x1} y={y1} size={22} color={C.gray} opacity={p * (1 - show)}>
              ?
            </Txt>
            <Txt x={bx} y={by} size={22} color={C.gray} opacity={p * (1 - show)}>
              ?
            </Txt>
            <R x={x1} y={y1 + 1} t={t} get={(q) => q.pair} stagger={0.4 + k * 0.12} />
          </g>
        );
      })}

      {/* 右侧：性质名、选项、公式、穷举验证 */}
      <g style={{ opacity: show }}>
        <R x={RX} y={92} t={t} get={(p) => p.name} size={28} anchor="start" />
        <Txt x={RX} y={142} size={22} color={C.gray} anchor="start">
          对角线每格
        </Txt>
        <R x={RX + 128} y={142} t={t} get={(p) => p.diag} size={22} weight={500} color={C.inkBlue} stagger={0.1} anchor="start" />
        <Txt x={RX + 150} y={142} size={22} color={C.gray} anchor="start">
          种
        </Txt>
        <Txt x={RX} y={182} size={22} color={C.gray} anchor="start">
          每对
        </Txt>
        <R x={RX + 56} y={182} t={t} get={(p) => p.opts} size={22} weight={400} color={C.inkYellow} stagger={0.5} anchor="start" />
        <R x={RX} y={236} t={t} get={(p) => `${p.diag}${SUP[N]} · ${p.pair}${SUP[PAIRS.length]} = ${p.formula}`} size={28} stagger={0.9} anchor="start" />
        <Txt x={RX} y={290} size={22} color={C.gray} anchor="start">
          {`枚举全部 ${ALL.length} 个：`}
        </Txt>
        <R x={RX + 196} y={290} t={t} get={(p) => p.count} size={22} weight={500} color={C.alert} stagger={1.6} anchor="start" />
        <Txt x={RX + 250} y={290} size={22} color={C.gray} anchor="start">
          个满足
        </Txt>
      </g>
      <Txt x={MX + CELL * 1.5} y={MY + CELL * 3 + 34} size={22} color={C.gray} opacity={prog(t, 0.4, 0.5)}>
        n = 3
      </Txt>
    </Stage>
  );
}

export default { width: 640, height: 340, captions: CAPTIONS, Scene };
