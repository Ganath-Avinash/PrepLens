import type { DatasetId } from '../engine/sql/seed'

export interface SqlExample {
  id: string
  label: string
  sql: string
  /** Which sample database it runs on (default: school). */
  db?: DatasetId
  group: string
}

const C = 'company' as const

export const sqlExamples: SqlExample[] = [
  // Basics, on the school data
  { group: 'Basics', id: 'where', label: 'Filter rows (WHERE)', sql: `SELECT name, city\nFROM students\nWHERE score >= 80\nORDER BY name;` },
  { group: 'Basics', id: 'null', label: 'NULL never matches (WHERE)', sql: `SELECT name, score\nFROM students\nWHERE score < 70 OR score >= 70;` },
  { group: 'Basics', id: 'limit', label: 'Top 3 scores (ORDER BY, LIMIT)', sql: `SELECT name, score\nFROM students\nORDER BY score DESC\nLIMIT 3;` },
  { group: 'Basics', id: 'inner', label: 'Match two tables (INNER JOIN)', sql: `SELECT s.name, e.grade\nFROM students s\nINNER JOIN enrollments e ON e.student_id = s.id\nWHERE e.grade = 'A';` },
  { group: 'Basics', id: 'left', label: 'Keep unmatched rows (LEFT JOIN)', sql: `SELECT s.name, c.title\nFROM students s\nLEFT JOIN enrollments e ON e.student_id = s.id\nLEFT JOIN courses c ON c.id = e.course_id\nWHERE s.city = 'Delhi';` },
  { group: 'Basics', id: 'group', label: 'Count per city (GROUP BY, HAVING)', sql: `SELECT city, COUNT(*) AS students, AVG(score) AS avg_score\nFROM students\nGROUP BY city\nHAVING COUNT(*) > 2\nORDER BY students DESC;` },
  { group: 'Basics', id: 'agg', label: 'One number for the whole table', sql: `SELECT COUNT(*) AS total, MAX(score) AS best\nFROM students;` },
  { group: 'Basics', id: 'subquery', label: 'Above average (subquery)', sql: `SELECT name, score\nFROM students\nWHERE score > (SELECT AVG(score) FROM students)\nORDER BY score DESC;` },
  { group: 'Basics', id: 'with', label: 'Name a step first (WITH)', sql: `WITH city_avg AS (\n  SELECT city, AVG(score) AS avg_score\n  FROM students\n  GROUP BY city\n)\nSELECT city, avg_score\nFROM city_avg\nWHERE avg_score > 80;` },
  { group: 'Basics', id: 'insert', label: 'Add a row (INSERT)', sql: `INSERT INTO students (id, name, city, score)\nVALUES (11, 'Neel', 'Pune', 77);` },
  { group: 'Basics', id: 'update', label: 'Change rows (UPDATE)', sql: `UPDATE students\nSET score = score + 5\nWHERE city = 'Pune';` },
  { group: 'Basics', id: 'delete', label: 'Remove rows (DELETE)', sql: `DELETE FROM students\nWHERE score < 65;` },

  // Filtering operators
  { group: 'Filtering', id: 'distinct', label: 'Unique values (DISTINCT)', sql: `SELECT DISTINCT city\nFROM students\nORDER BY city;` },
  { group: 'Filtering', id: 'like', label: 'Match a pattern (LIKE)', sql: `SELECT name, city\nFROM students\nWHERE name LIKE 'A%' OR name LIKE '_a%';` },
  { group: 'Filtering', id: 'between', label: 'A range (BETWEEN)', sql: `SELECT name, score\nFROM students\nWHERE score BETWEEN 70 AND 85\nORDER BY score;` },
  { group: 'Filtering', id: 'in', label: 'One of a list (IN)', sql: `SELECT name, city\nFROM students\nWHERE city IN ('Pune', 'Mumbai');` },
  { group: 'Filtering', id: 'exists', label: 'Has a match (EXISTS)', sql: `SELECT name\nFROM students s\nWHERE EXISTS (\n  SELECT 1 FROM enrollments e\n  WHERE e.student_id = s.id AND e.grade = 'A'\n);` },
  { group: 'Filtering', id: 'isnull', label: 'Missing values (IS NULL)', sql: `SELECT name, score\nFROM students\nWHERE score IS NULL;` },

  // Functions, on the company data
  { group: 'Functions', db: C, id: 'case', label: 'Buckets (CASE)', sql: `SELECT name, salary,\n  CASE\n    WHEN salary >= 120000 THEN 'senior'\n    WHEN salary >= 80000 THEN 'mid'\n    ELSE 'junior'\n  END AS level\nFROM employees\nORDER BY salary DESC;` },
  { group: 'Functions', db: C, id: 'coalesce', label: 'Fill in NULLs (COALESCE, NULLIF)', sql: `SELECT name,\n  COALESCE(dept_id, 0) AS dept,\n  COALESCE(manager_id, 'top') AS reports_to,\n  salary / NULLIF(dept_id - 1, 0) AS guarded\nFROM employees;` },
  { group: 'Functions', db: C, id: 'string', label: 'Text (UPPER, SUBSTR, ||)', sql: `SELECT name,\n  UPPER(name) AS shout,\n  SUBSTR(name, 1, 3) AS short,\n  LENGTH(name) AS letters,\n  LOWER(name) || '@company.in' AS email\nFROM employees;` },
  { group: 'Functions', db: C, id: 'date', label: 'Dates (STRFTIME, JULIANDAY)', sql: `SELECT name, hire_date,\n  STRFTIME('%Y', hire_date) AS year,\n  DATE(hire_date, '+90 days') AS probation_ends,\n  CAST(JULIANDAY('2025-01-01') - JULIANDAY(hire_date) AS INTEGER) AS days_by_2025\nFROM employees\nORDER BY hire_date;` },
  { group: 'Functions', db: C, id: 'math', label: 'Numbers (ROUND, ABS, %)', sql: `SELECT name, salary,\n  ROUND(salary / 12.0, 2) AS monthly,\n  ABS(salary - 100000) AS gap_from_100k,\n  salary % 7 AS remainder\nFROM employees;` },

  // Window functions, on the company data
  { group: 'Window functions', db: C, id: 'rank', label: 'Rank inside each department', sql: `SELECT e.name, d.name AS dept, e.salary,\n  ROW_NUMBER() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS row_num,\n  RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS rnk,\n  DENSE_RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS dense\nFROM employees e\nJOIN departments d ON d.id = e.dept_id;` },
  { group: 'Window functions', db: C, id: 'ntile', label: 'Split into quartiles (NTILE)', sql: `SELECT name, salary,\n  NTILE(4) OVER (ORDER BY salary DESC) AS quartile\nFROM employees;` },
  { group: 'Window functions', db: C, id: 'running', label: 'Running total (SUM OVER)', sql: `SELECT customer, order_date, amount,\n  SUM(amount) OVER (PARTITION BY customer ORDER BY order_date) AS running_total\nFROM orders;` },
  { group: 'Window functions', db: C, id: 'moving', label: 'Moving average (frame)', sql: `SELECT order_date, amount,\n  ROUND(AVG(amount) OVER (\n    ORDER BY order_date\n    ROWS BETWEEN 2 PRECEDING AND CURRENT ROW\n  ), 1) AS avg_last_3\nFROM orders;` },
  { group: 'Window functions', db: C, id: 'laglead', label: 'Previous and next row (LAG, LEAD)', sql: `SELECT customer, order_date, amount,\n  LAG(amount) OVER (PARTITION BY customer ORDER BY order_date) AS prev_amount,\n  LEAD(order_date) OVER (PARTITION BY customer ORDER BY order_date) AS next_order\nFROM orders;` },
  { group: 'Window functions', db: C, id: 'firstlast', label: 'First and last (FIRST_VALUE, LAST_VALUE)', sql: `SELECT name, dept_id, salary,\n  FIRST_VALUE(name) OVER w AS top_earner,\n  LAST_VALUE(name) OVER w AS lowest_earner\nFROM employees\nWHERE dept_id IS NOT NULL\nWINDOW w AS (\n  PARTITION BY dept_id ORDER BY salary DESC\n  ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING\n);` },
  { group: 'Window functions', db: C, id: 'share', label: 'Share of the total (SUM OVER partition)', sql: `SELECT name, dept_id, salary,\n  SUM(salary) OVER (PARTITION BY dept_id) AS dept_total,\n  ROUND(100.0 * salary / SUM(salary) OVER (PARTITION BY dept_id), 1) AS pct\nFROM employees;` },

  // Joins and set operators
  { group: 'Joins and sets', db: C, id: 'self', label: 'Employee and manager (self join)', sql: `SELECT e.name AS employee, m.name AS manager\nFROM employees e\nLEFT JOIN employees m ON m.id = e.manager_id;` },
  { group: 'Joins and sets', db: C, id: 'cross', label: 'Every pair (CROSS JOIN)', sql: `SELECT d.name AS dept, q.quarter\nFROM departments d\nCROSS JOIN (SELECT DISTINCT quarter FROM sales) q;` },
  { group: 'Joins and sets', id: 'union', label: 'Combine two lists (UNION)', sql: `SELECT name FROM students WHERE score >= 90\nUNION\nSELECT s.name FROM students s\nJOIN enrollments e ON e.student_id = s.id\nWHERE e.grade = 'D';` },
  { group: 'Joins and sets', id: 'unionall', label: 'Keep duplicates (UNION ALL)', sql: `SELECT city FROM students WHERE score >= 85\nUNION ALL\nSELECT city FROM students WHERE score < 65;` },
  { group: 'Joins and sets', id: 'intersect', label: 'In both (INTERSECT)', sql: `SELECT student_id FROM enrollments WHERE course_id = 1\nINTERSECT\nSELECT student_id FROM enrollments WHERE course_id = 2;` },
  { group: 'Joins and sets', id: 'except', label: 'In one, not the other (EXCEPT)', sql: `SELECT id FROM students\nEXCEPT\nSELECT student_id FROM enrollments;` },

  // Recursive queries
  { group: 'Recursive (WITH RECURSIVE)', db: C, id: 'count', label: 'Count 1 to 10', sql: `WITH RECURSIVE nums(n) AS (\n  SELECT 1\n  UNION ALL\n  SELECT n + 1 FROM nums WHERE n < 10\n)\nSELECT n, n * n AS square FROM nums;` },
  { group: 'Recursive (WITH RECURSIVE)', db: C, id: 'org', label: 'Org chart levels', sql: `WITH RECURSIVE chain AS (\n  SELECT id, name, 0 AS level\n  FROM employees WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.id, e.name, c.level + 1\n  FROM employees e\n  JOIN chain c ON e.manager_id = c.id\n)\nSELECT name, level FROM chain\nORDER BY level, name;` },
  { group: 'Recursive (WITH RECURSIVE)', db: C, id: 'dates', label: 'Fill in missing dates', sql: `WITH RECURSIVE days(d) AS (\n  SELECT '2024-03-01'\n  UNION ALL\n  SELECT DATE(d, '+1 day') FROM days WHERE d < '2024-03-06'\n)\nSELECT d, COUNT(l.user_id) AS logins\nFROM days\nLEFT JOIN logins l ON l.login_date = d\nGROUP BY d;` },
]

/** Example groups in display order. */
export const sqlExampleGroups = [...new Set(sqlExamples.map((e) => e.group))]
