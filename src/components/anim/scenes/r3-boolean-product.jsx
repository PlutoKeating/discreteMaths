// R3 例 3 d)（Test 02 Q2）：M_{R₂∘R₁} = M_{R₁} ⊙ M_{R₂}。对结果的每一格 (i, j)：
// 左矩阵第 i 行（蓝带）与右矩阵第 j 列（黄带）各复制一份滑到下方，列在途中转成横排，与行逐位对齐；
// 逐对相与的结果从下方升起，再或起来汇成一个数，沿弧线飞进结果矩阵的 (i, j) 格。前几格慢放，后面加速。
import React from 'react';
import { Box, C, Stage, Txt, blend, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const A = [[0, 1, 1], [1, 0, 0], [0, 1, 1]]; // M_{R₁}
const B = [[1, 0, 1], [1, 0, 0], [0, 1, 1]]; // M_{R₂}
const N = 3;
const AND = (i, j) => [0, 1, 2].map((k) => A[i][k] & B[k][j]);
const OUT = A.map((_, i) => B[0].map((__, j) => (AND(i, j).some(Boolean) ? 1 : 0)));

const CELL = 44;
const AX = 30;
const BX = 236;
const OX = 452;
const MY = 72;
const cell = (x0, i, j) => [x0 + j * CELL + CELL / 2, MY + i * CELL + CELL / 2];
const SLOT_X = (k) => BX + k * CELL + CELL / 2;
const ROW_Y = 262;
const COL_Y = 304;
const AND_Y = 348;
const OR_X = 560;

// 每一格的节奏：detailed 慢放，其余加速
const ORDER = [];
for (let i = 0; i < N; i += 1) for (let j = 0; j < N; j += 1) ORDER.push([i, j]);
const SLOW = new Set(['0,0', '0,1', '1,1']);
const vec = (v) => `(${v.join(',')})`;
const col = (j) => B.map((r) => r[j]);
const INTRO = 3.4;
const durOf = ([i, j]) => (SLOW.has(`${i},${j}`) ? 4.2 : 1.5);
const startOf = [];
{
  let s = INTRO;
  ORDER.forEach((c) => {
    startOf.push(s);
    s += durOf(c);
  });
}
// 字幕：慢放格各一段，相邻的快进格合并
const CAPTIONS = [{ dur: INTRO, text: '算 R₂ ∘ R₁（先走 R₁）：R₁ 的矩阵放左边出行，R₂ 的矩阵放右边出列。' }];
{
  let k = 0;
  while (k < ORDER.length) {
    const [i, j] = ORDER[k];
    if (SLOW.has(`${i},${j}`)) {
      const and = AND(i, j);
      CAPTIONS.push({
        dur: durOf(ORDER[k]),
        text: `第 ${i + 1} 行第 ${j + 1} 列：R₁ 第 ${i + 1} 行 ${vec(A[i])} 对齐 R₂ 第 ${j + 1} 列 ${vec(col(j))}，逐对相与得 ${vec(and)}，${
          OUT[i][j] ? '有一个 1，或起来是 1。' : `全是 0，或起来是 0：${i + 1} 经任何中转站都到不了 ${j + 1}。`
        }`,
      });
      k += 1;
    } else {
      const run = [];
      while (k < ORDER.length && !SLOW.has(ORDER[k].join())) run.push(ORDER[(k += 1) - 1]);
      const last = k === ORDER.length;
      CAPTIONS.push({
        dur: run.reduce((s, c) => s + durOf(c), 0) + (last ? 4.2 : 0),
        text: last ? '剩下几格照做。结果和例 3 d) 一致；把两个矩阵左右放反，算出的是 R₁ ∘ R₂，答案不同。' : `${run.map(([a, b]) => `(${a + 1},${b + 1})`).join('、')} 同样算，结果都是 ${run.map(([a, b]) => OUT[a][b]).join('、')}。`,
      });
    }
  }
}

function Matrix({ x0, M, label, t, dim }) {
  return (
    <g>
      <Txt x={x0 + CELL * 1.5} y={MY - 26} size={24} weight={500}>
        {label}
      </Txt>
      <Box x={x0} y={MY} w={CELL * N} h={CELL * N} r={10} fill="none" />
      {M &&
        M.map((row, i) =>
          row.map((v, j) => (
            <Txt key={`${i}${j}`} x={cell(x0, i, j)[0]} y={cell(x0, i, j)[1] + 1} size={24} color={v ? C.text : C.gray} weight={v ? 500 : 400} opacity={dim}>
              {v}
            </Txt>
          ))
        )}
    </g>
  );
}

function Scene() {
  const t = useTime();
  // 当前格的连续索引：蓝带、黄带在格与格之间滑动
  let ii = 0;
  let jj = 0;
  ORDER.forEach(([i, j], n) => {
    if (n === 0) {
      ii = i;
      jj = j;
      return;
    }
    const [pi, pj] = ORDER[n - 1];
    const g = glide(t, startOf[n], SLOW.has(`${i},${j}`) ? 0.6 : 0.35);
    ii += (i - pi) * g;
    jj += (j - pj) * g;
  });
  const bandsOn = prog(t, INTRO - 0.6, 0.6) * (1 - prog(t, startOf[ORDER.length - 1] + durOf(ORDER[ORDER.length - 1]), 0.6));

  return (
    <Stage width={640} height={380}>
      <Txt x={(AX + CELL * 3 + BX) / 2} y={MY + CELL * 1.5} size={28}>
        ⊙
      </Txt>
      <Txt x={(BX + CELL * 3 + OX) / 2} y={MY + CELL * 1.5} size={28}>
        =
      </Txt>
      <g style={{ opacity: bandsOn }}>
        <Box x={AX + 3} y={MY + ii * CELL + 3} w={CELL * N - 6} h={CELL - 6} r={9} fill={C.blue} stroke="none" />
        <Box x={BX + jj * CELL + 3} y={MY + 3} w={CELL - 6} h={CELL * N - 6} r={9} fill={C.yellow} stroke="none" />
        <Box x={OX + jj * CELL + 3} y={MY + ii * CELL + 3} w={CELL - 6} h={CELL - 6} r={9} fill={C.peach} stroke="none" />
      </g>
      <Matrix x0={AX} M={A} label="R₁" t={t} dim={1} />
      <Matrix x0={BX} M={B} label="R₂" t={t} dim={1} />
      <Matrix x0={OX} label="R₂ ∘ R₁" t={t} />

      <g style={{ opacity: bandsOn }}>
        <Txt x={BX - 16} y={ROW_Y} size={22} color={C.inkBlue} anchor="end">
          {`R₁ 第 ${Math.round(ii) + 1} 行`}
        </Txt>
        <Txt x={BX - 16} y={COL_Y} size={22} color={C.inkYellow} anchor="end">
          {`R₂ 第 ${Math.round(jj) + 1} 列`}
        </Txt>
        <Txt x={BX - 16} y={AND_Y} size={22} color={C.gray} anchor="end">
          逐对相与
        </Txt>
      </g>

      {ORDER.map(([i, j], n) => {
        const s = startOf[n];
        const slow = SLOW.has(`${i},${j}`);
        const k1 = slow ? 1 : 0.4;
        const fly = glide(t, s + 0.25 * k1, 0.8 * k1);
        const gone = prog(t, s + durOf([i, j]) - 0.05, 0.35);
        if (t < s || gone >= 1) return null;
        const and = AND(i, j);
        const andAt = (k) => s + (1.15 + k * 0.35) * k1;
        const orAt = s + 2.4 * k1;
        const merge = glide(t, orAt, 0.6 * k1);
        const land = glide(t, orAt + 0.6 * k1, 0.6 * k1);
        const [rx, ry] = cell(OX, i, j);
        return (
          <g key={`${i}${j}`} style={{ opacity: 1 - gone }}>
            {[0, 1, 2].map((k) => {
              const [ax, ay] = cell(AX, i, k);
              const [bx, by] = cell(BX, k, j);
              const a = prog(t, andAt(k), 0.35 * k1);
              const pair = and[k] ? a : 0;
              const mx = mix(SLOT_X(k), OR_X, merge);
              const my = mix(AND_Y, COL_Y, merge);
              return (
                <g key={k}>
                  <Box x={SLOT_X(k) - 18} y={ROW_Y - 20} w={36} h={84} r={10} fill="none" stroke={C.alert} strokeWidth={2} opacity={pair * (1 - merge)} />
                  <Txt x={mix(ax, SLOT_X(k), fly)} y={mix(ay, ROW_Y, fly) - Math.sin(Math.PI * fly) * 24} size={24} color={C.inkBlue} weight={500}>
                    {A[i][k]}
                  </Txt>
                  <Txt x={mix(bx, SLOT_X(k), fly)} y={mix(by, COL_Y, fly) + Math.sin(Math.PI * fly) * 16} size={24} color={C.inkYellow} weight={500}>
                    {B[k][j]}
                  </Txt>
                  <Txt x={mx} y={my + (1 - a) * 12} size={24} weight={500} color={and[k] ? C.alert : C.gray} opacity={a * (1 - merge)}>
                    {and[k]}
                  </Txt>
                </g>
              );
            })}
            <Txt x={OR_X} y={COL_Y - 34} size={22} color={C.gray} opacity={merge * (1 - land)}>
              或
            </Txt>
            <Txt x={mix(OR_X, rx, land)} y={mix(COL_Y, ry, land) - Math.sin(Math.PI * land) * 30 + 1} size={26 - 2 * land} weight={500} color={blend(C.alert, OUT[i][j] ? C.text : C.gray, land)} opacity={merge * (land < 1 ? 1 : 0)}>
              {OUT[i][j]}
            </Txt>
          </g>
        );
      })}

      {/* 结果矩阵：数字落进格子时激起一圈波纹 */}
      {ORDER.map(([i, j], n) => {
        const k1 = SLOW.has(`${i},${j}`) ? 1 : 0.4;
        const at = startOf[n] + (2.4 + 1.2) * k1;
        const p = prog(t, at, 0.5);
        const [rx, ry] = cell(OX, i, j);
        return (
          <g key={`o${i}${j}`}>
            <Txt x={rx} y={ry + 1} size={24} weight={OUT[i][j] ? 500 : 400} color={OUT[i][j] ? C.text : C.gray} opacity={t >= at ? 1 : 0}>
              {OUT[i][j]}
            </Txt>
            <circle cx={rx} cy={ry} r={14 + 12 * p} style={{ fill: 'none', stroke: C.alert, strokeWidth: 2, opacity: p > 0 && p < 1 ? (1 - p) * 0.9 : 0 }} />
          </g>
        );
      })}
    </Stage>
  );
}

export default { width: 640, height: 380, captions: CAPTIONS, Scene };
