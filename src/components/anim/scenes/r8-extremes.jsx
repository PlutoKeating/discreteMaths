// R8 读图术语：在 ({1,2,3,4,6,8,12}, |) 的 Hasse 图上，用光点沿线爬来找极大、极小、最大、最小。
// 每个点放一个光点往上爬，停在 8 和 12（极大元）→ 一个光点从 8 先下后上才到 12（不可比，没有最大元）
// → 光点改往下爬，全部落到 1（极小元，也是最小元）。覆盖关系与爬行路线由代码算出。
import React from 'react';
import { Arrow, C, Node, Stage, Txt, along, blend, lin, pop, prog, timeline, useTime } from '../kit.jsx';

const S = [1, 2, 3, 4, 6, 8, 12];
const divides = (a, b) => b % a === 0;
const isCover = (a, b) => a !== b && divides(a, b) && !S.some((z) => z !== a && z !== b && divides(a, z) && divides(z, b));
const COVERS = S.flatMap((a) => S.filter((b) => isCover(a, b)).map((b) => [a, b]));
const ups = (v) => S.filter((b) => isCover(v, b));
const downs = (v) => S.filter((a) => isCover(a, v));
// 能往上就往上（有岔路时走较小的那条），直到头上没有线
const climb = (v, next) => {
  const path = [v];
  while (next(path[path.length - 1]).length) path.push(next(path[path.length - 1])[0]);
  return path;
};
const UP = S.map((v) => climb(v, ups));
const DOWN = S.map((v) => climb(v, downs));
const MAXIMAL = S.filter((v) => !ups(v).length);
const MINIMAL = S.filter((v) => !downs(v).length);
const LEAST = MINIMAL.length === 1 && S.every((v) => divides(MINIMAL[0], v)) ? MINIMAL[0] : null;
const [MA, MB] = MAXIMAL;
// MA 到 MB 的「先下后上」路线：经过一个公共的下方邻居
const VIA = downs(MA).find((z) => downs(MB).includes(z));

const CAPTIONS = [
  { dur: 3, text: '({1,2,3,4,6,8,12}, |) 的 Hasse 图。沿线往上走，数就变成它的倍数。' },
  { dur: 5.2, text: `找极大元：每个点放一个光点往上爬，能往上就往上，直到头上没有线。光点全停在 ${MAXIMAL.join(' 和 ')}。` },
  { dur: 4.8, text: `${MA} 和 ${MB} 之间只能先往下再往上，两者不可比，谁也不在谁下面，所以没有最大元。` },
  { dur: 5.4, text: `换成往下爬：所有光点都落到 ${MINIMAL[0]}。它在每个元素下面，是唯一的极小元，也是最小元。` },
  { dur: 4.2, text: '极大、极小只看头上（脚下）还有没有线；最大、最小要求所有元素都在它下面（上面）。' },
];
const T = timeline(CAPTIONS).steps;

const GRID = { 8: [0, 0], 12: [120, 0], 4: [0, 70], 6: [120, 70], 2: [0, 140], 3: [120, 140], 1: [60, 210] };
const P = Object.fromEntries(S.map((v) => [v, [180 + GRID[v][0] * 1.3, 46 + GRID[v][1] * 1.3]]));
const NR = 22;
const LEG = 0.6;

// 一个光点沿 path 匀速走，到终点后停住
function dotAt(path, t, start) {
  const legs = path.length - 1;
  if (!legs) return P[path[0]];
  const s = Math.min(legs, Math.max(0, (t - start) / LEG));
  const k = Math.min(legs - 1, Math.floor(s));
  return along(...P[path[k]], ...P[path[k + 1]], s - k);
}
const arriveAt = (path, start) => start + (path.length - 1) * LEG;
// 光点停在顶点外侧（不挡数字），出发时滑进线上，到站后再滑出来
const perch = (path, t, start) =>
  path.length === 1 ? NR + 8 : (NR + 8) * (1 - prog(t, start, 0.25) + prog(t, arriveAt(path, start) - 0.05, 0.3));

function Scene() {
  const t = useTime();
  const upStart = (n) => T[1].start + 0.3 + n * 0.15;
  const upOn = prog(t, T[1].start + 0.1, 0.4) * (1 - prog(t, T[2].start + 0.1, 0.5));
  const lastUp = Math.max(...UP.map((p, n) => arriveAt(p, upStart(n))));
  const maxRing = prog(t, lastUp, 0.5);
  const cmp = T[2].start + 0.5;
  const cmpP = lin(t, cmp, LEG * 2.4);
  const cmpPos = cmpP < 0.5 ? along(...P[MA], ...P[VIA], cmpP * 2) : along(...P[VIA], ...P[MB], cmpP * 2 - 1);
  const noGreatest = prog(t, cmp + LEG * 2.4, 0.5);
  const downStart = (n) => T[3].start + 0.3 + n * 0.15;
  const downOn = prog(t, T[3].start + 0.1, 0.4) * (1 - prog(t, T[4].start + 0.6, 0.6));
  const lastDown = Math.max(...DOWN.map((p, n) => arriveAt(p, downStart(n))));
  const minRing = prog(t, lastDown, 0.5);

  return (
    <Stage width={600} height={366}>
      {COVERS.map(([a, b], n) => {
        const onPath = (VIA === a && (b === MA || b === MB)) ? prog(t, cmp, 0.4) * (1 - prog(t, T[3].start, 0.6)) : 0;
        return (
          <Arrow key={`${a}-${b}`} x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} r1={NR} r2={NR} head={false} p={prog(t, 0.3 + n * 0.12, 0.6)} color={blend(C.text, C.alert, onPath)} width={2.2 + onPath * 1.6} />
        );
      })}

      {MAXIMAL.map((v) => (
        <circle key={`mx${v}`} cx={P[v][0]} cy={P[v][1]} r={NR + 6 + 4 * maxRing} style={{ fill: 'none', stroke: C.alert, strokeWidth: 2.4, opacity: maxRing }} />
      ))}
      {MINIMAL.map((v) => (
        <circle key={`mn${v}`} cx={P[v][0]} cy={P[v][1]} r={NR + 6 + 4 * minRing} style={{ fill: 'none', stroke: C.inkBlue, strokeWidth: 2.4, opacity: minRing }} />
      ))}

      <circle cx={cmpPos[0]} cy={cmpPos[1]} r={8} style={{ fill: C.alert, opacity: cmpP > 0 && cmpP < 1 ? 1 : 0 }} />
      {S.map((v, n) => (
        <Node key={v} x={P[v][0]} y={P[v][1]} r={NR} label={v} size={22} scale={pop(t, 0.1 + n * 0.06)} />
      ))}

      {UP.map((path, n) => {
        const [x, y] = dotAt(path, t, upStart(n));
        return <circle key={`u${n}`} cx={x} cy={y - perch(path, t, upStart(n))} r={7} style={{ fill: C.alert, opacity: upOn * prog(t, upStart(n) - 0.2, 0.2) }} />;
      })}
      {DOWN.map((path, n) => {
        const [x, y] = dotAt(path, t, downStart(n));
        return <circle key={`d${n}`} cx={x} cy={y + perch(path, t, downStart(n))} r={7} style={{ fill: C.inkBlue, opacity: downOn * prog(t, downStart(n) - 0.2, 0.2) }} />;
      })}

      <Txt x={410} y={58 + (1 - maxRing) * 8} anchor="start" size={22} color={C.alert} opacity={maxRing}>{`极大元：${MAXIMAL.join('、')}`}</Txt>
      <Txt x={410} y={98 + (1 - noGreatest) * 8} anchor="start" size={22} color={C.alert} opacity={noGreatest}>没有最大元</Txt>
      <Txt x={410} y={276 + (1 - minRing) * 8} anchor="start" size={22} color={C.inkBlue} opacity={minRing}>{`极小元：${MINIMAL.join('、')}`}</Txt>
      <Txt x={410} y={316 + (1 - minRing) * 8} anchor="start" size={22} color={C.inkBlue} opacity={minRing * (LEAST ? 1 : 0)}>{`最小元：${LEAST}`}</Txt>
    </Stage>
  );
}

export default { width: 600, height: 366, captions: CAPTIONS, Scene };
