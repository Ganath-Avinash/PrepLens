/*
  Interview prep roadmap, one ordered list of steps per track.
  A step is done when all its lessons are done, or when the learner ticks it
  (ticks live in localStorage under `ypb-interview-<id>`, see progress/interview.ts).
*/
import type { LessonTrack } from './lessons'

export interface RoadmapStep {
  id: string
  title: string
  /** What interviewers check at this step. */
  ask: string
  lessons: string[]
  /** Gallery topic for extra practice. */
  topic: string
}

export const ROADMAP: Record<LessonTrack, { title: string; blurb: string; library: string; steps: RoadmapStep[] }> = {
  python: {
    title: 'DSA with Python',
    blurb: 'The order most coding rounds build on: complexity first, then the core structures, then recursion and graphs.',
    library: '/app/interview/python',
    steps: [
      { id: 'py-bigo', title: 'Complexity and Big-O', ask: 'State the time and space of your solution, and spot a hidden O(n²).', lessons: ['big-o'], topic: 'Big-O' },
      { id: 'py-search', title: 'Arrays and binary search', ask: 'Halve a sorted range without an off-by-one.', lessons: ['binary-search'], topic: 'Searching' },
      { id: 'py-sort', title: 'Sorting', ask: 'Explain a simple sort and merge sort, and when stability matters.', lessons: ['simple-sorts', 'merge-sort'], topic: 'Sorting' },
      { id: 'py-hash', title: 'Hash maps and sets', ask: 'Trade memory for speed: count, dedupe and look up in O(1).', lessons: ['hash-maps'], topic: 'Hashing' },
      { id: 'py-stack', title: 'Stacks and queues', ask: 'Match brackets, and use a queue for level-by-level work.', lessons: ['stacks-queues'], topic: 'Stacks and queues' },
      { id: 'py-linked', title: 'Linked lists', ask: 'Move pointers safely: reverse, find the middle, detect a cycle.', lessons: ['linked-list'], topic: 'Linked lists' },
      { id: 'py-rec', title: 'Recursion', ask: 'Name the base case and read the call stack as it unwinds.', lessons: ['recursion'], topic: 'Recursion' },
      { id: 'py-graph', title: 'Trees and graphs', ask: 'Pick BFS or DFS and keep a visited set.', lessons: ['graph-search'], topic: 'Graphs' },
    ],
  },
  sql: {
    title: 'SQL and DBMS',
    blurb: 'What SQL rounds and DBMS viva questions cover, from the first SELECT to transactions.',
    library: '/app/dbms/interview',
    steps: [
      { id: 'sql-crud', title: 'CRUD and filtering', ask: 'Write SELECT, INSERT, UPDATE and DELETE with the right WHERE, and handle NULL.', lessons: ['crud', 'filtering-rows'], topic: 'Filtering' },
      { id: 'sql-join', title: 'Joins', ask: 'Choose INNER or LEFT JOIN and predict the row count.', lessons: ['joins'], topic: 'Joins' },
      { id: 'sql-group', title: 'Grouping and aggregates', ask: 'GROUP BY with COUNT, AVG and SUM, and WHERE versus HAVING.', lessons: ['aggregates', 'group-by'], topic: 'Aggregation' },
      { id: 'sql-sub', title: 'Subqueries and CTEs', ask: 'Nest a query, or name a step with WITH, to answer a two-part question.', lessons: ['subqueries'], topic: 'Subqueries' },
      { id: 'sql-design', title: 'Keys and normalization', ask: 'Pick primary and foreign keys, and normalize a table to 3NF.', lessons: ['keys-constraints', 'normalization'], topic: 'Keys and design' },
      { id: 'sql-index', title: 'Indexes', ask: 'Say when an index helps a query and what it costs on writes.', lessons: ['indexes'], topic: 'Indexes' },
      { id: 'sql-acid', title: 'Transactions and ACID', ask: 'Explain each ACID property with a bank transfer.', lessons: ['acid'], topic: 'Transactions' },
    ],
  },
}
