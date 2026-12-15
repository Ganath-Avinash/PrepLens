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
