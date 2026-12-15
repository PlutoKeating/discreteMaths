import React, { useId, useMemo } from 'react';
import { parseGraphSpec, layoutGraph, nodeHalfWidth } from './graphSpec.js';

const NODE_H = 13;
// 窄屏上图最多缩到这个比例，再窄就让图框横向滚动，保证顶点标签看得清。
const MIN_SCALE = 0.75;

// 把线段两端各缩进到顶点边框外，箭头才不会被顶点盖住。
function trim(from, to, rFrom, rTo) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  return {
    x1: from.x + ux * rFrom,
    y1: from.y + uy * rFrom,
    x2: to.x - ux * rTo,
    y2: to.y - uy * rTo,
    nx: -uy,
    ny: ux,
  };
}

// 顶点是胶囊形：沿连线方向，离中心多远才出边框。
function radiusToward(node, other) {
  const half = nodeHalfWidth(node.label);
  if (half <= NODE_H) return NODE_H;
  const dx = Math.abs(other.x - node.x);
  const dy = Math.abs(other.y - node.y);
  const len = Math.hypot(dx, dy) || 1;
  return Math.min(half / (dx / len || 1e-6), NODE_H / (dy / len || 1e-6));
}

// 自环画在背离其余邻边的一侧，避免压在别的边上；没有邻边时画在正上方。
function loopDirection(node, spec, byId) {
  let sx = 0;
  let sy = 0;
  for (const e of spec.edges) {
    if (e.from !== node.id && e.to !== node.id) continue;
    const other = byId.get(e.from === node.id ? e.to : e.from);
    const len = Math.hypot(other.x - node.x, other.y - node.y) || 1;
    sx += (other.x - node.x) / len;
    sy += (other.y - node.y) / len;
  }
  const len = Math.hypot(sx, sy);
  return len < 0.3 ? [0, -1] : [-sx / len, -sy / len];
}

function Label({ text }) {
  const m = /^([A-Za-z]+)(\d+)$/.exec(text);
  if (!m) return text;
  return (
    <>
      {m[1]}
      <tspan dy="3.5" fontSize="9.5">{m[2]}</tspan>
    </>
  );
}

export default function GraphFigure({ source, renderTerms = (text) => text }) {
  const markerId = useId().replace(/:/g, '');
  const parsed = useMemo(() => {
    try {
      const spec = parseGraphSpec(source);
      return { spec, layout: layoutGraph(spec) };
    } catch (err) {
      return { error: err.message };
    }
  }, [source]);

  if (parsed.error) return <pre className="graph-error">{parsed.error}</pre>;
  const { spec, layout } = parsed;
  const [vx, vy, vw, vh] = layout.viewBox;

  return (
    <figure className="graph-fig">
      <div className="graph-scroll">
      <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} width={vw} style={{ minWidth: Math.round(vw * MIN_SCALE) }} role="img" aria-label={spec.caption || '图示'}>
        <defs>
          <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 1 L10 5 L0 9 z" className="graph-arrow" />
          </marker>
        </defs>

        {spec.loops.map((l, i) => {
          const n = layout.byId.get(l.at);
          const [bx, by] = loopDirection(n, spec, layout.byId);
          // 同一顶点有多个自环时，围绕基准方向每隔 50° 摊开。
          const same = spec.loops.map((x, j) => (x.at === l.at ? j : -1)).filter((j) => j >= 0);
          const turn = ((same.indexOf(i) - (same.length - 1) / 2) * 50 * Math.PI) / 180;
          const ux = bx * Math.cos(turn) - by * Math.sin(turn);
          const uy = bx * Math.sin(turn) + by * Math.cos(turn);
          return <circle key={`l${i}`} cx={n.x + ux * (NODE_H + 6)} cy={n.y + uy * (NODE_H + 6)} r="10" className="graph-edge plain" />;
        })}

        {layout.edges.map((e, i) => {
          const a = layout.byId.get(e.from);
          const b = layout.byId.get(e.to);
          const t = trim(a, b, radiusToward(a, b) + 1, radiusToward(b, a) + (e.directed ? 3 : 1));
          const mx = (t.x1 + t.x2) / 2 + t.nx * e.bend * 2;
          const my = (t.y1 + t.y2) / 2 + t.ny * e.bend * 2;
          const d = e.bend ? `M${t.x1} ${t.y1} Q${mx} ${my} ${t.x2} ${t.y2}` : `M${t.x1} ${t.y1} L${t.x2} ${t.y2}`;
          const lx = (t.x1 + t.x2) / 2 + t.nx * (e.bend + 9);
          const ly = (t.y1 + t.y2) / 2 + t.ny * (e.bend + 9);
          return (
            <g key={`e${i}`}>
              <path d={d} className={`graph-edge ${e.style}`} markerEnd={e.directed ? `url(#${markerId})` : undefined} />
              {e.label && (
                <text x={lx} y={ly} className="graph-edge-label" textAnchor="middle" dominantBaseline="middle">
                  <Label text={e.label} />
                </text>
              )}
            </g>
          );
        })}

        {spec.nodes.map((n) => {
          const half = nodeHalfWidth(n.label);
          return (
            <g key={n.id}>
              <rect x={n.x - half} y={n.y - NODE_H} width={half * 2} height={NODE_H * 2} rx={NODE_H} className={`graph-node c${n.color}`} />
              <text x={n.x} y={n.y} className="graph-node-label" textAnchor="middle" dominantBaseline="central">
                <Label text={n.label} />
              </text>
            </g>
          );
        })}

        {spec.texts.map((t, i) => (
          <text key={`t${i}`} x={t.x} y={t.y} className="graph-text" textAnchor="middle" dominantBaseline="central">
            {t.value}
          </text>
        ))}
      </svg>
      </div>
      {spec.caption && <figcaption>{renderTerms(spec.caption)}</figcaption>}
    </figure>
  );
}
