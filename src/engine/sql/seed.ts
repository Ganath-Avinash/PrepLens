/*
  The sample school database every SQL lesson and the playground use.
  Built fresh for each run, so an INSERT or DELETE never changes the next query.
  Sana has no enrollments and one score is NULL on purpose: they make LEFT JOIN
  and NULL behaviour visible.
*/
export const SEED_SQL = `
CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT, score INTEGER);
INSERT INTO students VALUES
  (1,'Riya','Pune',91),(2,'Arjun','Delhi',64),(3,'Meera','Chennai',85),(4,'Kabir','Pune',72),
  (5,'Ananya','Delhi',88),(6,'Dev','Chennai',79),(7,'Isha','Mumbai',95),(8,'Rohan','Pune',58),
  (9,'Sana','Delhi',NULL),(10,'Tara','Mumbai',82);
CREATE TABLE courses (id INTEGER PRIMARY KEY, title TEXT NOT NULL, credits INTEGER);
INSERT INTO courses VALUES (1,'Data Structures',4),(2,'Databases',3),(3,'Operating Systems',4),(4,'Computer Networks',3);
CREATE TABLE enrollments (student_id INTEGER, course_id INTEGER, grade TEXT);
INSERT INTO enrollments VALUES
  (1,1,'A'),(1,2,'A'),(2,2,'C'),(3,1,'B'),(3,3,'A'),(4,2,'B'),(5,1,'A'),
  (5,2,'B'),(5,4,'A'),(6,3,'C'),(7,1,'A'),(7,2,'A'),(8,4,'D'),(10,3,'B');
`

export const SCHEMA = [
  { table: 'students', columns: ['id', 'name', 'city', 'score'] },
  { table: 'courses', columns: ['id', 'title', 'credits'] },
  { table: 'enrollments', columns: ['student_id', 'course_id', 'grade'] },
]

/*
  A small company database for window functions, string and date functions, recursive
  queries and the interview questions. Planted on purpose: salary ties (Karan and Sneha,
  Neha and Divya), employees who earn more than their manager (Rahul, Arjun), an employee
  with no department (Kabir), a department with nobody in it (Marketing), duplicate emails
  in people, and login streaks with gaps.
*/
export const COMPANY_SEED = `
CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
INSERT INTO departments VALUES (1,'Engineering'),(2,'Sales'),(3,'HR'),(4,'Marketing');
CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT NOT NULL, dept_id INTEGER, manager_id INTEGER, salary INTEGER, hire_date TEXT);
INSERT INTO employees VALUES
  (1,'Asha',1,NULL,150000,'2018-01-15'),(2,'Vikram',1,1,120000,'2019-03-01'),(3,'Neha',1,2,95000,'2020-06-10'),
  (4,'Rahul',1,2,125000,'2021-02-20'),(5,'Priya',2,1,110000,'2019-07-07'),(6,'Karan',2,5,70000,'2022-01-05'),
  (7,'Sneha',2,5,70000,'2022-04-18'),(8,'Arjun',2,5,115000,'2021-09-09'),(9,'Meera',3,1,80000,'2020-11-11'),
  (10,'Rohit',3,9,60000,'2023-03-03'),(11,'Divya',1,2,95000,'2023-05-22'),(12,'Kabir',NULL,1,50000,'2024-01-10');
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer TEXT, order_date TEXT, amount INTEGER);
INSERT INTO orders VALUES
  (1,'Riya','2024-01-05',1200),(2,'Arjun','2024-01-09',800),(3,'Riya','2024-01-20',450),(4,'Meera','2024-02-02',2300),
  (5,'Arjun','2024-02-14',650),(6,'Riya','2024-02-25',900),(7,'Meera','2024-03-03',300),(8,'Tara','2024-03-08',1500),
  (9,'Arjun','2024-03-15',1100),(10,'Riya','2024-03-28',700),(11,'Meera','2024-04-04',1250),(12,'Tara','2024-04-19',400);
CREATE TABLE logins (user_id INTEGER, login_date TEXT);
INSERT INTO logins VALUES
  (1,'2024-03-01'),(1,'2024-03-02'),(1,'2024-03-02'),(1,'2024-03-03'),(1,'2024-03-05'),(1,'2024-03-06'),
  (2,'2024-03-01'),(2,'2024-03-03'),(2,'2024-03-04'),(2,'2024-03-05'),(2,'2024-03-06'),
  (3,'2024-03-02'),(3,'2024-03-04');
CREATE TABLE sales (region TEXT, quarter TEXT, amount INTEGER);
INSERT INTO sales VALUES
  ('North','Q1',120),('North','Q2',150),('North','Q3',90),('North','Q4',200),
  ('South','Q1',80),('South','Q2',95),('South','Q4',130),('East','Q1',60),('East','Q3',110),('East','Q4',75);
CREATE TABLE people (id INTEGER PRIMARY KEY, email TEXT);
INSERT INTO people VALUES (1,'a@mail.com'),(2,'b@mail.com'),(3,'a@mail.com'),(4,'c@mail.com'),(5,'b@mail.com'),(6,'a@mail.com');
`

export const COMPANY_SCHEMA = [
  { table: 'employees', columns: ['id', 'name', 'dept_id', 'manager_id', 'salary', 'hire_date'] },
  { table: 'departments', columns: ['id', 'name'] },
  { table: 'orders', columns: ['id', 'customer', 'order_date', 'amount'] },
  { table: 'logins', columns: ['user_id', 'login_date'] },
  { table: 'sales', columns: ['region', 'quarter', 'amount'] },
  { table: 'people', columns: ['id', 'email'] },
]

export type DatasetId = 'school' | 'company'

/** The sample databases the playground can load. */
export const DATASETS: Record<DatasetId, { label: string; seed: string; schema: { table: string; columns: string[] }[] }> = {
  school: { label: 'School', seed: SEED_SQL, schema: SCHEMA },
  company: { label: 'Company', seed: COMPANY_SEED, schema: COMPANY_SCHEMA },
}
