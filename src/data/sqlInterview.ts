/*
  The SQL interview library: the questions interviewers ask most, each with the tables it
  uses, a solution that runs on the Company sample database, and a short explanation.
  Shown by pages/app/dbms/Interview.tsx; "Run" opens the solution in the playground.
*/

export type InterviewCategory = 'Ranking and top N' | 'Duplicates' | 'Joins' | 'Aggregation' | 'Window functions' | 'Dates and streaks' | 'Pivot and reshape' | 'Recursive'

export interface InterviewQuestion {
  id: string
  title: string
  category: InterviewCategory
  level: 'Easy' | 'Medium' | 'Hard'
  /** The question as an interviewer would put it. */
  ask: string
  tables: string[]
  sql: string
  /** How the solution works, in two or three sentences. */
  why: string
  /** What to look at while stepping through it. */
  watch: string
}

export const interviewCategories: InterviewCategory[] = [
  'Ranking and top N',
  'Duplicates',
  'Joins',
  'Aggregation',
  'Window functions',
  'Dates and streaks',
  'Pivot and reshape',
  'Recursive',
]

export const interviewQuestions: InterviewQuestion[] = [
  {
    id: 'second-highest-salary',
    title: 'Second highest salary',
    category: 'Ranking and top N',
    level: 'Easy',
    ask: 'Return the second highest salary in the employees table. If there is none, return NULL.',
    tables: ['employees'],
    sql: `SELECT MAX(salary) AS second_highest
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);`,
    why: 'The subquery finds the top salary. The outer query takes the largest salary below it, which is the second highest even when the top salary is shared. MAX over no rows gives NULL, so the "none" case is handled for free.',
    watch: 'The SUBQUERY stage hands one value (150000) to WHERE, which drops only Asha.',
  },
  {
    id: 'nth-highest-salary',
    title: 'Nth highest salary (with ties)',
    category: 'Ranking and top N',
    level: 'Medium',
    ask: 'Return the 3rd highest distinct salary. Two people with the same salary count as one value.',
    tables: ['employees'],
    sql: `WITH ranked AS (
  SELECT name, salary,
    DENSE_RANK() OVER (ORDER BY salary DESC) AS r
  FROM employees
)
SELECT DISTINCT salary
FROM ranked
WHERE r = 3;`,
    why: 'DENSE_RANK gives equal salaries the same rank with no gaps, so rank 3 is always the third distinct value. RANK would skip numbers after a tie, and ROW_NUMBER would split the tie, so both can give the wrong answer.',
    watch: 'In the WITH stage, compare the r column on the tied 95000 and 70000 salaries.',
  },
  {
    id: 'top-n-per-group',
    title: 'Top 2 earners in each department',
    category: 'Ranking and top N',
    level: 'Medium',
    ask: 'For each department, list the two highest-paid employees. Include ties.',
    tables: ['employees', 'departments'],
    sql: `WITH ranked AS (
  SELECT d.name AS dept, e.name, e.salary,
    DENSE_RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS r
  FROM employees e
  JOIN departments d ON d.id = e.dept_id
)
SELECT dept, name, salary
FROM ranked
WHERE r <= 2
ORDER BY dept, salary DESC;`,
    why: 'PARTITION BY restarts the ranking in every department, so each department has its own 1 and 2. The filter has to happen outside, in the main query, because a window function cannot be used in the WHERE of the same SELECT.',
    watch: 'The WITH stage shows the rank restarting at 1 in each department; WHERE then drops everyone ranked 3 or lower.',
  },
  {
    id: 'highest-per-department',
    title: 'Highest-paid employee per department',
    category: 'Ranking and top N',
    level: 'Medium',
    ask: 'Show each department with the employee (or employees) who earn the most in it.',
    tables: ['employees', 'departments'],
    sql: `SELECT d.name AS dept, e.name, e.salary
FROM employees e
JOIN departments d ON d.id = e.dept_id
WHERE e.salary = (
  SELECT MAX(salary) FROM employees
  WHERE dept_id = e.dept_id
);`,
    why: "A correlated subquery finds the top salary of the current row's department, and WHERE keeps the rows that match it. Ties are kept automatically. The window version is RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) = 1.",
    watch: 'The subquery depends on the outer row, so it runs once per employee: watch WHERE drop everyone below their department maximum.',
  },
  {
    id: 'duplicate-emails',
    title: 'Find duplicate emails',
    category: 'Duplicates',
    level: 'Easy',
    ask: 'List every email that appears more than once in people, with how many times it appears.',
    tables: ['people'],
    sql: `SELECT email, COUNT(*) AS copies
FROM people
GROUP BY email
HAVING COUNT(*) > 1;`,
    why: 'GROUP BY folds the rows with the same email into one group, and COUNT(*) counts each group. HAVING then keeps only the groups with more than one row. WHERE cannot do this, because the count does not exist until after grouping.',
    watch: 'Watch the six rows slide into three groups at GROUP BY, then HAVING strike out c@mail.com.',
  },
  {
    id: 'delete-duplicates',
    title: 'Delete duplicate rows, keep one',
    category: 'Duplicates',
    level: 'Medium',
    ask: 'Delete duplicate emails from people, keeping only the row with the smallest id for each email.',
    tables: ['people'],
    sql: `DELETE FROM people
WHERE id NOT IN (
  SELECT MIN(id)
  FROM people
  GROUP BY email
);`,
    why: 'The subquery picks the id to keep for every email (the smallest). Every row whose id is not in that list is a duplicate and is deleted. The playground starts from fresh data each run, so you can try it safely.',
    watch: 'BEFORE shows six rows; DELETE strikes out ids 3, 5 and 6.',
  },
  {
    id: 'number-the-duplicates',
    title: 'Mark each copy of a duplicate',
    category: 'Duplicates',
    level: 'Medium',
    ask: 'Number the rows within each email so the first copy is 1, the second 2, and so on.',
    tables: ['people'],
    sql: `SELECT id, email,
  ROW_NUMBER() OVER (PARTITION BY email ORDER BY id) AS copy_no
FROM people
ORDER BY email, id;`,
    why: 'ROW_NUMBER restarts in each email partition. Any row with copy_no greater than 1 is a duplicate, which is the usual way to delete duplicates in databases that support deleting from a CTE.',
    watch: 'Each email is one colour band in the WINDOW stage.',
  },
  {
    id: 'earn-more-than-manager',
    title: 'Employees who earn more than their manager',
    category: 'Joins',
    level: 'Easy',
    ask: 'Find employees whose salary is higher than their own manager\'s salary.',
    tables: ['employees'],
    sql: `SELECT e.name AS employee, e.salary,
  m.name AS manager, m.salary AS manager_salary
FROM employees e
JOIN employees m ON m.id = e.manager_id
WHERE e.salary > m.salary;`,
    why: 'A self join: employees appears twice, as e (the employee) and m (the manager), linked by manager_id. After the join each row holds both salaries side by side, so a plain WHERE can compare them.',
    watch: 'At JOIN each employee row grows its manager\'s columns; WHERE keeps Rahul and Arjun.',
  },
  {
    id: 'employee-manager-names',
    title: 'Each employee with their manager\'s name',
    category: 'Joins',
    level: 'Easy',
    ask: 'List every employee next to their manager\'s name. Employees with no manager should still appear.',
    tables: ['employees'],
    sql: `SELECT e.name AS employee,
  COALESCE(m.name, '(no manager)') AS manager
FROM employees e
LEFT JOIN employees m ON m.id = e.manager_id;`,
    why: 'A LEFT self join keeps every employee, even Asha, whose manager_id is NULL and so matches nobody. COALESCE replaces the resulting NULL with readable text.',
    watch: 'The JOIN stage keeps 12 rows: Asha\'s manager columns are NULL.',
  },
  {
    id: 'departments-without-employees',
    title: 'Departments with no employees',
    category: 'Joins',
    level: 'Easy',
    ask: 'Which departments have nobody in them?',
    tables: ['departments', 'employees'],
    sql: `SELECT d.name
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.id
WHERE e.id IS NULL;`,
    why: 'The LEFT JOIN keeps every department. A department with no match gets NULL in every employee column, so WHERE e.id IS NULL finds exactly those. NOT EXISTS gives the same answer.',
    watch: 'At JOIN, Marketing is the only row with NULL employee columns.',
  },
  {
    id: 'count-per-department',
    title: 'Headcount per department, including empty ones',
    category: 'Aggregation',
    level: 'Easy',
    ask: 'Show every department with its number of employees. Departments with no one should show 0.',
    tables: ['departments', 'employees'],
    sql: `SELECT d.name, COUNT(e.id) AS headcount
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.id
GROUP BY d.id, d.name
ORDER BY headcount DESC;`,
    why: 'COUNT(e.id) counts only matched employees, so Marketing gets 0. COUNT(*) would count the NULL row the LEFT JOIN made and wrongly give 1. This COUNT(*) versus COUNT(column) difference is a favourite follow-up.',
    watch: 'GROUP BY folds the joined rows into four departments.',
  },
  {
    id: 'above-company-average',
    title: 'Departments paid above the company average',
    category: 'Aggregation',
    level: 'Medium',
    ask: 'List departments whose average salary is higher than the average salary of the whole company.',
    tables: ['employees', 'departments'],
    sql: `SELECT d.name, ROUND(AVG(e.salary)) AS avg_salary
FROM employees e
JOIN departments d ON d.id = e.dept_id
GROUP BY d.name
HAVING AVG(e.salary) > (SELECT AVG(salary) FROM employees);`,
    why: 'The subquery computes one company-wide average. HAVING compares each department\'s average with it. It must be HAVING, not WHERE, because the department average only exists after GROUP BY.',
    watch: 'The SUBQUERY stage gives one number; HAVING strikes out the departments below it.',
  },
  {
    id: 'above-department-average',
    title: 'Employees earning above their department average',
    category: 'Window functions',
    level: 'Medium',
    ask: 'Find employees who earn more than the average salary of their own department.',
    tables: ['employees'],
    sql: `WITH with_avg AS (
  SELECT name, dept_id, salary,
    AVG(salary) OVER (PARTITION BY dept_id) AS dept_avg
  FROM employees
)
SELECT name, dept_id, salary, ROUND(dept_avg) AS dept_avg
FROM with_avg
WHERE salary > dept_avg;`,
    why: 'AVG() OVER (PARTITION BY dept_id) puts the department average on every row without folding the rows, so each row can be compared with its own department. A correlated subquery works too, but runs once per row.',
    watch: 'The WITH stage shows the same dept_avg repeated on every row of a department.',
  },
  {
    id: 'running-total',
    title: 'Running total of orders',
    category: 'Window functions',
    level: 'Easy',
    ask: 'For each customer, show every order with a running total of what they have spent so far.',
    tables: ['orders'],
    sql: `SELECT customer, order_date, amount,
  SUM(amount) OVER (
    PARTITION BY customer
    ORDER BY order_date
  ) AS running_total
FROM orders
ORDER BY customer, order_date;`,
    why: 'SUM with ORDER BY inside OVER adds up the rows from the start of the partition to the current row. PARTITION BY customer restarts the total for each customer. Without ORDER BY you would get each customer\'s grand total on every row instead.',
    watch: 'In the WINDOW stage each customer is a colour band and running_total climbs inside it.',
  },
  {
    id: 'month-over-month',
    title: 'Month-over-month change in revenue',
    category: 'Window functions',
    level: 'Medium',
    ask: 'Show total revenue per month and how much it changed from the month before.',
    tables: ['orders'],
    sql: `WITH monthly AS (
  SELECT STRFTIME('%Y-%m', order_date) AS month,
    SUM(amount) AS revenue
  FROM orders
  GROUP BY month
)
SELECT month, revenue,
  LAG(revenue) OVER (ORDER BY month) AS prev_month,
  revenue - LAG(revenue) OVER (ORDER BY month) AS change
FROM monthly;`,
    why: 'The CTE folds orders into one row per month. LAG then reads the previous month\'s revenue, so the change is a simple subtraction. The first month has no previous one, so its change is NULL.',
    watch: 'WITH builds four monthly rows; WINDOW adds prev_month one row behind.',
  },
  {
    id: 'first-order-per-customer',
    title: 'First order of each customer',
    category: 'Window functions',
    level: 'Easy',
    ask: 'Return the first order (by date) of every customer.',
    tables: ['orders'],
    sql: `WITH numbered AS (
  SELECT customer, order_date, amount,
    ROW_NUMBER() OVER (PARTITION BY customer ORDER BY order_date) AS n
  FROM orders
)
SELECT customer, order_date, amount
FROM numbered
WHERE n = 1;`,
    why: 'ROW_NUMBER numbers each customer\'s orders by date, so n = 1 is their first. This "number, then filter" pattern solves any first, last or latest-per-group question.',
    watch: 'WHERE keeps exactly one row per customer.',
  },
  {
    id: 'median-salary',
    title: 'Median salary',
    category: 'Window functions',
    level: 'Hard',
    ask: 'Compute the median salary without a MEDIAN function.',
    tables: ['employees'],
    sql: `WITH ordered AS (
  SELECT salary,
    ROW_NUMBER() OVER (ORDER BY salary) AS rn,
    COUNT(*) OVER () AS n
  FROM employees
)
SELECT AVG(salary) AS median
FROM ordered
WHERE rn IN ((n + 1) / 2, (n + 2) / 2);`,
    why: 'Number the salaries in order and count them. For an odd count, (n + 1) / 2 and (n + 2) / 2 are the same middle row; for an even count they are the two middle rows, and AVG takes their mean. Integer division does the rounding.',
    watch: 'With 12 salaries, WHERE keeps rows 6 and 7, and the aggregate averages them.',
  },
  {
    id: 'consecutive-days',
    title: 'Users who logged in 3 days in a row',
    category: 'Dates and streaks',
    level: 'Hard',
    ask: 'Find users who logged in on at least three consecutive days. A user can log in more than once a day.',
    tables: ['logins'],
    sql: `WITH days AS (
  SELECT DISTINCT user_id, login_date FROM logins
), nexts AS (
  SELECT user_id, login_date,
    LEAD(login_date, 2) OVER (PARTITION BY user_id ORDER BY login_date) AS third
  FROM days
)
SELECT DISTINCT user_id
FROM nexts
WHERE JULIANDAY(third) - JULIANDAY(login_date) = 2;`,
    why: 'DISTINCT first removes repeat logins on the same day. LEAD(login_date, 2) looks two logins ahead; if that login is exactly 2 days later, the three days are consecutive.',
    watch: 'The second WITH stage shows third beside each login; WHERE keeps the rows where the gap is exactly 2 days.',
  },
  {
    id: 'gaps-and-islands',
    title: 'Login streaks (gaps and islands)',
    category: 'Dates and streaks',
    level: 'Hard',
    ask: 'For each user, list every streak of consecutive login days with its start, end and length.',
    tables: ['logins'],
    sql: `WITH days AS (
  SELECT DISTINCT user_id, login_date FROM logins
), islands AS (
  SELECT user_id, login_date,
    JULIANDAY(login_date)
      - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date) AS island
  FROM days
)
SELECT user_id, MIN(login_date) AS start_day,
  MAX(login_date) AS end_day, COUNT(*) AS days
FROM islands
GROUP BY user_id, island
ORDER BY user_id, start_day;`,
    why: 'Inside a streak, the date and the row number both go up by 1 each day, so date minus row number stays the same. A gap breaks it. That constant labels each island, and GROUP BY turns each island into one row.',
    watch: 'In the islands stage, rows of the same streak share one island value; GROUP BY folds each into a streak.',
  },
  {
    id: 'missing-dates',
    title: 'Daily logins, including days with none',
    category: 'Dates and streaks',
    level: 'Hard',
    ask: 'Show the number of logins for every day from 1 to 8 March 2024, with 0 on days nobody logged in.',
    tables: ['logins'],
    sql: `WITH RECURSIVE days(d) AS (
  SELECT '2024-03-01'
  UNION ALL
  SELECT DATE(d, '+1 day') FROM days WHERE d < '2024-03-08'
)
SELECT d AS day, COUNT(l.user_id) AS logins
FROM days
LEFT JOIN logins l ON l.login_date = d
GROUP BY d;`,
    why: 'GROUP BY on logins alone can only show days that have logins. A recursive CTE first generates every date, and the LEFT JOIN keeps dates with no match, which COUNT(l.user_id) turns into 0.',
    watch: 'Each RECURSE round adds one date; the LEFT JOIN keeps all eight, and 7 and 8 March count 0.',
  },
  {
    id: 'hires-per-year',
    title: 'Hires per year',
    category: 'Dates and streaks',
    level: 'Easy',
    ask: 'How many employees were hired each year?',
    tables: ['employees'],
    sql: `SELECT STRFTIME('%Y', hire_date) AS year,
  COUNT(*) AS hires
FROM employees
GROUP BY year
ORDER BY year;`,
    why: 'STRFTIME(\'%Y\', …) pulls the year out of the date text, and GROUP BY counts the rows per year. In other databases the same idea is EXTRACT(YEAR FROM hire_date) or YEAR(hire_date).',
    watch: 'Rows slide into their year groups at GROUP BY.',
  },
  {
    id: 'pivot-case',
    title: 'Pivot rows into columns with CASE',
    category: 'Pivot and reshape',
    level: 'Medium',
    ask: 'Turn the sales table into one row per region with a column for each quarter and a total.',
    tables: ['sales'],
    sql: `SELECT region,
  SUM(CASE WHEN quarter = 'Q1' THEN amount ELSE 0 END) AS q1,
  SUM(CASE WHEN quarter = 'Q2' THEN amount ELSE 0 END) AS q2,
  SUM(CASE WHEN quarter = 'Q3' THEN amount ELSE 0 END) AS q3,
  SUM(CASE WHEN quarter = 'Q4' THEN amount ELSE 0 END) AS q4,
  SUM(amount) AS total
FROM sales
GROUP BY region
ORDER BY total DESC;`,
    why: 'Each CASE keeps the amount only when the row belongs to its quarter and gives 0 otherwise. Summing per region then puts each quarter\'s amount in its own column. This "conditional aggregation" works in every database, unlike PIVOT.',
    watch: 'GROUP BY folds ten sales rows into three regions; SELECT spreads them across quarter columns.',
  },
  {
    id: 'share-of-total',
    title: 'Each employee\'s share of the department payroll',
    category: 'Pivot and reshape',
    level: 'Medium',
    ask: 'Show each employee\'s salary as a percentage of their department\'s total payroll.',
    tables: ['employees'],
    sql: `SELECT name, dept_id, salary,
  ROUND(100.0 * salary / SUM(salary) OVER (PARTITION BY dept_id), 1) AS pct_of_dept
FROM employees
WHERE dept_id IS NOT NULL
ORDER BY dept_id, pct_of_dept DESC;`,
    why: 'SUM() OVER (PARTITION BY dept_id) puts the department total on every row. Multiplying by 100.0 (not 100) forces decimal division, otherwise integer division would give 0 for most rows.',
    watch: 'The WINDOW stage colours each department; percentages in a band add up to 100.',
  },
  {
    id: 'most-direct-reports',
    title: 'Manager with the most direct reports',
    category: 'Aggregation',
    level: 'Easy',
    ask: 'Which manager has the most people reporting directly to them?',
    tables: ['employees'],
    sql: `SELECT m.name AS manager, COUNT(*) AS reports
FROM employees e
JOIN employees m ON m.id = e.manager_id
GROUP BY m.id, m.name
ORDER BY reports DESC
LIMIT 1;`,
    why: 'A self join pairs each employee with their manager, GROUP BY counts the employees per manager, and ORDER BY with LIMIT 1 picks the top. If two managers could tie, use RANK() instead of LIMIT.',
    watch: 'GROUP BY folds 11 employee rows into 4 managers.',
  },
  {
    id: 'org-chart-depth',
    title: 'Everyone under a manager, at any depth',
    category: 'Recursive',
    level: 'Hard',
    ask: 'List everyone who reports to Vikram, directly or indirectly, with how many levels below him they are.',
    tables: ['employees'],
    sql: `WITH RECURSIVE team AS (
  SELECT id, name, 0 AS depth
  FROM employees WHERE name = 'Vikram'
  UNION ALL
  SELECT e.id, e.name, t.depth + 1
  FROM employees e
  JOIN team t ON e.manager_id = t.id
)
SELECT name, depth
FROM team
WHERE depth > 0
ORDER BY depth, name;`,
    why: 'The anchor starts at Vikram. Each round finds the people whose manager is someone found in the round before, one level deeper. It stops when a round finds nobody, however deep the tree is.',
    watch: 'Watch each RECURSE round add the next level of reports.',
  },
]
