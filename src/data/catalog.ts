/*
  One searchable list of everything a learner can open: every lesson and every
  playground example, tagged with a topic and a difficulty. The gallery reads it.
  New lessons or examples show up automatically; add a tag here to file them.
*/
import { lessons } from './lessons'
import type { LessonTrack } from './lessons'
import { pyExamples } from './pyExamples'
import { sqlExamples } from './sqlExamples'
import { encodeCode } from '../lib/share'

export type Difficulty = 'easy' | 'medium' | 'hard'
export type CatalogKind = 'lesson' | 'example'

export interface CatalogItem {
  key: string
  kind: CatalogKind
  track: LessonTrack
  title: string
  summary: string
  topic: string
  difficulty: Difficulty
  /** Where clicking the card goes: a lesson page, or a playground with the code loaded. */
  to: string
  code: string
}

type Tag = [topic: string, difficulty: Difficulty]

const PY_EXAMPLE_TAGS: Record<string, Tag> = {
  loop: ['Basics', 'easy'],
  bug: ['Basics', 'easy'],
  pairs: ['Big-O', 'easy'],
  binary: ['Searching', 'medium'],
  fact: ['Recursion', 'easy'],
  fib: ['Recursion', 'medium'],
  bubble: ['Sorting', 'easy'],
  selection: ['Sorting', 'easy'],
  insertion: ['Sorting', 'easy'],
  merge: ['Sorting', 'hard'],
  linked: ['Linked lists', 'medium'],
  bst: ['Trees', 'medium'],
  dict: ['Hashing', 'easy'],
  hashtable: ['Hashing', 'medium'],
  stack: ['Stacks and queues', 'medium'],
  queue: ['Stacks and queues', 'easy'],
  bfs: ['Graphs', 'hard'],
  dfs: ['Graphs', 'hard'],
}

const SQL_EXAMPLE_TAGS: Record<string, Tag> = {
  where: ['Filtering', 'easy'],
  null: ['Filtering', 'medium'],
  limit: ['Sorting', 'easy'],
  inner: ['Joins', 'medium'],
  left: ['Joins', 'medium'],
  group: ['Aggregation', 'medium'],
  agg: ['Aggregation', 'easy'],
  subquery: ['Subqueries', 'hard'],
  union: ['Subqueries', 'hard'],
  with: ['Subqueries', 'hard'],
  insert: ['CRUD', 'easy'],
  update: ['CRUD', 'easy'],
  delete: ['CRUD', 'easy'],
}

const LESSON_TAGS: Record<string, Tag> = {
  'big-o': ['Big-O', 'easy'],
  'binary-search': ['Searching', 'medium'],
  'linked-list': ['Linked lists', 'medium'],
  recursion: ['Recursion', 'medium'],
  'stacks-queues': ['Stacks and queues', 'easy'],
  'simple-sorts': ['Sorting', 'easy'],
  'merge-sort': ['Sorting', 'hard'],
  'hash-maps': ['Hashing', 'medium'],
  'graph-search': ['Graphs', 'hard'],
  crud: ['CRUD', 'easy'],
  'filtering-rows': ['Filtering', 'easy'],
  joins: ['Joins', 'medium'],
  'group-by': ['Aggregation', 'medium'],
  acid: ['Transactions', 'medium'],
  'keys-constraints': ['Keys and design', 'easy'],
  aggregates: ['Aggregation', 'easy'],
  subqueries: ['Subqueries', 'hard'],
  normalization: ['Keys and design', 'hard'],
  indexes: ['Indexes', 'medium'],
}

const FALLBACK: Tag = ['Other', 'medium']
const firstLines = (code: string) => code.split('\n').filter((l) => l.trim() && !l.trim().startsWith('--')).slice(0, 2).join(' ').replace(/\s+/g, ' ')

export const PLAYGROUND: Record<LessonTrack, string> = { python: '/app/dsa/playground', sql: '/app/dbms/playground' }

export const catalog: CatalogItem[] = [
  ...lessons.map((l): CatalogItem => {
    const [topic, difficulty] = LESSON_TAGS[l.slug] ?? FALLBACK
    return { key: `lesson:${l.slug}`, kind: 'lesson', track: l.track, title: l.title, summary: l.summary, topic, difficulty, to: `/app/lessons/${l.slug}`, code: l.starter }
  }),
  ...pyExamples.map((ex): CatalogItem => {
    const [topic, difficulty] = PY_EXAMPLE_TAGS[ex.id] ?? FALLBACK
    return { key: `py:${ex.id}`, kind: 'example', track: 'python', title: ex.label, summary: firstLines(ex.code), topic, difficulty, to: `${PLAYGROUND.python}?code=${encodeCode(ex.code)}`, code: ex.code }
  }),
  ...sqlExamples.map((ex): CatalogItem => {
    const [topic, difficulty] = SQL_EXAMPLE_TAGS[ex.id] ?? FALLBACK
    return { key: `sql:${ex.id}`, kind: 'example', track: 'sql', title: ex.label, summary: firstLines(ex.sql), topic, difficulty, to: `${PLAYGROUND.sql}?code=${encodeCode(ex.sql)}`, code: ex.sql }
  }),
]

export const DIFFICULTY_LABEL: Record<Difficulty, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }

export function topicsFor(track: LessonTrack | 'all'): string[] {
  return [...new Set(catalog.filter((c) => track === 'all' || c.track === track).map((c) => c.topic))].sort()
}
