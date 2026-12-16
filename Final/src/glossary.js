import { TERM_INDEX as logic } from '../../Logic-and-Proof/content/glossary.js';
import { TERM_INDEX as relation } from '../../Relation/content/glossary.js';
import { terms, graphTerms, countingTerms } from './terms.js';

// 后加入的同名词优先，例如 adjacent 在排列中指位置相邻，在图中指两点有边。
function makeGlossary(groups, subject, overrides = []) {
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
  for (const [name, zh, def] of overrides) index.set(name, { zh, def });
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
// 偏序和格中的 join 等术语与图论用法不同。
const orders = makeGlossary([countingTerms, graphTerms, terms], 'relation', [
  ['incomparable', '不可比的', 'a ≼ b 和 b ≼ a 都不成立。例如整除关系下的 5 与 13。'],
  ['meet', '交', 'a ∧ b 是 a 和 b 的最大下界。在按包含排序的幂集中，交运算就是取交集。'],
  ['join', '并', 'a ∨ b 是 a 和 b 的最小上界。在按包含排序的幂集中，并运算就是取并集。'],
  ['common upper bound', '公共上界', '同时大于等于所有给定元素的一个元素。'],
  ['minimal upper bounds', '极小上界', '没有其他上界严格小于它的上界。可能有多个，彼此不可比。'],
  ['strict partial order', '严格偏序', '去掉偏序中的相等情况。a ≺ b 要求 a ≼ b 且 a ≠ b。'],
  ['inclusion', '包含关系', 'A ⊆ B 表示 A 的每个元素都属于 B。'],
  ['nonempty subset', '非空子集', '原集合的一个子集，至少包含一个元素。'],
  ['prefix', '前缀', '从开头连续取出的一段，例如 ca 是 cat 的前缀。'],
  ['well-order', '良序', '每个非空子集都有最小元的全序。'],
  ['least common multiple', '最小公倍数', '能被给定正整数同时整除的最小正整数。'],
]);
const proofs = makeGlossary([countingTerms, graphTerms, terms], 'logic');

export function glossaryFor(id) {
  if (id === 'r8') return orders;
  if (id.startsWith('c')) return counting;
  if (id.startsWith('r')) return relations;
  if (id.startsWith('l')) return proofs;
  return glossary;
}
