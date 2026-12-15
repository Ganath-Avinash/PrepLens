import { dbmsLessons } from './dbmsLessons'
import { sqlAdvancedLessons } from './sqlAdvancedLessons'
import { dsaIntroLessons, dsaLessons } from './dsaLessons'

export type LessonTrack = 'python' | 'sql'

export interface Lesson {
  slug: string
  track: LessonTrack
  title: string
  summary: string
  minutes: number
  /** What the learner should be able to do afterwards. */
  outcomes: string[]
  /** Starter code loaded into the visualizer for the "try it" step. */
  starter: string
  /** SQL lessons: which sample database the starter runs on (default: school). */
  db?: 'school' | 'company'
}

export const lessons: Lesson[] = [
  ...dsaIntroLessons,
  {
    slug: 'binary-search',
    track: 'python',
    title: 'Binary search',
    summary: 'Halve a sorted list until the target is found, and see why it only takes a few steps.',
    minutes: 12,
    outcomes: ['Track lo, mid and hi on every pass', 'Explain why the list must be sorted', 'Spot the off-by-one that loops forever'],
    starter: `def find(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

print(find([3, 8, 15, 21, 34, 42, 57], 34))`,
  },
  {
    slug: 'linked-list',
    track: 'python',
    title: 'Linked lists',
    summary: 'Build nodes that point at each other, then reverse the list by moving three pointers.',
    minutes: 15,
    outcomes: ['Draw a node and its next pointer', 'Insert at the head and the tail', 'Reverse a list in place'],
    starter: `class Node:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

head = Node(1, Node(2, Node(3)))
prev, cur = None, head
while cur:
    cur.next, prev, cur = prev, cur, cur.next
print(prev.val)`,
  },
  {
    slug: 'recursion',
    track: 'python',
    title: 'Recursion and the call stack',
    summary: 'Watch frames pile up and unwind as a function calls itself.',
    minutes: 14,
    outcomes: ['Find the base case', 'Read the call stack at any step', 'Trace a return value back up'],
    starter: `def fact(n):
    if n <= 1:
        return 1
    return n * fact(n - 1)

print(fact(4))`,
  },
  ...dsaLessons,
  {
    slug: 'crud',
    track: 'sql',
    title: 'CRUD: create, read, update, delete',
    summary: 'The four things you do with data, and why a missing WHERE is dangerous.',
    minutes: 8,
    outcomes: ['Match INSERT, SELECT, UPDATE and DELETE to Create, Read, Update, Delete', 'Use WHERE to limit an UPDATE or DELETE', 'Spot a statement that would change every row'],
    starter: `UPDATE students
SET score = score + 5
WHERE city = 'Pune';`,
  },
  {
    slug: 'filtering-rows',
    track: 'sql',
    title: 'Filtering rows with WHERE',
    summary: 'See which rows survive a condition and which are dropped, row by row.',
    minutes: 10,
    outcomes: ['Write conditions with AND and OR', 'Know why NULL fails every comparison', 'Read the order clauses really run in'],
    starter: `SELECT name, city
FROM students
WHERE score >= 80
ORDER BY name;`,
  },
  {
    slug: 'joins',
    track: 'sql',
    title: 'Joining tables',
    summary: 'Match rows across two tables and see exactly where unmatched rows go.',
    minutes: 16,
    outcomes: ['Tell INNER from LEFT JOIN by the result', 'Pick the right join key', 'Find duplicate rows a join creates'],
    starter: `SELECT s.name, c.title
FROM students s
LEFT JOIN enrollments e ON e.student_id = s.id
LEFT JOIN courses c ON c.id = e.course_id;`,
  },
  {
    slug: 'group-by',
    track: 'sql',
    title: 'Grouping and HAVING',
    summary: 'Fold rows into groups, compute counts and averages, then filter the groups.',
    minutes: 14,
    outcomes: ['Group by one or more columns', 'Use COUNT, AVG and SUM', 'Know when to use HAVING instead of WHERE'],
    starter: `SELECT city, COUNT(*) AS students, AVG(score) AS avg_score
FROM students
GROUP BY city
HAVING COUNT(*) > 2;`,
  },
  {
    slug: 'acid',
    track: 'sql',
    title: 'Transactions and ACID',
    summary: 'Why a bank transfer either fully happens or not at all, and the four promises behind it.',
    minutes: 12,
    outcomes: ['Explain Atomicity, Consistency, Isolation and Durability', 'Say what BEGIN, COMMIT and ROLLBACK do', 'Explain what goes wrong without a transaction'],
    starter: `-- The playground runs one statement at a time,
-- so each statement here is its own transaction.
UPDATE students
SET score = score - 10
WHERE id = 1;`,
  },
  ...dbmsLessons,
  ...sqlAdvancedLessons,
]

export function lessonBySlug(slug: string | undefined) {
  return lessons.find((l) => l.slug === slug)
}
