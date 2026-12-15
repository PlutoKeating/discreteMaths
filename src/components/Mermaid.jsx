import React, { useEffect, useId, useState } from 'react';

let mermaidPromise = null;
function loadMermaid() {
  if (!mermaidPromise) {
    mermaidPromise = import('mermaid').then((mod) => {
      const m = mod.default || mod;
      m.initialize({
        startOnLoad: false,
        securityLevel: 'loose',
        theme: 'base',
        fontFamily: '"Geist","Noto Sans SC",ui-sans-serif,system-ui,sans-serif',
        flowchart: { htmlLabels: true, curve: 'basis', padding: 12 },
        themeVariables: {
          primaryColor: 'rgb(250,248,245)',
          primaryTextColor: 'rgb(43,43,43)',
          primaryBorderColor: 'rgb(94,94,94)',
          lineColor: 'rgb(94,94,94)',
          secondaryColor: 'rgb(211,227,240)',
          tertiaryColor: 'rgb(255,253,250)',
          clusterBkg: 'rgb(255,253,250)',
          edgeLabelBackground: 'rgb(255,253,250)',
          fontSize: '14px',
        },
      });
      return m;
    });
  }
  return mermaidPromise;
}

export default function Mermaid({ chart }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [svg, setSvg] = useState('');
  useEffect(() => {
    let alive = true;
    loadMermaid()
      .then((m) => m.render('mmd' + id, chart))
      .then((r) => {
        if (alive) setSvg(r.svg);
      })
      .catch((e) => {
        console.warn('mermaid', e);
        if (alive) setSvg('');
      });
    return () => {
      alive = false;
    };
  }, [chart, id]);

  if (!svg) return <pre className="mmd-src"><code>{chart}</code></pre>;
  return <div className="mmd" dangerouslySetInnerHTML={{ __html: svg }} />;
}
