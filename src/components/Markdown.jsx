import React, { useEffect, useMemo, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import Mermaid from './Mermaid.jsx';
import GraphFigure from './GraphFigure.jsx';
import AnimFigure from './anim/AnimFigure.jsx';
import Term from './Term.jsx';
import { preprocess } from './markdownPreprocess.js';

const katexOptions = {
  strict: false,
  trust: true,
  macros: {
    '\\Z': '\\mathbb{Z}',
    '\\R': '\\mathbb{R}',
    '\\N': '\\mathbb{N}',
    '\\Q': '\\mathbb{Q}',
  },
};

function TableRow({ node, children, ...props }) {
  const [open, setOpen] = React.useState(false);
  const marker = node.children.at(-1)?.children?.[0];
  const id = marker?.properties?.dataAnim;
  if (!id) return <tr {...props}>{children}</tr>;

  const cells = React.Children.toArray(children);
  const label = marker.children[0].value;
  return (
    <>
      <tr {...props}>
        {cells.slice(0, -1)}
        <td className="anim-toggle">
          <button type="button" className="anim-btn" aria-expanded={open}
            aria-label={open ? `收起${label}演示` : `演示${label}`} onClick={() => setOpen(!open)}>
            {open ? '收起' : '▶'}
          </button>
        </td>
      </tr>
      {open && <tr><td className="anim-cell" colSpan={cells.length}>
        <AnimFigure source={id} variant={marker.properties.dataVariant} />
      </td></tr>}
    </>
  );
}

function Demo({ node, children, ...props }) {
  const [open, setOpen] = React.useState(false);
  const id = props['data-demo'];
  if (!id) return <div {...props}>{children}</div>;
  return (
    <div className="inline-demo">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span aria-hidden="true">{open ? '▾' : '▶'}</span>{children}
      </button>
      {open && <AnimFigure source={id} variant={props['data-variant']} />}
    </div>
  );
}

function makeComponents(lookup, renderTerms) {
  return {
    div: Demo,
    tr: TableRow,
    table: ({ node, ...props }) => <div className="tbl"><table {...props} /></div>,
    abbr: ({ node, children, ...props }) => {
      const key = props['data-term'];
      const term = key && lookup ? lookup(key) : null;
      return term ? <Term term={term}>{children}</Term> : <abbr {...props}>{children}</abbr>;
    },
    code: ({ node, className, children, ...props }) => {
      const lang = /language-(\w+)/.exec(className || '')?.[1];
      if (lang === 'mermaid') return <Mermaid chart={String(children).replace(/\n$/, '')} />;
      if (lang === 'graph') return <GraphFigure renderTerms={renderTerms} source={String(children)} />;
      if (lang === 'anim') return <AnimFigure renderTerms={renderTerms} source={String(children)} />;
      return <code className={className} {...props}>{children}</code>;
    },
    pre: ({ node, children, ...props }) => {
      const child = Array.isArray(children) ? children[0] : children;
      if (/language-(mermaid|graph|anim)/.test(child?.props?.className || '')) return <>{children}</>;
      return <pre {...props}>{children}</pre>;
    },
  };
}

export default function Markdown({ source, glossary, renderTerms }) {
  const text = useMemo(() => preprocess(source, glossary?.patterns), [source, glossary]);
  const components = useMemo(() => makeComponents(glossary?.lookup, renderTerms && ((text) => renderTerms(text, glossary))), [glossary, renderTerms]);
  const rootRef = useRef(null);

  // 行内公式比所在行还宽时才加 katex-wide（可横滑），其余保持正常的行内排版。
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const mark = () => {
      root.querySelectorAll('.katex').forEach((k) => {
        if (k.closest('.katex-display')) return;
        k.classList.remove('katex-wide');
        const host = k.closest('td, th, li, p, summary, blockquote, div');
        const room = host ? host.clientWidth : 0;
        if (room > 0 && k.getBoundingClientRect().width > room + 1) k.classList.add('katex-wide');
      });
    };
    mark();
    window.addEventListener('resize', mark);
    root.addEventListener('toggle', mark, true);
    return () => {
      window.removeEventListener('resize', mark);
      root.removeEventListener('toggle', mark, true);
    };
  }, [text]);

  return (
    <div className="md" ref={rootRef}>
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, katexOptions]]} components={components}>
        {text}
      </ReactMarkdown>
    </div>
  );
}
