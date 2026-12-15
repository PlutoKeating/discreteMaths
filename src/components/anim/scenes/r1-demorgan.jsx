// R1 例 7 与模板 B：De Morgan 律 A ∪ B 的补 = A 的补 ∩ B 的补。
// 蓝色（A 外面）从左滑入，黄色（B 外面）从右滑入，叠出两色重合的一块。
// 然后一个点 x 在 U 里绕一圈，右侧四句话的真假随它的位置实时渐变：「x ∉ A 且 x ∉ B」与「x ∉ A ∪ B」始终同步。
import React from 'react';
import { C, Roll, Stage, Txt, blend, glide, lin, prog, timeline, useTime } from '../kit.jsx';

const U = { x: 20, y: 28, w: 350, h: 290 };
const CA = [150, 172];
const CB = [250, 172];
const RAD = 84;

const CAPTIONS = [
  { dur: 4.2, text: 'U 是全集，两个圆是 A 和 B。先把 A 外面涂成蓝色：这是 A 的补集。' },
  { dur: 4.4, text: '再把 B 外面涂成黄色：B 的补集。两种颜色叠在一起的那块，就是两个补集的交。' },
  { dur: 5.0, text: '这一块恰好是 A ∪ B 外面的部分。拿一个点 x 走一圈：在这块里时，x ∉ A 与 x ∉ B 同时成立。' },
  { dur: 6.6, text: '一进 A 或 B，「x ∉ A ∪ B」变假，「x ∉ A 且 x ∉ B」也同时变假。两句对每个 x 同真同假，⊆ 和 ⊇ 都成立，两个集合相等。' },
];
const T = timeline(CAPTIONS).steps;

// x 的路线：外面 → 只在 A → A ∩ B → 只在 B → 外面，回到起点
const ROUTE = [[70, 66], [135, 152], [200, 176], [272, 190], [342, 270], [200, 296], [52, 252], [70, 66]];
const WALK_AT = T[2].start + 1.2;
const WALK_DUR = T[3].start + T[3].dur - 1.4 - WALK_AT;

// Catmull-Rom 平滑曲线上的点，q ∈ [0, 1]
function routeAt(q) {
  const n = ROUTE.length - 1;
  const f = Math.min(n - 1e-6, q * n);
  const k = Math.floor(f);
  const u = f - k;
  const p = (i) => ROUTE[(i + n) % n];
  const [p0, p1, p2, p3] = [p(k - 1), p(k), p(k + 1), p(k + 2)];
  const c = (a, b, cc, d) => 0.5 * (2 * b + (-a + cc) * u + (2 * a - 5 * b + 4 * cc - d) * u * u + (-a + 3 * b - 3 * cc + d) * u * u * u);
  return [c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])];
}
const inside = ([x, y], [cx, cy]) => Math.min(1, Math.max(0, (RAD - Math.hypot(x - cx, y - cy)) / 10 + 0.5));

function Pill({ x, y, v, opacity }) {
  return (
    <g style={{ opacity }}>
      <rect x={x - 28} y={y - 17} width={56} height={34} rx={17} style={{ fill: blend(C.peach, C.blue, v) }} />
      <Roll x={x} y={y} from="假" to="真" p={v} size={22} weight={500} color={blend(C.alert, C.inkBlue, v)} />
    </g>
  );
}

function Scene() {
  const t = useTime();
  const pa = glide(t, 0.9, 1.4);
  const pb = glide(t, T[1].start + 0.4, 1.4);
  const panel = prog(t, T[2].start + 0.6, 0.6);
  const walk = lin(t, WALK_AT, WALK_DUR);
  const dotOn = prog(t, WALK_AT - 0.4, 0.4);
  const pt = routeAt(walk);
  const inA = inside(pt, CA);
  const inB = inside(pt, CB);
  const notA = 1 - inA;
  const notB = 1 - inB;
  const both = Math.min(notA, notB);
  const notUnion = 1 - Math.max(inA, inB);
  const link = prog(t, T[3].start + 0.8, 0.6);
  const trail = [];
  for (let k = 0; k <= 60; k += 1) {
    const q = (walk * k) / 60;
    trail.push(routeAt(q).map((v) => v.toFixed(1)).join(','));
  }

  return (
    <Stage width={640} height={340}>
      <defs>
        <clipPath id="r1dm-u">
          <rect x={U.x} y={U.y} width={U.w} height={U.h} rx={12} />
        </clipPath>
        <mask id="r1dm-na" maskUnits="userSpaceOnUse" x={-200} y={-50} width={1000} height={500}>
          <rect x={-200} y={-50} width={1000} height={500} style={{ fill: 'white' }} />
          <circle cx={CA[0]} cy={CA[1]} r={RAD} style={{ fill: 'black' }} />
        </mask>
        <mask id="r1dm-nb" maskUnits="userSpaceOnUse" x={-200} y={-50} width={1000} height={500}>
          <rect x={-200} y={-50} width={1000} height={500} style={{ fill: 'white' }} />
          <circle cx={CB[0]} cy={CB[1]} r={RAD} style={{ fill: 'black' }} />
        </mask>
      </defs>

      <g clipPath="url(#r1dm-u)">
        <g style={{ translate: `${(1 - pa) * -120}px 0px`, opacity: pa }}>
          <rect x={-200} y={0} width={800} height={360} mask="url(#r1dm-na)" style={{ fill: C.blue, opacity: 0.85 }} />
        </g>
        <g style={{ translate: `${(1 - pb) * 120}px 0px`, opacity: pb }}>
          <rect x={-200} y={0} width={800} height={360} mask="url(#r1dm-nb)" style={{ fill: C.yellow, opacity: 0.7 }} />
        </g>
      </g>
      <rect x={U.x} y={U.y} width={U.w} height={U.h} rx={12} style={{ fill: 'none', stroke: C.text, strokeWidth: 1.8 }} />
      <circle cx={CA[0]} cy={CA[1]} r={RAD} style={{ fill: 'none', stroke: C.text, strokeWidth: 1.8 }} />
      <circle cx={CB[0]} cy={CB[1]} r={RAD} style={{ fill: 'none', stroke: C.text, strokeWidth: 1.8 }} />
      <Txt x={U.x + 22} y={U.y + 24} size={24} weight={500}>
        U
      </Txt>
      <Txt x={CA[0] - 46} y={CA[1] - 44} size={26} weight={500}>
        A
      </Txt>
      <Txt x={CB[0] + 46} y={CB[1] - 44} size={26} weight={500}>
        B
      </Txt>

      <polyline points={trail.join(' ')} style={{ fill: 'none', stroke: C.alert, strokeWidth: 1.6, strokeDasharray: '3 5', opacity: dotOn * 0.7 }} />
      <circle cx={pt[0]} cy={pt[1]} r={8} style={{ fill: C.alert, opacity: dotOn }} />
      <Txt x={pt[0] + 16} y={pt[1] - 14} size={22} color={C.alert} opacity={dotOn}>
        x
      </Txt>

      {/* 右侧：四句话的真假 */}
      <g style={{ opacity: panel, translate: `${(1 - panel) * 16}px 0px` }}>
        {[
          ['x ∉ A', notA, 70],
          ['x ∉ B', notB, 116],
          ['x ∉ A 且 x ∉ B', both, 196],
          ['x ∉ A ∪ B', notUnion, 262],
        ].map(([label, v, y]) => (
          <g key={label}>
            <Txt x={394} y={y} size={22} anchor="start">
              {label}
            </Txt>
            <Pill x={600} y={y} v={v} opacity={dotOn} />
          </g>
        ))}
        <line x1={394} y1={152} x2={630} y2={152} style={{ stroke: C.line, strokeWidth: 1.5 }} />
        <path d="M584 214 Q566 229 584 244" style={{ fill: 'none', stroke: C.alert, strokeWidth: 2, opacity: link }} />
        <Txt x={560} y={229} size={22} color={C.alert} anchor="end" opacity={link}>
          同真同假
        </Txt>
      </g>
    </Stage>
  );
}

export default { width: 640, height: 340, captions: CAPTIONS, Scene };
