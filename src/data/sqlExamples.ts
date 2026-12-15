export interface SqlExample {
  id: string
  label: string
  sql: string
}

export const sqlExamples: SqlExample[] = [
  { id: 'where', label: 'Filter rows (WHERE)', sql: `SELECT name, city\nFROM students\nWHERE score >= 80\nORDER BY name;` },
  { id: 'null', label: 'NULL never matches (WHERE)', sql: `SELECT name, score\nFROM students\nWHERE score < 70 OR score >= 70;` },
  { id: 'limit', label: 'Top 3 scores (ORDER BY, LIMIT)', sql: `SELECT name, score\nFROM students\nORDER BY score DESC\nLIMIT 3;` },
  { id: 'inner', label: 'Match two tables (INNER JOIN)', sql: `SELECT s.name, e.grade\nFROM students s\nINNER JOIN enrollments e ON e.student_id = s.id\nWHERE e.grade = 'A';` },
  { id: 'left', label: 'Keep unmatched rows (LEFT JOIN)', sql: `SELECT s.name, c.title\nFROM students s\nLEFT JOIN enrollments e ON e.student_id = s.id\nLEFT JOIN courses c ON c.id = e.course_id\nWHERE s.city = 'Delhi';` },
  { id: 'group', label: 'Count per city (GROUP BY)', sql: `SELECT city, COUNT(*) AS students, AVG(score) AS avg_score\nFROM students\nGROUP BY city\nHAVING COUNT(*) > 2\nORDER BY students DESC;` },
  { id: 'agg', label: 'One number for the whole table', sql: `SELECT COUNT(*) AS total, MAX(score) AS best\nFROM students;` },
  { id: 'subquery', label: 'Above average (subquery)', sql: `SELECT name, score\nFROM students\nWHERE score > (SELECT AVG(score) FROM students)\nORDER BY score DESC;` },
  { id: 'union', label: 'Combine two lists (UNION)', sql: `SELECT name FROM students WHERE score >= 90\nUNION\nSELECT s.name FROM students s\nJOIN enrollments e ON e.student_id = s.id\nWHERE e.grade = 'D';` },
  { id: 'with', label: 'Name a step first (WITH)', sql: `WITH city_avg AS (\n  SELECT city, AVG(score) AS avg_score\n  FROM students\n  GROUP BY city\n)\nSELECT city, avg_score\nFROM city_avg\nWHERE avg_score > 80;` },
  { id: 'insert', label: 'Add a row (INSERT)', sql: `INSERT INTO students (id, name, city, score)\nVALUES (11, 'Neel', 'Pune', 77);` },
  { id: 'update', label: 'Change rows (UPDATE)', sql: `UPDATE students\nSET score = score + 5\nWHERE city = 'Pune';` },
  { id: 'delete', label: 'Remove rows (DELETE)', sql: `DELETE FROM students\nWHERE score < 65;` },
]
