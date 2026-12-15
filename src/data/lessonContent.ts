import type { QuizQuestion } from '../components/Quiz'
import type { SqlSceneStep } from '../components/SqlScene'
import { dsaContent } from './dsaLessons'

export interface LessonContent {
  /** Short explanation paragraphs shown before the animation. */
  intro?: string[]
  scene?: 'crud' | 'acid'
  /** Term and one-line meaning, shown after the animation. */
  facts?: [string, string][]
  quiz?: QuizQuestion[]
}

export const CRUD_SEED = `
CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, status TEXT);
INSERT INTO books VALUES (1,'Atomic Habits','done'),(2,'The Pragmatic Programmer','reading'),(3,'Clean Code','to-read');
`

export const CRUD_STEPS: SqlSceneStep[] = [
  { sql: 'SELECT * FROM books;', say: 'Read. SELECT only looks at the data. Nothing in the table changes.' },
  { sql: `INSERT INTO books (id, title, status)\nVALUES (4, 'Dune', 'to-read');`, say: 'Create. INSERT adds a new row. The highlighted row is the one that was added.' },
  { sql: `UPDATE books\nSET status = 'reading'\nWHERE id = 4;`, say: 'Update. SET gives the new value and WHERE picks the rows. Only row 4 changed.' },
  { sql: `DELETE FROM books\nWHERE status = 'done';`, say: 'Delete. Rows matching the WHERE are removed. The struck-through row is the one that went.' },
  { sql: 'DELETE FROM books;', say: 'Careful: with no WHERE, DELETE removes every row. Always check the WHERE before you run an UPDATE or DELETE.' },
]

export const lessonContent: Record<string, LessonContent> = {
  crud: {
    intro: [
      'CRUD stands for Create, Read, Update and Delete: the four things you do with stored data. In SQL they are INSERT, SELECT, UPDATE and DELETE.',
      'Step through the animation. Each step runs one real statement on a small books table, and the table keeps the changes from the steps before it.',
    ],
    scene: 'crud',
    facts: [
      ['INSERT', 'adds new rows.'],
      ['SELECT', 'reads rows without changing them.'],
      ['UPDATE ... SET ... WHERE', 'changes columns in the rows that match.'],
      ['DELETE ... WHERE', 'removes the rows that match. No WHERE means every row.'],
    ],
    quiz: [
      { q: 'Which statement adds a new row to a table?', options: ['UPDATE', 'INSERT', 'SELECT', 'DELETE'], answer: 1, why: 'INSERT creates rows. UPDATE changes rows that already exist.' },
      { q: 'You run DELETE FROM books; with no WHERE. What happens?', options: ['Only the first row is deleted', 'Nothing, it needs a WHERE', 'Every row is deleted', 'You get an error'], answer: 2, why: 'Without a WHERE, the statement applies to all rows.' },
      { q: 'In an UPDATE, what does SET do?', options: ['Chooses which rows to change', 'Sorts the table', 'Creates the table', 'Gives the new values'], answer: 3, why: 'SET gives the new values. WHERE chooses which rows get them.' },
    ],
  },
  acid: {
    intro: [
      'A transaction groups several statements so they either all happen or none do. ACID names the four promises a database makes about transactions.',
      'Pick a scenario and step through a bank transfer of 100 from account A to account B. Watch the total: it should always come back to 800.',
    ],
    scene: 'acid',
    facts: [
      ['Atomicity', 'all or nothing. A half-finished transaction is undone.'],
      ['Consistency', 'the rules of the data still hold after a commit (here: money is not created or lost).'],
      ['Isolation', 'other users do not see a transaction\'s half-done work.'],
      ['Durability', 'once committed, the data survives a crash or power cut.'],
    ],
    quiz: [
      { q: 'The server crashes halfway through a transfer inside a transaction. What does the database do on restart?', options: ['Keeps the half-done changes', 'Undoes the unfinished transaction', 'Deletes both accounts', 'Runs the transfer twice'], answer: 1, why: 'That is Atomicity: all of the transaction happens, or none of it.' },
      { q: 'Which property says committed data survives a power cut?', options: ['Isolation', 'Atomicity', 'Durability', 'Consistency'], answer: 2, why: 'Durability: after COMMIT, the data is safely stored.' },
      { q: 'Which property hides one transaction\'s half-done work from other users?', options: ['Isolation', 'Durability', 'Consistency', 'Atomicity'], answer: 0, why: 'Isolation makes concurrent transactions behave as if they ran one after another.' },
    ],
  },
  'binary-search': {
    quiz: [
      { q: 'Binary search needs the list to be…', options: ['Short', 'Made of unique numbers', 'Sorted', 'Made of numbers only'], answer: 2, why: 'Each step throws away half the list by comparing with the middle. That only works if the order is known.' },
      { q: 'About how many comparisons does it take to search 1,000 sorted items?', options: ['500', '10', '100', '1,000'], answer: 1, why: 'Halving 1,000 again and again reaches 1 in about 10 steps (2 to the power 10 is about 1,000).' },
    ],
  },
  'linked-list': {
    quiz: [
      { q: 'To reverse a linked list in place you must keep track of…', options: ['Only the head', 'prev, cur and the next node', 'The length of the list', 'A copy of the list'], answer: 1, why: 'Before you redirect cur.next, you must remember the old next, or the rest of the list is lost.' },
      { q: 'What does the last node\'s next point to?', options: ['The head', 'Itself', 'None', 'The previous node'], answer: 2, why: 'None marks the end of the list.' },
    ],
  },
  recursion: {
    quiz: [
      { q: 'What stops a recursive function from calling itself forever?', options: ['A print statement', 'A base case', 'A global variable', 'The return type'], answer: 1, why: 'The base case returns without making another call, so the calls can unwind.' },
      { q: 'While fact(3) is running, where does fact(4) keep its variables?', options: ['Deleted', 'In a global', 'In its own frame on the call stack', 'Nowhere'], answer: 2, why: 'Each call gets its own frame, which stays until that call returns.' },
    ],
  },
  'filtering-rows': {
    quiz: [
      { q: 'WHERE score >= 80: what happens to a row where score is NULL?', options: ['It is kept', 'It is dropped', 'It is treated as 0 and dropped', 'It causes an error'], answer: 1, why: 'Comparing with NULL gives unknown, and WHERE keeps only rows that are true. Try the NULL example in the playground.' },
      { q: 'Which clause does SQL run first?', options: ['SELECT', 'ORDER BY', 'FROM', 'WHERE'], answer: 2, why: 'SQL finds the table first, then filters rows, and only near the end picks columns.' },
    ],
  },
  joins: {
    quiz: [
      { q: 'A student with no enrollments still shows up in the result of…', options: ['INNER JOIN', 'LEFT JOIN from students', 'Both', 'Neither'], answer: 1, why: 'LEFT JOIN keeps every row from the left table, filling the missing side with NULL.' },
      { q: 'A student has 3 enrollments. How many rows does the join give for them?', options: ['1', '0', '3', '6'], answer: 2, why: 'A join makes one result row per matching pair, so the table can grow.' },
    ],
  },
  'group-by': {
    quiz: [
      { q: 'Which clause filters groups after GROUP BY?', options: ['WHERE', 'HAVING', 'LIMIT', 'ORDER BY'], answer: 1, why: 'WHERE filters rows before grouping. HAVING filters the groups.' },
      { q: 'SELECT city, COUNT(*) FROM students GROUP BY city gives one row per…', options: ['City', 'Student', 'Course', 'Column'], answer: 0, why: 'GROUP BY folds all rows with the same value into one group.' },
    ],
  },
  ...dsaContent,
}
