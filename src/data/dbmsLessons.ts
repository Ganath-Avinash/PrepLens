/*
  DBMS lesson content: keys and constraints, aggregates, subqueries, normalization,
  indexes, and the animated joins lesson. Registered in lessons.ts and lessonContent.ts.
*/
import type { Lesson } from './lessons'
import type { LessonContent } from './lessonContent'
import { SEED_SQL } from '../engine/sql/seed'

/* ---------------- lessons (cards, outcomes, playground starters) ---------------- */

export const dbmsLessons: Lesson[] = [
  {
    slug: 'keys-constraints',
    track: 'sql',
    title: 'Keys and constraints',
    summary: 'Primary keys, foreign keys, UNIQUE, NOT NULL and CHECK: the rules that stop bad rows getting in.',
    minutes: 12,
    outcomes: ['Pick a primary key that identifies every row', 'Explain what a foreign key protects', 'Predict which INSERT a constraint will reject'],
    starter: `INSERT INTO students (id, name, city, score)
VALUES (1, 'Neel', 'Pune', 77);`,
  },
  {
    slug: 'aggregates',
    track: 'sql',
    title: 'Aggregate functions',
    summary: 'COUNT, SUM, AVG, MIN and MAX fold many rows into one number. See how each treats NULL.',
    minutes: 10,
    outcomes: ['Use COUNT, SUM, AVG, MIN and MAX', 'Tell COUNT(*) from COUNT(column)', 'Explain why an aggregate cannot go in WHERE'],
    starter: `SELECT COUNT(*) AS students,
       COUNT(score) AS with_score,
       AVG(score) AS avg_score
FROM students;`,
  },
  {
    slug: 'subqueries',
    track: 'sql',
    title: 'Subqueries',
    summary: 'A query inside a query. The inner one runs first and hands its answer to the outer one.',
    minutes: 14,
    outcomes: ['Compare against a value a subquery computes', 'Use IN and EXISTS with a subquery', 'Spot a correlated subquery that runs once per row'],
    starter: `SELECT name, score
FROM students
WHERE score > (SELECT AVG(score) FROM students)
ORDER BY score DESC;`,
  },
  {
    slug: 'normalization',
    track: 'sql',
    title: 'Normalization: 1NF to 3NF',
    summary: 'Split one messy table into clean ones, step by step, and see which repeated data each step removes.',
    minutes: 16,
    outcomes: ['Make a table 1NF: one value per cell', 'Remove partial dependencies for 2NF', 'Remove transitive dependencies for 3NF'],
    starter: `-- After normalizing, a JOIN puts the data back together.
SELECT s.name, c.title, e.grade
FROM enrollments e
JOIN students s ON s.id = e.student_id
JOIN courses c ON c.id = e.course_id;`,
  },
  {
    slug: 'indexes',
    track: 'sql',
    title: 'Indexes',
    summary: 'Why a lookup on an indexed column checks a handful of entries instead of every row.',
    minutes: 10,
    outcomes: ['Explain a full table scan', 'Explain how a sorted index finds a row fast', 'Say what an index costs on INSERT and UPDATE'],
    starter: `SELECT id, name, score
FROM students
WHERE name = 'Tara';`,
  },
]

/* ---------------- keys and constraints ---------------- */

const KEYS_SEED = `
PRAGMA foreign_keys = ON;
CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);
INSERT INTO departments VALUES (1,'CSE'),(2,'ECE');
CREATE TABLE staff (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  age INTEGER CHECK (age >= 18),
  dept_id INTEGER REFERENCES departments(id)
);
INSERT INTO staff VALUES (1,'riya@uni.edu','Riya',34,1),(2,'arjun@uni.edu','Arjun',41,2);
`

/* ---------------- aggregates and subqueries use the sample school data ---------------- */

export const dbmsContent: Record<string, LessonContent> = {
  joins: {
    intro: [
      'A join lines up rows from two tables that share a value, here a student id. Each matching pair becomes one row of the result.',
      'Pick a join type and step through it. Each student on the left is checked against every enrollment on the right. Watch what happens to Sana, who has no enrollments, and to the enrollment for student 7, who is not in the students table.',
    ],
    scene: 'join',
    facts: [
      ['INNER JOIN', 'only rows that match on both sides.'],
      ['LEFT JOIN', 'every left row; NULL where the right side has no match.'],
      ['RIGHT JOIN', 'every right row; NULL where the left side has no match.'],
      ['FULL OUTER JOIN', 'every row from both sides, matched where possible.'],
    ],
    quiz: [
      { q: 'A student with no enrollments still shows up in the result of…', options: ['INNER JOIN', 'LEFT JOIN from students', 'Both', 'Neither'], answer: 1, why: 'LEFT JOIN keeps every row from the left table, filling the missing side with NULL.' },
      { q: 'A student has 3 enrollments. How many rows does the join give for them?', options: ['1', '0', '3', '6'], answer: 2, why: 'A join makes one result row per matching pair, so the table can grow.' },
      { q: 'students RIGHT JOIN enrollments is the same as…', options: ['students INNER JOIN enrollments', 'enrollments LEFT JOIN students', 'students LEFT JOIN enrollments', 'A FULL JOIN'], answer: 1, why: 'A RIGHT JOIN keeps every row of the right table, which is a LEFT JOIN with the tables swapped.' },
    ],
  },

  'keys-constraints': {
    intro: [
      'Constraints are rules the database checks on every INSERT and UPDATE. A row that breaks one is rejected, so bad data never gets in.',
      'Step through the animation. Each step tries one real statement on a small staff table. Rejected statements leave the table unchanged.',
    ],
    sqlScene: {
      title: 'Constraints on a staff table',
      seed: KEYS_SEED,
      steps: [
        { sql: 'SELECT * FROM staff;', say: 'id is the PRIMARY KEY: every row has one, and no two rows share it. dept_id is a FOREIGN KEY that points at departments.id.' },
        { sql: `INSERT INTO staff\nVALUES (2, 'kabir@uni.edu', 'Kabir', 29, 1);`, say: 'Rejected. id 2 is already used, and a primary key must be unique, or we could not tell the rows apart.' },
        { sql: `INSERT INTO staff\nVALUES (3, 'riya@uni.edu', 'Kabir', 29, 1);`, say: 'Rejected. email is UNIQUE, and Riya already has this one. UNIQUE is like a primary key that is not the main id.' },
        { sql: `INSERT INTO staff (id, email, age, dept_id)\nVALUES (3, 'kabir@uni.edu', 29, 1);`, say: 'Rejected. name is NOT NULL, so a row without a name cannot be saved.' },
        { sql: `INSERT INTO staff\nVALUES (3, 'kabir@uni.edu', 'Kabir', 15, 1);`, say: 'Rejected. CHECK (age >= 18) is a custom rule, and 15 breaks it.' },
        { sql: `INSERT INTO staff\nVALUES (3, 'kabir@uni.edu', 'Kabir', 29, 9);`, say: 'Rejected. There is no department 9. The FOREIGN KEY makes sure every dept_id points at a real department.' },
        { sql: `INSERT INTO staff\nVALUES (3, 'kabir@uni.edu', 'Kabir', 29, 1);`, say: 'Accepted. Every rule holds, so the new row (highlighted) is saved.' },
        { sql: `SELECT s.name, d.name AS dept\nFROM staff s\nJOIN departments d ON d.id = s.dept_id;`, say: 'Because of the foreign key, this join always finds a department for every staff member.' },
      ],
    },
    facts: [
      ['PRIMARY KEY', 'identifies each row. Unique and never NULL.'],
      ['FOREIGN KEY', 'must match a primary key in another table.'],
      ['UNIQUE', 'no two rows may share the value.'],
      ['NOT NULL / CHECK', 'the value must exist / must pass a rule.'],
    ],
    quiz: [
      { q: 'Which constraint stops an enrollment from pointing at a student who does not exist?', options: ['UNIQUE', 'CHECK', 'FOREIGN KEY', 'NOT NULL'], answer: 2, why: 'A foreign key value must match a row in the table it references.' },
      { q: 'How is a PRIMARY KEY different from a UNIQUE column?', options: ['It allows duplicates', 'It also cannot be NULL, and a table has only one', 'It can only hold numbers', 'There is no difference'], answer: 1, why: 'Both forbid duplicates. A primary key also forbids NULL, and there is one per table.' },
      { q: 'An INSERT breaks a CHECK rule. What happens to the table?', options: ['The row is saved anyway', 'The bad column is set to NULL', 'Nothing: the row is rejected', 'The table is emptied'], answer: 2, why: 'The whole statement is rejected and the table stays as it was.' },
    ],
  },

  aggregates: {
    intro: [
      'An aggregate function reads a whole column and returns one value: how many, the total, the average, the smallest or the largest.',
      'Step through on the sample students table. Sana\'s score is NULL on purpose, so watch which functions count her.',
    ],
    sqlScene: {
      title: 'Aggregates on the students table',
      seed: SEED_SQL,
      steps: [
        { sql: 'SELECT name, score FROM students;', say: 'Ten students. One score is NULL (Sana has not taken the test).' },
        { sql: 'SELECT COUNT(*) AS rows_total\nFROM students;', say: 'COUNT(*) counts rows, whatever is in them: 10.' },
        { sql: 'SELECT COUNT(score) AS with_score\nFROM students;', say: 'COUNT(score) counts only rows where score is not NULL: 9. Every aggregate except COUNT(*) skips NULL.' },
        { sql: 'SELECT SUM(score) AS total,\n       AVG(score) AS average\nFROM students;', say: 'SUM adds the 9 scores. AVG is SUM divided by 9, not 10, because the NULL is skipped.' },
        { sql: 'SELECT MIN(score) AS lowest,\n       MAX(score) AS highest\nFROM students;', say: 'MIN and MAX pick the smallest and largest value.' },
        { sql: 'SELECT COUNT(DISTINCT city) AS cities\nFROM students;', say: 'DISTINCT inside COUNT counts different values only: 4 cities.' },
        { sql: 'SELECT name FROM students\nWHERE score = MAX(score);', say: 'An error. WHERE checks one row at a time, so it cannot know the MAX of all rows. The Subqueries lesson shows the fix.' },
        { sql: 'SELECT city, COUNT(*) AS students,\n       MAX(score) AS best\nFROM students\nGROUP BY city;', say: 'With GROUP BY, the aggregate runs once per group instead of once for the whole table.' },
      ],
    },
    facts: [
      ['COUNT(*)', 'number of rows, NULLs included.'],
      ['COUNT(col)', 'number of non-NULL values in col.'],
      ['SUM / AVG', 'total and mean of the non-NULL values.'],
      ['MIN / MAX', 'smallest and largest value.'],
    ],
    quiz: [
      { q: 'A column has values 10, NULL, 20. What is AVG of it?', options: ['10', '15', 'NULL', '30'], answer: 1, why: 'AVG skips NULL: (10 + 20) / 2 = 15.' },
      { q: 'The table has 10 rows and one score is NULL. COUNT(score) is…', options: ['10', '9', '1', 'NULL'], answer: 1, why: 'COUNT(column) counts only the values that are not NULL.' },
      { q: 'Why does WHERE score = MAX(score) fail?', options: ['MAX needs GROUP BY', 'WHERE looks at one row at a time, before any aggregate exists', 'score is a text column', 'MAX only works on ids'], answer: 1, why: 'Aggregates are computed over many rows, after WHERE. Use a subquery or HAVING.' },
    ],
  },

  subqueries: {
    intro: [
      'A subquery is a SELECT inside brackets, used inside another query. The inner query runs first, and its answer is plugged into the outer one.',
      'Step through. The playground shows the subquery as its own first stage, so you can see the value or list it hands over.',
    ],
    sqlScene: {
      title: 'Subqueries on the school data',
      seed: SEED_SQL,
      steps: [
        { sql: 'SELECT AVG(score) AS avg_score\nFROM students;', say: 'First, the inner query on its own: the average score is about 79.3.' },
        { sql: 'SELECT name, score\nFROM students\nWHERE score > (SELECT AVG(score)\n               FROM students);', say: 'Now the same query sits inside WHERE. It returns one value, so it can be compared with >. These are the students above average.' },
        { sql: 'SELECT name\nFROM students\nWHERE id IN (SELECT student_id\n             FROM enrollments\n             WHERE grade = \'A\');', say: 'With IN, the subquery returns a list of ids, and the outer query keeps students whose id is in that list.' },
        { sql: 'SELECT name\nFROM students s\nWHERE NOT EXISTS (\n  SELECT 1 FROM enrollments e\n  WHERE e.student_id = s.id);', say: 'This subquery uses s.id from the outer row, so it is correlated: it runs once per student. NOT EXISTS keeps students with no enrollments: Sana.' },
        { sql: 'SELECT city, avg_score\nFROM (SELECT city, AVG(score) AS avg_score\n      FROM students GROUP BY city)\nWHERE avg_score > 80;', say: 'A subquery in FROM acts as a temporary table. Here it gives one row per city, and the outer WHERE filters them.' },
        { sql: 'WITH city_avg AS (\n  SELECT city, AVG(score) AS avg_score\n  FROM students GROUP BY city)\nSELECT city, avg_score\nFROM city_avg\nWHERE avg_score > 80;', say: 'WITH gives the subquery a name first. Same result, but easier to read when queries grow.' },
      ],
    },
    facts: [
      ['Scalar subquery', 'returns one value, used with =, <, >.'],
      ['IN (subquery)', 'returns a list the outer value must be in.'],
      ['EXISTS (subquery)', 'true if the subquery returns any row.'],
      ['Correlated', 'uses the outer row, so it runs once per row.'],
    ],
    quiz: [
      { q: 'In WHERE score > (SELECT AVG(score) FROM students), which part runs first?', options: ['The outer SELECT', 'The subquery', 'Both at once', 'ORDER BY'], answer: 1, why: 'The inner query is computed first, then its value is used in the comparison.' },
      { q: 'A subquery refers to s.id from the outer query. It is…', options: ['Invalid', 'Correlated, run once per outer row', 'Run only once', 'A JOIN'], answer: 1, why: 'It depends on the current outer row, so SQL re-runs it for each one.' },
      { q: 'Which finds students with no enrollments?', options: ['WHERE EXISTS (…)', 'WHERE NOT EXISTS (…)', 'WHERE id = (…)', 'GROUP BY id'], answer: 1, why: 'NOT EXISTS is true when the subquery finds no matching enrollment.' },
    ],
  },

  normalization: {
    intro: [
      'Normalization splits a table that repeats itself into smaller tables, so each fact is stored once. Repeated facts go out of date: change a teacher in one row, forget another row, and the data now disagrees with itself.',
      'Step through one enrollment sheet going from unnormalized to 3NF. Highlighted cells are the problem each step fixes.',
    ],
    scene: 'normalize',
    facts: [
      ['1NF', 'one value per cell, no lists or repeating groups.'],
      ['2NF', '1NF, and no column depends on only part of the key.'],
      ['3NF', '2NF, and no column depends on another non-key column.'],
      ['Anomaly', 'an insert, update or delete problem caused by repeated data.'],
    ],
    quiz: [
      { q: 'A cell holds "DBMS, DSA". Which normal form does the table break?', options: ['1NF', '2NF', '3NF', 'None'], answer: 0, why: '1NF needs one value per cell. A list in a cell is a repeating group.' },
      { q: 'Key is (student_id, course_id) and course_title depends only on course_id. This breaks…', options: ['1NF', '2NF', '3NF', 'Nothing'], answer: 1, why: 'A column depending on only part of a composite key is a partial dependency, which 2NF removes.' },
      { q: 'In Students(id, name, dept, dept_head), dept_head depends on dept, not on id. Fixing this gives…', options: ['1NF', '2NF', '3NF', 'An index'], answer: 2, why: 'id → dept → dept_head is a transitive dependency. 3NF moves dept_head into a Departments table.' },
    ],
  },

  indexes: {
    intro: [
      'Without an index, finding one row means reading the table from top to bottom: a full table scan. An index is a separate, sorted copy of one column, with a pointer back to each row.',
      'Find Tara in a table of 16 students, first without an index and then with one. Count the comparisons.',
    ],
    scene: 'index',
    facts: [
      ['Full table scan', 'check every row: n comparisons for n rows.'],
      ['Index', 'a sorted copy of a column, so the search halves each step: about log₂ n.'],
      ['CREATE INDEX', 'CREATE INDEX idx_name ON students(name);'],
      ['Cost', 'every INSERT, UPDATE and DELETE must also update the index.'],
    ],
    quiz: [
      { q: 'A table has 1,000,000 rows and no index on email. Finding one email checks up to…', options: ['20 rows', '1,000 rows', '1,000,000 rows', '1 row'], answer: 2, why: 'Without an index, the database may have to scan every row.' },
      { q: 'With an index on email, it takes about…', options: ['20 steps', '500,000 steps', '1,000 steps', '1 step'], answer: 0, why: 'The index is sorted, so each step halves the search. 2 to the power 20 is about a million.' },
      { q: 'Why not put an index on every column?', options: ['Indexes make SELECT slower', 'Each index must be updated on every write and takes space', 'SQL allows only one index', 'Indexes delete NULLs'], answer: 1, why: 'Indexes speed up reads but slow down writes and use storage, so add them where you search often.' },
    ],
  },
}
