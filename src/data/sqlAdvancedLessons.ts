/*
  Advanced SQL lessons: window functions, built-in functions, filtering operators,
  self / cross joins with set operators, and recursive queries. Each one steps through
  real statements on the sample databases (see SqlScene). Registered in lessons.ts
  and lessonContent.ts.
*/
import type { Lesson } from './lessons'
import type { LessonContent } from './lessonContent'
import { COMPANY_SEED, SEED_SQL } from '../engine/sql/seed'

export const sqlAdvancedLessons: Lesson[] = [
  {
    slug: 'sql-filtering-operators',
    track: 'sql',
    title: 'DISTINCT, LIKE, BETWEEN, IN and EXISTS',
    summary: 'The small operators that make WHERE precise: patterns, ranges, lists, existence and NULL.',
    minutes: 10,
    outcomes: ['Remove repeated rows with DISTINCT', 'Match text patterns with LIKE', 'Choose between IN, BETWEEN and EXISTS', 'Test for NULL correctly'],
    starter: `SELECT DISTINCT city
FROM students
WHERE name LIKE '%a%'
  AND score BETWEEN 60 AND 90;`,
  },
  {
    slug: 'sql-functions',
    track: 'sql',
    title: 'CASE, COALESCE and built-in functions',
    summary: 'Turn values into labels with CASE, fill NULLs with COALESCE, and reshape text, dates and numbers.',
    minutes: 14,
    outcomes: ['Write a CASE that buckets values', 'Replace NULL with COALESCE and avoid divide-by-zero with NULLIF', 'Use string, date and math functions'],
    starter: `SELECT name, salary,
  CASE WHEN salary >= 100000 THEN 'high' ELSE 'normal' END AS band,
  COALESCE(dept_id, 0) AS dept,
  STRFTIME('%Y', hire_date) AS joined
FROM employees;`,
    db: 'company',
  },
  {
    slug: 'window-ranking',
    track: 'sql',
    title: 'Window functions: ranking',
    summary: 'ROW_NUMBER, RANK, DENSE_RANK and NTILE number rows inside each partition without folding them.',
    minutes: 15,
    outcomes: ['Explain PARTITION BY and ORDER BY inside OVER', 'Tell ROW_NUMBER, RANK and DENSE_RANK apart on ties', 'Get the top N rows per group'],
    starter: `SELECT e.name, d.name AS dept, e.salary,
  RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS rnk
FROM employees e
JOIN departments d ON d.id = e.dept_id;`,
    db: 'company',
  },
  {
    slug: 'window-running',
    track: 'sql',
    title: 'Window functions: running totals, LAG and LEAD',
    summary: 'Running totals, moving averages and comparing a row with the one before it, all without GROUP BY.',
    minutes: 15,
    outcomes: ['Build a running total with SUM() OVER', 'Use a frame for a moving average', 'Compare rows with LAG and LEAD', 'Avoid the LAST_VALUE frame trap'],
    starter: `SELECT customer, order_date, amount,
  SUM(amount) OVER (PARTITION BY customer ORDER BY order_date) AS running_total,
  LAG(amount) OVER (PARTITION BY customer ORDER BY order_date) AS prev_amount
FROM orders;`,
    db: 'company',
  },
  {
    slug: 'sql-joins-sets',
    track: 'sql',
    title: 'Self joins, cross joins and set operators',
    summary: 'Join a table to itself, pair every row with every row, and stack results with UNION ALL, INTERSECT and EXCEPT.',
    minutes: 14,
    outcomes: ['Join a table to itself with two aliases', 'Predict the size of a CROSS JOIN', 'Choose UNION, UNION ALL, INTERSECT or EXCEPT'],
    starter: `SELECT e.name AS employee, m.name AS manager
FROM employees e
JOIN employees m ON m.id = e.manager_id
WHERE e.salary > m.salary;`,
    db: 'company',
  },
  {
    slug: 'recursive-cte',
    track: 'sql',
    title: 'Recursive queries (WITH RECURSIVE)',
    summary: 'A query that feeds on its own output: count, walk an org chart, or fill in missing dates, one round at a time.',
    minutes: 14,
    outcomes: ['Name the anchor and the recursive part', 'Explain when the recursion stops', 'Walk a hierarchy level by level'],
    starter: `WITH RECURSIVE chain AS (
  SELECT id, name, 0 AS level
  FROM employees WHERE manager_id IS NULL
  UNION ALL
  SELECT e.id, e.name, c.level + 1
  FROM employees e
  JOIN chain c ON e.manager_id = c.id
)
SELECT name, level FROM chain
ORDER BY level, name;`,
    db: 'company',
  },
]

const ORG = `WITH RECURSIVE chain AS (
  SELECT id, name, manager_id, 0 AS level
  FROM employees WHERE manager_id IS NULL
  UNION ALL
  SELECT e.id, e.name, e.manager_id, c.level + 1
  FROM employees e
  JOIN chain c ON e.manager_id = c.id
)
SELECT name, level FROM chain
ORDER BY level, name;`

export const sqlAdvancedContent: Record<string, LessonContent> = {
  'sql-filtering-operators': {
    intro: [
      'WHERE keeps the rows whose test is true. A handful of operators make those tests short and exact: DISTINCT removes repeats, LIKE matches patterns, BETWEEN checks a range, IN checks a list, and EXISTS asks whether a subquery finds anything.',
      'Step through on the school data. Rows that fail a test are struck through.',
    ],
    sqlScene: {
      title: 'Filtering operators on the students table',
      seed: SEED_SQL,
      steps: [
        { sql: 'SELECT DISTINCT city\nFROM students;', say: 'Ten students live in four cities. DISTINCT folds the repeats, so each city appears once.' },
        { sql: "SELECT name FROM students\nWHERE name LIKE 'R%';", show: 'WHERE', say: "LIKE 'R%' keeps names that start with R. % stands for any run of characters, even none." },
        { sql: "SELECT name FROM students\nWHERE name LIKE '_a%';", show: 'WHERE', say: "_ stands for exactly one character, so '_a%' means the second letter is a: Kabir, Sana, Tara." },
        { sql: 'SELECT name, score FROM students\nWHERE score BETWEEN 72 AND 88;', show: 'WHERE', say: 'BETWEEN includes both ends: Kabir (72) and Ananya (88) pass. Sana\'s NULL score fails, as NULL fails every comparison.' },
        { sql: "SELECT name, city FROM students\nWHERE city IN ('Pune', 'Mumbai');", show: 'WHERE', say: "IN ('Pune', 'Mumbai') is the same as city = 'Pune' OR city = 'Mumbai', only shorter." },
        { sql: 'SELECT name FROM students s\nWHERE EXISTS (\n  SELECT 1 FROM enrollments e\n  WHERE e.student_id = s.id);', show: 'WHERE', say: 'EXISTS is true when the subquery finds at least one row. Only Sana has no enrollment, so only she is dropped.' },
        { sql: 'SELECT name, score FROM students\nWHERE score = NULL;', say: 'No rows. NULL means unknown, so score = NULL is never true, not even for Sana.' },
        { sql: 'SELECT name, score FROM students\nWHERE score IS NULL;', say: 'IS NULL is the right test. It finds Sana.' },
      ],
    },
    facts: [
      ['DISTINCT', 'removes repeated result rows.'],
      ["LIKE 'a%' / '_a%'", '% is any run of characters, _ is exactly one.'],
      ['BETWEEN a AND b', 'a range that includes both ends.'],
      ['IN (…) / EXISTS (…)', 'in a list / the subquery returns any row.'],
      ['IS NULL', 'the only way to test for NULL.'],
    ],
    quiz: [
      { q: "Which names match LIKE '_i%'?", options: ['Riya and Dev', 'Riya and Isha', 'Riya only', 'Kabir and Riya'], answer: 2, why: '_ is exactly one character, so the second letter must be i. Of the ten students only Riya fits (Isha starts with I, Kabir has a second).' },
      { q: 'score BETWEEN 70 AND 80 keeps a score of 80?', options: ['Yes, both ends are included', 'No, the upper end is excluded', 'Only if there is an ORDER BY', 'Only for integers'], answer: 0, why: 'BETWEEN a AND b means >= a AND <= b.' },
      { q: 'Why does WHERE score = NULL return no rows?', options: ['NULL is stored as 0', 'Comparing with NULL gives unknown, never true', 'It needs quotes', 'It only works with IN'], answer: 1, why: 'Any comparison with NULL is unknown. Use IS NULL.' },
    ],
  },

  'sql-functions': {
    intro: [
      'Functions work on one row at a time and give one value back. CASE turns values into labels, COALESCE fills in NULLs, and string, date and math functions reshape a value without changing the table.',
      'Step through on the company data: 12 employees, one of them (Kabir) with no department.',
    ],
    sqlScene: {
      title: 'Functions on the employees table',
      seed: COMPANY_SEED,
      steps: [
        { sql: "SELECT name, salary,\n  CASE\n    WHEN salary >= 120000 THEN 'senior'\n    WHEN salary >= 80000 THEN 'mid'\n    ELSE 'junior'\n  END AS level\nFROM employees;", say: 'CASE checks the WHENs from the top and stops at the first true one. Vikram (120000) is senior; the second WHEN is never checked for him.' },
        { sql: 'SELECT name, dept_id,\n  COALESCE(dept_id, 0) AS dept\nFROM employees;', say: 'COALESCE gives the first value that is not NULL. Kabir has no department, so he gets 0.' },
        { sql: 'SELECT name,\n  salary / NULLIF(dept_id - 1, 0) AS ratio\nFROM employees;', say: 'For Engineering (dept 1), dept_id - 1 is 0. NULLIF turns that 0 into NULL, and dividing by NULL gives NULL instead of an error.' },
        { sql: "SELECT name,\n  UPPER(name) AS upper_name,\n  SUBSTR(name, 1, 3) AS first3,\n  LENGTH(name) AS len,\n  LOWER(name) || '@co.in' AS email\nFROM employees;", say: 'String functions: UPPER, SUBSTR (positions start at 1), LENGTH, and || to join text.' },
        { sql: "SELECT name, hire_date,\n  STRFTIME('%Y', hire_date) AS year,\n  DATE(hire_date, '+90 days') AS probation_end\nFROM employees;", say: "Dates are text like '2021-02-20'. STRFTIME picks out parts, and DATE with a modifier shifts the date." },
        { sql: 'SELECT name, salary,\n  ROUND(salary / 12.0, 1) AS monthly,\n  salary / 7 AS int_div,\n  salary % 7 AS remainder\nFROM employees;', say: 'Dividing two integers drops the decimals (salary / 7). Dividing by 12.0 keeps them, and ROUND tidies the result.' },
      ],
    },
    facts: [
      ['CASE WHEN … THEN … ELSE … END', 'the first true WHEN wins.'],
      ['COALESCE(a, b)', 'the first value that is not NULL.'],
      ['NULLIF(a, b)', 'NULL when a = b; guards against dividing by zero.'],
      ['UPPER, SUBSTR, LENGTH, ||', 'reshape text.'],
      ['DATE, STRFTIME, JULIANDAY', 'shift dates, read their parts, count days.'],
    ],
    quiz: [
      { q: "CASE WHEN x > 10 THEN 'a' WHEN x > 5 THEN 'b' ELSE 'c' END for x = 12 gives…", options: ["'a'", "'b'", "'a' and 'b'", "'c'"], answer: 0, why: 'CASE stops at the first WHEN that is true.' },
      { q: 'COALESCE(NULL, NULL, 7, 9) is…', options: ['NULL', '7', '9', '16'], answer: 1, why: 'COALESCE returns the first argument that is not NULL.' },
      { q: 'In SQLite, what is 7 / 2?', options: ['3.5', '3', '4', 'An error'], answer: 1, why: 'Integer divided by integer stays an integer. Write 7 / 2.0 or CAST to REAL for 3.5.' },
    ],
  },

  'window-ranking': {
    intro: [
      'A window function computes a value for each row from a group of related rows, its window, but unlike GROUP BY it keeps every row. OVER (PARTITION BY dept ORDER BY salary DESC) means: split the rows by department, sort each part by salary, then compute.',
      'Step through on the company data. The colour bands are the partitions, and the highlighted column is what the window function computed.',
    ],
    sqlScene: {
      title: 'Ranking employees by salary',
      seed: COMPANY_SEED,
      steps: [
        { sql: 'SELECT name, dept_id, salary\nFROM employees\nWHERE dept_id IS NOT NULL;', say: 'Eleven employees in three departments. Karan and Sneha earn the same, and so do Neha and Divya: watch the ties.' },
        { sql: 'SELECT name, salary,\n  ROW_NUMBER() OVER (ORDER BY salary DESC) AS rn\nFROM employees\nWHERE dept_id IS NOT NULL;', show: 'WINDOW', say: 'No PARTITION BY, so everyone is in one window. ROW_NUMBER counts 1, 2, 3 in salary order. Ties still get different numbers.' },
        { sql: 'SELECT name, dept_id, salary,\n  ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rn\nFROM employees\nWHERE dept_id IS NOT NULL;', show: 'WINDOW', say: 'With PARTITION BY dept_id, the numbering starts again at 1 in every department (each colour band).' },
        { sql: 'SELECT name, dept_id, salary,\n  RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk,\n  DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS dense\nFROM employees\nWHERE dept_id IS NOT NULL;', show: 'WINDOW', say: 'In Sales, Karan and Sneha tie at 70000. RANK gives both 3 (the next would be 5). DENSE_RANK also gives both 3 but leaves no gap.' },
        { sql: 'SELECT name, salary,\n  NTILE(4) OVER (ORDER BY salary DESC) AS quartile\nFROM employees;', show: 'WINDOW', say: 'NTILE(4) deals the 12 rows into 4 buckets of 3, in salary order: a quick way to find the top quarter.' },
        { sql: 'SELECT name, dept_id, salary FROM (\n  SELECT name, dept_id, salary,\n    DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS r\n  FROM employees\n  WHERE dept_id IS NOT NULL)\nWHERE r <= 2;', show: 'WHERE', say: 'Top 2 per department: rank inside a subquery, then filter. WHERE cannot use a window function directly, because WHERE runs first.' },
      ],
    },
    facts: [
      ['OVER (…)', 'makes an aggregate or ranking function a window function.'],
      ['PARTITION BY', 'splits rows into groups; the window restarts in each.'],
      ['ROW_NUMBER', '1, 2, 3, 4: always unique.'],
      ['RANK / DENSE_RANK', 'ties share a number: 1, 1, 3 / 1, 1, 2.'],
      ['NTILE(n)', 'deals the rows into n nearly equal buckets.'],
    ],
    quiz: [
      { q: 'Salaries 90, 80, 80, 70 in descending order. What does RANK() give the 70?', options: ['3', '4', '2', '5'], answer: 1, why: 'The two 80s share rank 2, and RANK skips to 4.' },
      { q: 'And DENSE_RANK() for the 70?', options: ['3', '4', '2', '1'], answer: 0, why: 'DENSE_RANK leaves no gaps: 1, 2, 2, 3.' },
      { q: 'How many rows does SELECT …, RANK() OVER (PARTITION BY dept_id …) FROM employees return for 12 employees?', options: ['One per department', '12', '1', 'It depends on the ties'], answer: 1, why: 'Window functions never fold rows. Every input row stays.' },
      { q: 'Why does WHERE RANK() OVER (…) <= 2 fail?', options: ['RANK needs GROUP BY', 'Window functions run after WHERE, so put them in a subquery or CTE', 'RANK cannot compare numbers', 'It needs DISTINCT'], answer: 1, why: 'Logical order: FROM, WHERE, GROUP BY, HAVING, then window functions, then SELECT.' },
    ],
  },

  'window-running': {
    intro: [
      'An aggregate like SUM becomes a window function when you add OVER. With ORDER BY inside OVER it becomes a running total: each row adds itself to the rows before it in its partition. LAG and LEAD reach one row back or forward.',
      'Step through on the orders table. Each colour band is one customer.',
    ],
    sqlScene: {
      title: 'Running totals and neighbours on orders',
      seed: COMPANY_SEED,
      steps: [
        { sql: 'SELECT customer, order_date, amount,\n  SUM(amount) OVER (PARTITION BY customer) AS customer_total\nFROM orders;', show: 'WINDOW', say: 'No ORDER BY in the window: every row of a customer gets the same total. Like GROUP BY, but no rows are folded.' },
        { sql: 'SELECT customer, order_date, amount,\n  SUM(amount) OVER (PARTITION BY customer ORDER BY order_date) AS running_total\nFROM orders;', show: 'WINDOW', say: 'Add ORDER BY and the sum runs from the first order up to this one: Arjun goes 800, 1450, 2550.' },
        { sql: 'SELECT order_date, amount,\n  ROUND(AVG(amount) OVER (\n    ORDER BY order_date\n    ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 1) AS avg_last_3\nFROM orders;', show: 'WINDOW', say: 'A frame picks the rows around each row. Here: this order and the two before it, a 3-order moving average.' },
        { sql: 'SELECT customer, order_date, amount,\n  LAG(amount) OVER (PARTITION BY customer ORDER BY order_date) AS prev_amount,\n  amount - LAG(amount) OVER (PARTITION BY customer ORDER BY order_date) AS change\nFROM orders;', show: 'WINDOW', say: "LAG reads the previous row's amount in the same partition. Each customer's first order has no previous one, so it gets NULL." },
        { sql: 'SELECT customer, order_date,\n  LEAD(order_date) OVER (PARTITION BY customer ORDER BY order_date) AS next_order\nFROM orders;', show: 'WINDOW', say: "LEAD looks forward: the date of the customer's next order, NULL for their last one." },
        { sql: 'SELECT name, dept_id, salary,\n  LAST_VALUE(name) OVER (PARTITION BY dept_id ORDER BY salary DESC) AS last_default,\n  LAST_VALUE(name) OVER (PARTITION BY dept_id ORDER BY salary DESC\n    ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS last_full\nFROM employees\nWHERE dept_id IS NOT NULL;', show: 'WINDOW', say: 'The trap: with ORDER BY the default frame ends at the current row, so LAST_VALUE just returns this row. Widen the frame to the whole partition to get the real last one.' },
      ],
    },
    facts: [
      ['SUM(x) OVER (PARTITION BY p)', 'the partition total on every row.'],
      ['SUM(x) OVER (… ORDER BY d)', 'a running total.'],
      ['ROWS BETWEEN 2 PRECEDING AND CURRENT ROW', 'a frame of this row and the two before.'],
      ['LAG(x) / LEAD(x)', 'x from the previous / next row.'],
      ['FIRST_VALUE / LAST_VALUE', 'x from the first / last row of the frame.'],
    ],
    quiz: [
      { q: 'Amounts 5, 3, 4 in date order. SUM(amount) OVER (ORDER BY date) gives…', options: ['12, 12, 12', '5, 8, 12', '5, 3, 4', '12, 7, 4'], answer: 1, why: 'With ORDER BY, each row sums everything from the start up to itself.' },
      { q: 'What does LAG(amount) give on the first row of a partition?', options: ['0', 'The same amount', 'NULL, unless a default is given', 'The last row of the previous partition'], answer: 2, why: 'There is no earlier row in the partition. LAG(amount, 1, 0) would give 0 instead.' },
      { q: 'LAST_VALUE(x) OVER (ORDER BY y) keeps returning the current row. Why?', options: ['A bug in SQLite', 'The default frame ends at the current row', 'ORDER BY is not allowed', 'It needs PARTITION BY'], answer: 1, why: 'Add ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING.' },
    ],
  },

  'sql-joins-sets': {
    intro: [
      'A self join puts the same table on both sides of a JOIN under two names, so one row can be matched with another row of the same table, like an employee with their manager. A CROSS JOIN pairs every row with every row. Set operators stack two results on top of each other.',
      'Step through on the company data.',
    ],
    sqlScene: {
      title: 'Self joins, cross joins and set operators',
      seed: COMPANY_SEED,
      steps: [
        { sql: 'SELECT e.name AS employee, m.name AS manager\nFROM employees e\nLEFT JOIN employees m ON m.id = e.manager_id;', say: 'employees appears twice: e is the employee, m is the manager. The LEFT JOIN keeps Asha, who has no manager (NULL).' },
        { sql: 'SELECT e.name, e.salary, m.name AS manager, m.salary AS mgr_salary\nFROM employees e\nJOIN employees m ON m.id = e.manager_id\nWHERE e.salary > m.salary;', show: 'WHERE', say: 'A classic interview question: who earns more than their manager? Rahul and Arjun survive the WHERE.' },
        { sql: 'SELECT d.name, s.quarter\nFROM departments d\nCROSS JOIN (SELECT DISTINCT quarter FROM sales) s;', say: '4 departments × 4 quarters = 16 rows. A CROSS JOIN has no ON: every pair is made. Useful for building a full grid to fill in.' },
        { sql: "SELECT customer FROM orders WHERE amount > 1000\nUNION ALL\nSELECT customer FROM orders WHERE order_date >= '2024-04-01';", say: 'UNION ALL stacks both lists and keeps duplicates: Meera appears three times and Tara twice.' },
        { sql: "SELECT customer FROM orders WHERE amount > 1000\nUNION\nSELECT customer FROM orders WHERE order_date >= '2024-04-01';", say: 'UNION removes the duplicates. It has to compare rows to do that, so UNION ALL is faster when duplicates are fine.' },
        { sql: "SELECT customer FROM orders WHERE amount > 1000\nINTERSECT\nSELECT customer FROM orders WHERE order_date >= '2024-04-01';", say: 'INTERSECT keeps only customers in both lists: big spenders who also ordered in April.' },
        { sql: "SELECT customer FROM orders WHERE amount > 1000\nEXCEPT\nSELECT customer FROM orders WHERE order_date >= '2024-04-01';", say: 'EXCEPT keeps customers in the first list but not the second.' },
        { sql: 'SELECT customer, COUNT(*) AS orders, SUM(amount) AS total\nFROM orders\nGROUP BY customer\nHAVING SUM(amount) > 3000;', show: 'HAVING', say: 'And HAVING, the filter for groups: WHERE removes rows before grouping, HAVING removes whole groups after.' },
      ],
    },
    facts: [
      ['Self join', 'the same table twice, under two aliases.'],
      ['CROSS JOIN', 'every row with every row: a × b rows.'],
      ['UNION / UNION ALL', 'stack two results; UNION removes duplicates.'],
      ['INTERSECT / EXCEPT', 'rows in both / rows in the first only.'],
      ['HAVING', 'filters groups after GROUP BY.'],
    ],
    quiz: [
      { q: 'A table with 5 rows CROSS JOIN a table with 3 rows gives…', options: ['8 rows', '15 rows', '5 rows', '3 rows'], answer: 1, why: 'Every row pairs with every row: 5 × 3.' },
      { q: 'Which keeps duplicate rows?', options: ['UNION', 'UNION ALL', 'INTERSECT', 'EXCEPT'], answer: 1, why: 'UNION ALL simply stacks the results.' },
      { q: 'In a self join, why are two aliases needed?', options: ['SQL needs two tables', 'To tell the two copies of the table apart', 'For speed', 'They are optional'], answer: 1, why: 'Without aliases, e.salary and m.salary would both just be salary.' },
    ],
  },

  'recursive-cte': {
    intro: [
      'WITH RECURSIVE builds a result in rounds. The anchor SELECT runs once. Then the recursive SELECT runs on the rows the last round added, again and again, until a round adds nothing. That makes it the tool for hierarchies (who reports to whom) and for generating rows (numbers, dates).',
      'Step through each round. New rows are highlighted.',
    ],
    sqlScene: {
      title: 'An org chart, one level per round',
      seed: COMPANY_SEED,
      steps: [
        { sql: 'WITH RECURSIVE nums(n) AS (\n  SELECT 1\n  UNION ALL\n  SELECT n + 1 FROM nums WHERE n < 5\n)\nSELECT n FROM nums;', show: 0, say: 'The anchor, SELECT 1, runs once: one row.' },
        { sql: 'WITH RECURSIVE nums(n) AS (\n  SELECT 1\n  UNION ALL\n  SELECT n + 1 FROM nums WHERE n < 5\n)\nSELECT n FROM nums;', show: 2, say: 'Each round, the recursive SELECT reads only the rows the last round added and adds n + 1.' },
        { sql: 'WITH RECURSIVE nums(n) AS (\n  SELECT 1\n  UNION ALL\n  SELECT n + 1 FROM nums WHERE n < 5\n)\nSELECT n FROM nums;', show: 'SELECT', say: 'When n reaches 5, WHERE n < 5 stops new rows, a round adds nothing, and the recursion ends. Without that WHERE it would never stop.' },
        { sql: ORG, show: 0, say: 'Now a hierarchy. The anchor finds the top of the tree: Asha, who has no manager. Level 0.' },
        { sql: ORG, show: 1, say: 'Round 1 joins employees to the rows found so far: everyone whose manager is Asha. Level 1.' },
        { sql: ORG, show: 2, say: 'Round 2 finds the people who report to those managers. Level 2.' },
        { sql: ORG, say: 'Round 3 finds nobody new, so the recursion stops, and the main SELECT sorts the whole chart by level.' },
      ],
    },
    facts: [
      ['Anchor', 'the first SELECT; runs once.'],
      ['Recursive part', 'refers to the CTE itself; runs on the last round\'s rows.'],
      ['UNION ALL', 'joins the anchor and the recursive part.'],
      ['Stop condition', 'a WHERE (or a join) that eventually adds no rows.'],
    ],
    quiz: [
      { q: 'In each round, the recursive SELECT reads…', options: ['The whole table', 'Only the rows added in the previous round', 'Only the anchor rows', 'Random rows'], answer: 1, why: 'That is why each round of the org chart finds exactly one more level.' },
      { q: 'What stops a recursive CTE?', options: ['A LIMIT inside the anchor', 'A round that adds no new rows', 'Reaching 100 rounds', 'ORDER BY'], answer: 1, why: 'The recursion ends when the recursive SELECT returns nothing.' },
      { q: 'WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n WHERE x < 3) SELECT COUNT(*) FROM n gives…', options: ['2', '3', '4', 'It never ends'], answer: 1, why: 'Rows 1, 2, 3. When x is 3, WHERE x < 3 adds nothing.' },
    ],
  },
}
