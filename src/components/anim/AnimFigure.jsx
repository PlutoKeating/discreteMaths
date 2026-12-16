// Markdown 里的 ```anim 代码块：第一行是动画名（scenes/<名>.jsx），其余行是图注。
// Remotion 与场景代码都按需加载：没有动画的页面不会下载它们。
import React, { useEffect, useState } from 'react';

const SCENES = import.meta.glob('./scenes/*.jsx');

export function parseAnim(source) {
  const [id = '', ...rest] = source.trim().split('\n');
  return { id: id.trim(), caption: rest.join(' ').trim() };
}

export default function AnimFigure({ source, renderTerms, variant }) {
  const { id, caption } = parseAnim(source);
  const load = SCENES[`./scenes/${id}.jsx`];
  const [loaded, setLoaded] = useState(null);

  useEffect(() => {
    if (!load) return undefined;
    let alive = true;
    Promise.all([import('./AnimPlayer.jsx'), load()]).then(([player, mod]) => {
      if (alive) setLoaded({ AnimPlayer: player.default, scene: variant ? mod.variants[variant] : mod.default });
    });
    return () => {
      alive = false;
    };
  }, [load, variant]);

  if (!load) return <pre className="graph-error">未知动画：{id}</pre>;
  return (
    <figure className="anim-fig">
      {loaded ? (
        <loaded.AnimPlayer renderTerms={renderTerms} scene={loaded.scene} caption={caption} />
      ) : (
        <div className="anim-placeholder" aria-label="动画加载中" />
      )}
    </figure>
  );
}
