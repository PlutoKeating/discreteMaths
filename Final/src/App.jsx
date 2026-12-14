import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Markdown from '../../src/components/Markdown.jsx';
import { MODULES, ALL_CARDS, LEVELS, STORAGE_KEY } from './manifest.js';

const SOURCES = import.meta.glob('../cards/*.md', { query: '?raw', import: 'default', eager: true });
// 题干引用块里以 a)、(b)、(ii)、(1) 开头的小问各占一行：在上一行末尾补 Markdown 硬换行。
const breakSubparts = (md) => md.replace(/\n> (?=\(?(?:[a-z]|[ivx]{1,4}|\d{1,2})\)\s)/g, '  \n> ');
// 短的行内公式与紧跟其后的标点粘成一组，避免标点被换到下一行行首。代码块（含 graph）原样保留。
const glueMathPunct = (md) =>
  md
    .split(/(```[\s\S]*?```)/)
    .map((part, i) =>
      i % 2 ? part : part.replace(/(?<![\\$])(\$[^$\n]{1,30}(?<!\\)\$)([，。、；：）」！？,.;:)]+)/g, '<span class="nb">$1$2</span>')
    )
    .join('');
const sourceOf = (id) => glueMathPunct(breakSubparts(SOURCES[`../cards/${id}.md`] || ''));

function loadDone() {
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

function useHashRoute() {
  const read = () => window.location.hash.replace(/^#\/?/, '');
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const onChange = () => {
      setRoute(read());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

function LevelTag({ level }) {
  return <span className={`final-level l${level}`}>{LEVELS[level].label}</span>;
}

function TopBar({ doneCount, onMenu }) {
  return (
    <header className="final-top">
      <div className="final-top-in">
        {onMenu && (
          <button type="button" className="final-menu-btn" onClick={onMenu} aria-label="打开目录">
            目录
          </button>
        )}
        <a className="final-brand" href="#/">
          离散数学 · 期末冲刺
        </a>
        <span className="final-progress" aria-label={`已掌握 ${doneCount} 张，共 ${ALL_CARDS.length} 张`}>
          <span className="final-progress-bar">
            <span style={{ width: `${(doneCount / ALL_CARDS.length) * 100}%` }} />
          </span>
          {doneCount}/{ALL_CARDS.length}
        </span>
        <a className="final-top-link" href="/">
          学习空间首页
        </a>
      </div>
    </header>
  );
}

function CardList({ module, done, currentId }) {
  return (
    <ol className="final-card-list">
      {module.cards.map((c, i) => (
        <li key={c.id}>
          <a href={`#/${c.id}`} className={'final-card-link' + (c.id === currentId ? ' current' : '')} aria-current={c.id === currentId ? 'page' : undefined}>
            <span className={'final-check' + (done[c.id] ? ' on' : '')} aria-hidden="true">
              {done[c.id] ? '✓' : `${module.code}${i + 1}`}
            </span>
            <span className="final-card-link-text">
              <span className="final-card-link-title">{c.title}</span>
              <span className="final-card-link-sub">{c.sub}</span>
            </span>
            <LevelTag level={c.level} />
          </a>
        </li>
      ))}
    </ol>
  );
}

function Overview({ done }) {
  const next = ALL_CARDS.find((c) => !done[c.id]) || ALL_CARDS[0];
  return (
    <main className="final-overview">
      <span className="eyebrow">Final Exam · Dr Patrick Chan · Rosen 教材</span>
      <h1 className="final-h1">期末考什么，每类题怎么拿分</h1>
      <p className="final-lead">
        全卷四个模块，{ALL_CARDS.length} 张考点卡。每张卡只回答五件事：这是什么、怎么考、固定解法、例题与英文标准答案、扣分点。标「必考」的先看。
      </p>
      <a className="final-cta" href={`#/${next.id}`}>
        {Object.keys(done).length ? `接着看：${next.title}` : `从第一张开始：${next.title}`}
      </a>

      <section className="final-signals" aria-label="老师给的考法提示">
        <h2 className="final-h2">老师给的考法提示</h2>
        <div className="final-signal-grid">
          {MODULES.slice(0, 4).map((m) => (
            <a key={m.id} className="final-signal" href={`#/${m.cards[0].id}`}>
              <span className="final-signal-exam">{m.exam}</span>
              <strong>{m.name}</strong>
              <span className="final-signal-ch">{m.chapters}</span>
              <span className="final-signal-text">{m.signal}</span>
            </a>
          ))}
        </div>
      </section>

      {MODULES.map((m) => (
        <section key={m.id} className="final-module">
          <div className="final-module-head">
            <h2 className="final-h2">{m.name}</h2>
            <span className="final-module-meta">
              {m.chapters} · {m.exam} · 已掌握 {m.cards.filter((c) => done[c.id]).length}/{m.cards.length}
            </span>
          </div>
          <CardList module={m} done={done} />
        </section>
      ))}
    </main>
  );
}

function CardView({ card, done, toggleDone }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const index = ALL_CARDS.findIndex((c) => c.id === card.id);
  const prev = ALL_CARDS[index - 1];
  const next = ALL_CARDS[index + 1];
  const source = sourceOf(card.id);

  useEffect(() => {
    setMenuOpen(false);
    document.querySelector('.final-side .final-card-link.current')?.scrollIntoView({ block: 'nearest' });
  }, [card.id]);

  return (
    <>
      <TopBar doneCount={Object.keys(done).length} onMenu={() => setMenuOpen((v) => !v)} />
      <div className="final-shell">
        <nav className={'final-side' + (menuOpen ? ' open' : '')} aria-label="考点目录">
          {MODULES.map((m) => (
            <div key={m.id} className="final-side-group">
              <div className="final-side-title">
                {m.name}
                <span>{m.exam}</span>
              </div>
              <CardList module={m} done={done} currentId={card.id} />
            </div>
          ))}
        </nav>

        <main className="final-main">
          <div className="final-card-head">
            <span className="eyebrow">
              {card.moduleName} · {card.code}
              {MODULES.find((m) => m.id === card.moduleId).cards.findIndex((c) => c.id === card.id) + 1}
            </span>
            <h1 className="final-h1">{card.title}</h1>
            <p className="final-card-sub">
              <LevelTag level={card.level} /> {LEVELS[card.level].hint} · {card.sub}
            </p>
          </div>

          <article className="final-article">
            {source ? <Markdown key={card.id} source={source} /> : <p className="final-empty">这张卡还在整理中。</p>}
          </article>

          <div className="final-foot">
            <button type="button" className={'final-done-btn' + (done[card.id] ? ' on' : '')} onClick={() => toggleDone(card.id)} aria-pressed={!!done[card.id]}>
              {done[card.id] ? '✓ 已掌握（点击取消）' : '这张卡我会了'}
            </button>
            <div className="final-pager">
              {prev ? <a href={`#/${prev.id}`}>← {prev.title}</a> : <a href="#/">← 全课地图</a>}
              {next ? <a href={`#/${next.id}`}>{next.title} →</a> : <a href="#/">回到全课地图 →</a>}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}

export default function App() {
  const route = useHashRoute();
  const [done, setDone] = useState(loadDone);
  const card = useMemo(() => ALL_CARDS.find((c) => c.id === route), [route]);

  const toggleDone = useCallback((id) => {
    setDone((cur) => {
      const nextDone = { ...cur };
      if (nextDone[id]) delete nextDone[id];
      else nextDone[id] = true;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDone));
      return nextDone;
    });
  }, []);

  useEffect(() => {
    document.title = card ? `${card.title} · 离散数学期末冲刺` : '离散数学期末冲刺';
  }, [card]);

  if (card) return <CardView card={card} done={done} toggleDone={toggleDone} />;
  return (
    <>
      <TopBar doneCount={Object.keys(done).length} />
      <Overview done={done} />
    </>
  );
}
