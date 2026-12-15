// 动画图元：全部由 Remotion 的帧驱动（useCurrentFrame + interpolate），不用 CSS 过渡。
// 场景里用「秒」思考：const t = useTime(); prog(t, 1.2, 0.6) 表示从 1.2 秒起用 0.6 秒从 0 走到 1。
//
// 连贯动作的约定（这些动画是连续的动作，不是一页页翻的幻灯片）：
// 1. 状态变化靠运动完成：高亮带滑过去、点沿路径走过去、旧形状变形成新形状（glide / along / mix）。
//    不让东西原地闪现或硬切；淡入只用于第一次登场，并且最好伴随位移或缩放。
// 2. 颜色用 blend 渐变，数字用 Roll 滚动，不做瞬间切换。
// 3. 相邻动作交叠：上一个还在收尾，下一个已经起步（错开 0.05–0.4 秒）。
// 4. captions 是随时间轴走的字幕，每段时长要够读完；画面上的动作在字幕切换前后连续进行。
// 5. 画布宽 560–640，文字不小于 22（手机上会缩到约一半）。颜色只用 C 里的 Causally 色。
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export const FPS = 30;

// Causally 色板：填充只用四个 pastel，线条与标注用 text / gray / ink，强调新出现的东西用 alert。
export const C = {
  text: 'var(--text)',
  gray: 'var(--gray)',
  line: 'rgba(0, 0, 0, 0.12)',
  border: 'var(--border)',
  surface: 'var(--surface)',
  beige: 'var(--card-beige)',
  blue: 'var(--pastel-blue)',
  purple: 'var(--pastel-purple)',
  peach: 'var(--card-peachy)',
  yellow: 'var(--bg-yellow)',
  neutral: 'color-mix(in srgb, var(--text) 14%, var(--surface))',
  inkBlue: 'var(--ink-blue)',
  inkYellow: 'var(--ink-yellow)',
  alert: 'var(--alert)',
};

const EASE = Easing.bezier(0.16, 1, 0.3, 1);
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

// captions: [{ dur: 秒, text: 字幕 }] → 每段的起止时刻（start 秒、from/to 帧）与总帧数。最后一段的 dur 里包含结尾停留。
export function timeline(steps) {
  let t = 0;
  const out = steps.map((s) => {
    const from = Math.round(t * FPS);
    t += s.dur;
    return { ...s, start: from / FPS, from, to: Math.round(t * FPS) };
  });
  return { steps: out, total: Math.round(t * FPS) };
}

export function useTime() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
}

// 0→1 的进度，带缓出。
export const prog = (t, start, dur = 0.5) => interpolate(t, [start, start + dur], [0, 1], { ...CLAMP, easing: EASE });
// 线性进度，用于匀速移动的点。
export const lin = (t, start, dur) => interpolate(t, [start, start + dur], [0, 1], CLAMP);
// 在 [start, end) 内为 1，两端各淡入淡出 fade 秒。
export const during = (t, start, end, fade = 0.25) =>
  interpolate(t, [start, start + fade, end - fade, end], [0, 1, 1, 0], CLAMP);
export const mix = (a, b, p) => a + (b - a) * p;
// 两端都缓的位移进度：东西从 A 滑到 B 用它，起步和到站都不突兀。
const GLIDE = Easing.bezier(0.65, 0, 0.35, 1);
export const glide = (t, start, dur = 0.8) => interpolate(t, [start, start + dur], [0, 1], { ...CLAMP, easing: GLIDE });
// 颜色按帧过渡：p=0 是 a，p=1 是 b。CSS 变量也能混。
export const blend = (a, b, p) => (p <= 0 ? a : p >= 1 ? b : `color-mix(in srgb, ${b} ${(p * 100).toFixed(1)}%, ${a})`);
// 弹出：0→1.12→1 的缩放，用于新出现的格子或顶点。
export const pop = (t, start) =>
  interpolate(t, [start, start + 0.18, start + 0.36], [0, 1.12, 1], { ...CLAMP, easing: Easing.bezier(0.3, 0, 0.3, 1) });

export function Stage({ width, height, children }) {
  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%" style={{ fontFamily: 'var(--font-body)', overflow: 'visible' }}>
        {children}
      </svg>
    </AbsoluteFill>
  );
}

export function Txt({ x, y, children, size = 20, color = C.text, weight = 400, anchor = 'middle', opacity = 1, italic, mono, baseline = 'central' }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      dominantBaseline={baseline}
      style={{
        fill: color,
        fontSize: size,
        fontWeight: weight,
        opacity,
        fontStyle: italic ? 'italic' : undefined,
        fontFamily: mono ? 'var(--font-mono)' : undefined,
      }}
    >
      {children}
    </text>
  );
}

// 数字或短文字的滚动切换：p 从 0 到 1 时，from 向上滑出淡掉，to 从下方滑入。
export function Roll({ x, y, from, to, p, size = 20, color = C.text, weight = 400, anchor = 'middle', opacity = 1 }) {
  const d = size * 0.8;
  if (from === to || p >= 1) return <Txt x={x} y={y} size={size} color={color} weight={weight} anchor={anchor} opacity={opacity}>{to}</Txt>;
  return (
    <g>
      <Txt x={x} y={y - d * p} size={size} color={color} weight={weight} anchor={anchor} opacity={opacity * (1 - p)}>
        {from}
      </Txt>
      <Txt x={x} y={y + d * (1 - p)} size={size} color={color} weight={weight} anchor={anchor} opacity={opacity * p}>
        {to}
      </Txt>
    </g>
  );
}

export function Box({ x, y, w, h, r = 10, fill = C.surface, stroke = C.border, strokeWidth = 1.5, opacity = 1, dashed, scale = 1 }) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={r}
      style={{
        fill,
        stroke,
        strokeWidth,
        opacity,
        strokeDasharray: dashed ? '6 5' : undefined,
        transformBox: 'fill-box',
        transformOrigin: 'center',
        scale: String(scale),
      }}
    />
  );
}

export function Node({ x, y, label, r = 22, fill = C.surface, stroke = C.text, strokeWidth = 1.8, opacity = 1, scale = 1, size = 20, color = C.text }) {
  return (
    <g style={{ opacity, translate: `${x}px ${y}px`, scale: String(scale) }}>
      <circle r={r} style={{ fill, stroke, strokeWidth }} />
      {label !== undefined && <Txt x={0} y={1} size={size} color={color}>{label}</Txt>}
    </g>
  );
}

// 从 (x1,y1) 指向 (x2,y2) 的线，两端各缩进 r1、r2（让开顶点圆）；bend 是向左侧弯的像素数；p 是画出的比例。
export function Arrow({ x1, y1, x2, y2, r1 = 0, r2 = 0, bend = 0, p = 1, color = C.text, width = 1.8, head = true, dashed, opacity = 1 }) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const cx = (x1 + x2) / 2 + nx * bend;
  const cy = (y1 + y2) / 2 + ny * bend;
  // 起点沿指向控制点的方向缩进，终点沿来自控制点的方向缩进。
  const s = unit(cx - x1, cy - y1);
  const e = unit(x2 - cx, y2 - cy);
  const ax = x1 + s[0] * r1;
  const ay = y1 + s[1] * r1;
  const bx = x2 - e[0] * (r2 + (head ? 2 : 0));
  const by = y2 - e[1] * (r2 + (head ? 2 : 0));
  const d = `M${ax} ${ay} Q${cx} ${cy} ${bx} ${by}`;
  if (p <= 0) return null;
  const headOpacity = interpolate(p, [0.85, 1], [0, 1], CLAMP);
  const hx = bx + e[0] * 2;
  const hy = by + e[1] * 2;
  const L = 11;
  const W = 5.5;
  return (
    <g style={{ opacity }}>
      <path
        d={d}
        pathLength={1}
        style={{
          fill: 'none',
          stroke: color,
          strokeWidth: width,
          strokeLinecap: 'round',
          strokeDasharray: dashed ? '0.03 0.025' : `${p} 1`,
          opacity: dashed ? p : 1,
        }}
      />
      {head && (
        <polygon
          points={`${hx},${hy} ${hx - e[0] * L + e[1] * W},${hy - e[1] * L - e[0] * W} ${hx - e[0] * L - e[1] * W},${hy - e[1] * L + e[0] * W}`}
          style={{ fill: color, opacity: headOpacity }}
        />
      )}
    </g>
  );
}

// 自环：画在顶点外侧 angle 方向（度，0 = 右，-90 = 上），p 控制画出的比例。
export function Loop({ x, y, r = 22, angle = -90, p = 1, color = C.text, width = 1.8 }) {
  if (p <= 0) return null;
  const a = (angle * Math.PI) / 180;
  const R = 11;
  const cx = x + Math.cos(a) * (r + R - 4);
  const cy = y + Math.sin(a) * (r + R - 4);
  return (
    <circle
      cx={cx}
      cy={cy}
      r={R}
      pathLength={1}
      style={{ fill: 'none', stroke: color, strokeWidth: width, strokeDasharray: `${p} 1`, rotate: `${angle + 180}deg`, transformBox: 'fill-box', transformOrigin: 'center' }}
    />
  );
}

// 点沿直线或二次曲线移动到 p 处的位置。
export function along(x1, y1, x2, y2, p, bend = 0) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const cx = (x1 + x2) / 2 + (-dy / len) * bend;
  const cy = (y1 + y2) / 2 + (dx / len) * bend;
  const q = 1 - p;
  return [q * q * x1 + 2 * q * p * cx + p * p * x2, q * q * y1 + 2 * q * p * cy + p * p * y2];
}

function unit(x, y) {
  const l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
}
