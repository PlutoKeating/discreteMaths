import { TERM_INDEX as logic } from '../../Logic-and-Proof/content/glossary.js';
import { TERM_INDEX as relation } from '../../Relation/content/glossary.js';
import { terms, graphTerms, countingTerms } from './terms.js';

// 后加入的同名词优先，例如 adjacent 在排列中指位置相邻，在图中指两点有边。
function makeGlossary(groups, subject) {
  const index = new Map([...logic, ...relation]);
  for (const [names, zh, def] of groups.flat()) {
    for (const name of names.split('|')) {
      const key = name.toLowerCase();
      if (subject === 'relation' && relation.has(key)) continue;
      if (subject === 'logic' && logic.has(key)) continue;
      index.set(key, { zh, def });
    }
  }
  if (subject === 'relation') {
    index.set('inverse', relation.get('inverse relation'));
    for (const word of ['class', 'classes']) index.set(word, relation.get('equivalence class'));
  }
  if (subject === 'logic') {
    index.set('domain', logic.get('domain'));
    index.set('class', { zh: '班级', def: '题中学生的取值范围通常限定在这个班。' });
  }
  const patterns = [...index.keys()].sort((a, b) => b.length - a.length);
  const lookup = (word) => {
    const term = index.get(word.toLowerCase());
    if (term) return { en: word, zh: term.zh, def: term.def };
  };
  const words = new RegExp('\\b(' + patterns.map((word) =>
    word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  ).join('|') + ')\\b', 'gi');
  return { patterns, lookup, words };
}

export const glossary = makeGlossary([countingTerms, terms, graphTerms]);
const counting = makeGlossary([graphTerms, terms, countingTerms]);
const relations = makeGlossary([countingTerms, graphTerms, terms], 'relation');
const proofs = makeGlossary([countingTerms, graphTerms, terms], 'logic');

export function glossaryFor(id) {
  if (id.startsWith('c')) return counting;
  if (id.startsWith('r')) return relations;
  if (id.startsWith('l')) return proofs;
  return glossary;
}
