// 用 @remotion/player 在页面里实时播放 SVG 动画（不导出视频）。控件像视频：播放/暂停、重播、拖动进度，旁白作字幕跟随时间轴。
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Player } from '@remotion/player';
import { FPS, timeline } from './kit.jsx';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clock = (frame) => {
  const s = Math.floor(frame / FPS);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export default function AnimPlayer({ scene, caption, renderTerms = (text) => text }) {
  const { Scene, width, height } = scene;
  const { steps: subs, total } = useMemo(() => timeline(scene.captions), [scene]);
  const playerRef = useRef(null);
  const wrapRef = useRef(null);
  const barRef = useRef(null);
  const timeRef = useRef(null);
  const dragging = useRef(false);
  const userPaused = useRef(reducedMotion());
  const [sub, setSub] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const p = playerRef.current;
    const subAt = (frame) => {
      let i = 0;
      while (i + 1 < subs.length && frame >= subs[i + 1].from) i += 1;
      return i;
    };
    const onFrame = (e) => {
      const f = e.detail.frame;
      if (barRef.current) barRef.current.style.width = `${(f / (total - 1)) * 100}%`;
      if (timeRef.current) timeRef.current.textContent = `${clock(f)} / ${clock(total)}`;
      setSub(subAt(f));
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    p.addEventListener('frameupdate', onFrame);
    p.addEventListener('seeked', onFrame);
    p.addEventListener('play', onPlay);
    p.addEventListener('pause', onPause);
    if (reducedMotion()) p.seekTo(total - 1);

    // 滚进视口自动播放，滚出视口暂停；用户手动暂停过就不再自动播放。
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !userPaused.current) p.play();
        if (!entry.isIntersecting) p.pause();
      },
      { threshold: 0.45 }
    );
    io.observe(wrapRef.current);
    return () => {
      io.disconnect();
      p.removeEventListener('frameupdate', onFrame);
      p.removeEventListener('seeked', onFrame);
      p.removeEventListener('play', onPlay);
      p.removeEventListener('pause', onPause);
    };
  }, [subs, total]);

  const toggle = () => {
    const p = playerRef.current;
    if (p.isPlaying()) {
      userPaused.current = true;
      p.pause();
    } else {
      userPaused.current = false;
      p.play();
    }
  };

  const replay = () => {
    const p = playerRef.current;
    userPaused.current = false;
    p.seekTo(0);
    p.play();
  };

  // 进度条可点可拖：按下时暂停，松手后保持暂停，方便停在某一帧细看。
  const seekTo = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const f = Math.round(((e.clientX - r.left) / r.width) * (total - 1));
    playerRef.current.seekTo(Math.max(0, Math.min(total - 1, f)));
  };
  const onDown = (e) => {
    dragging.current = true;
    userPaused.current = true;
    playerRef.current.pause();
    e.currentTarget.setPointerCapture(e.pointerId);
    seekTo(e);
  };
  const onMove = (e) => {
    if (dragging.current) seekTo(e);
  };
  const onUp = () => {
    dragging.current = false;
  };

  return (
    <div className="anim-box" ref={wrapRef}>
      <div className="anim-stage" onClick={toggle}>
        <Player
          ref={playerRef}
          component={Scene}
          durationInFrames={total}
          fps={FPS}
          compositionWidth={width}
          compositionHeight={height}
          style={{ width: '100%' }}
          loop
          // 动画没有声音：静音并且不预留音频标签，Player 就不会创建 AudioContext（也就没有自动播放的音频警告）。
          initiallyMuted
          numberOfSharedAudioTags={0}
          controls={false}
          clickToPlay={false}
          doubleClickToFullscreen={false}
          spaceKeyToPlayOrPause={false}
          acknowledgeRemotionLicense
        />
      </div>

      <div className="anim-ctrl">
        <button type="button" className="anim-btn play" onClick={toggle} aria-label={playing ? '暂停' : '播放'}>
          {playing ? '暂停' : '播放'}
        </button>
        <button type="button" className="anim-btn" onClick={replay} aria-label="从头播放">
          重播
        </button>
        <div className="anim-bar" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} role="presentation">
          <span className="anim-bar-fill" ref={barRef} />
        </div>
        <span className="anim-time" ref={timeRef}>
          0:00 / {clock(total)}
        </span>
      </div>

      <p className="anim-say">{renderTerms(subs[sub].text)}</p>
      {caption && <p className="anim-caption">{renderTerms(caption)}</p>}
    </div>
  );
}
