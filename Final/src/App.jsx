import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Markdown from '../../src/components/Markdown.jsx';
import { MODULES, ALL_CARDS, minutesOf, STORAGE_KEY } from './manifest.js';

import Term from '../../src/components/Term.jsx';
import { glossary, glossaryFor } from './glossary.js';

function withTerms(text, dictionary = glossary) {
  return text.split(dictionary.words).map((part, i) =>
    i % 2 ? <Term key={i} term={dictionary.lookup(part)}>{part}</Term> : part
  );
}

// 链接铺满卡片，术语按钮独立响应点击和键盘操作。
function StudyLink({ href, className = '', label, children, ...props }) {
  return (
    <span className={className + ' study-link'}>
      <a href={href} aria-label={label} {...props} />
      {children}
    </span>
  );
}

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
const sourceOf = (id) => {
  const raw = SOURCES[`../cards/${id}.md`];
  const labeled = raw.replace(/^### 例 (\d+) · /gm, (_, n) => n === '1' ? '### 主练 · ' : `### 加练 ${n - 1} · `);
  return glueMathPunct(breakSubparts(labeled));
};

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

function TimeTag({ minutes }) {
  return <span className="final-time">{minutes} 分钟</span>;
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
        <span className="final-progress" aria-label={`已完成 ${doneCount} 张，共 ${ALL_CARDS.length} 张`}>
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
          <StudyLink label={c.title} href={`#/${c.id}`} className={'final-card-link' + (c.id === currentId ? ' current' : '')} aria-current={c.id === currentId ? 'page' : undefined}>
            <span className={'final-check' + (done[c.id] ? ' on' : '')} aria-hidden="true">
              {done[c.id] ? '✓' : `${module.code}${i + 1}`}
            </span>
            <span className="final-card-link-text">
              <span className="final-card-link-title">{withTerms(c.title)}</span>
              <span className="final-card-link-sub">{withTerms(c.sub)}</span>
            </span>
            <TimeTag minutes={c.minutes} />
          </StudyLink>
        </li>
      ))}
    </ol>
  );
}

function Overview({ done }) {
  const remaining = ALL_CARDS.filter((c) => !done[c.id]);
  const next = remaining[0] || ALL_CARDS.at(-1);
  return (
    <main className="final-overview">
      <span className="eyebrow">离散数学 · 考前 3 小时</span>
      <h1 className="final-h1">100 分钟学概念、练题，20 分钟自测</h1>
      <p className="final-lead">
        每页先看概念和小例子，再试着回答「换个问法」。主练先写第一步，展开答案核对。加练有余力再做。另留 60 分钟休息和准备。
      </p>
      <StudyLink label={next.title} className="final-cta" href={`#/${next.id}`}>
        {!remaining.length ? '再练一次' : remaining.length === ALL_CARDS.length ? '从零开始' : '继续学习'} · {next.title} →
      </StudyLink>
      <span className="final-remaining">{remaining.length ? `剩余约 ${minutesOf(remaining)} 分钟` : '全部完成'}</span>

      <section className="final-signals" aria-label="复习顺序">
        <div className="final-signal-grid">
          {MODULES.map((m, i) => (
            <StudyLink label={m.name} key={m.id} className="final-signal" href={`#/${(m.cards.find(c => !done[c.id]) || m.cards[0]).id}`}>
              <span className="final-signal-ch">0{i + 1} · {minutesOf(m.cards)} 分钟</span>
              <strong>{m.name}</strong>
              <span className="final-signal-text">{m.signal}</span>
            </StudyLink>
          ))}
        </div>
      </section>

      {MODULES.map((m) => (
        <section key={m.id} className="final-module">
          <div className="final-module-head">
            <h2 className="final-h2">{withTerms(m.name)}</h2>
            <span className="final-module-meta">
              {m.exam} · {minutesOf(m.cards)} 分钟 · 已完成 {m.cards.filter((c) => done[c.id]).length}/{m.cards.length}
            </span>
          </div>
          <CardList module={m} done={done} />
        </section>
      ))}
    </main>
  );
}

const GRADES = ['没读懂', '读懂题意', '写出第一步', '得到结果', '有把握全对'];

function SelfTest({ source }) {
  const [intro, ...questions] = source.split(/(?=^### \d+)/m);
  const key = STORAGE_KEY + '.quiz';
  const [grades, setGrades] = useState(() => JSON.parse(sessionStorage.getItem(key) || '{}'));
  function save(next) {
    sessionStorage.setItem(key, JSON.stringify(next));
    setGrades(next);
  }
  const marks = Object.values(grades);
  return (
    <>
      <Markdown source={intro} />
      {questions.map((question, i) => (
        <section key={i}>
          <Markdown source={question} />
          <fieldset className="final-grades">
            <legend>第 {i + 1} 题自评</legend>
            {GRADES.map((label, grade) => (
              <button key={label} type="button" aria-pressed={grades[i] === grade}
                onClick={() => save({ ...grades, [i]: grade })}>{label}</button>
            ))}
          </fieldset>
        </section>
      ))}
      <section className="final-results" aria-live="polite">
        <h2 className="final-h2">已自评 {marks.length} / {questions.length} 题</h2>
        <p>写出结果也算读懂和动笔。目标仅供这十题自查。</p>
        {GRADES.slice(1).map((label, i) => (
          <div key={label}>
            <span>{label}</span>
            <strong>{marks.filter(grade => grade > i).length} 题</strong>
            <span>目标 {10 - i} 题</span>
          </div>
        ))}
        {marks.length > 0 && <button type="button" onClick={() => save({})}>清空自评</button>}
      </section>
    </>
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
                <div>{withTerms(m.name)}</div>
                <span>{m.exam}</span>
              </div>
              <CardList module={m} done={done} currentId={card.id} />
            </div>
          ))}
        </nav>

        <main className="final-main">
          <div className="final-card-head">
            <span className="eyebrow">
              {card.moduleName} · {card.code} · 第 {index + 1} / {ALL_CARDS.length} 张
            </span>
            <h1 className="final-h1">{withTerms(card.title)}</h1>
            <p className="final-card-sub">
              <TimeTag minutes={card.minutes} /> {withTerms(card.sub)}
            </p>
          </div>

          <article className="final-article">
            {card.moduleId === 'kit' ? <SelfTest source={source} /> :
              <Markdown key={card.id} source={source} glossary={glossaryFor(card.id)} renderTerms={withTerms} />}
          </article>

          <div className="final-foot">
            <button type="button" className={'final-done-btn' + (done[card.id] ? ' on' : '')} onClick={() => toggleDone(card.id)} aria-pressed={!!done[card.id]}>
              {done[card.id] ? '✓ 已完成（点击取消）' : '标记已完成'}
            </button>
            <div className="final-pager">
              {prev ? <StudyLink label={prev.title} href={`#/${prev.id}`}>← {withTerms(prev.title)}</StudyLink> : <a href="#/">← 复习路线</a>}
              {next ? <StudyLink label={next.title} href={`#/${next.id}`}>{withTerms(next.title)} →</StudyLink> : <a href="#/">回到复习路线 →</a>}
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
