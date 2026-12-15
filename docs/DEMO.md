# Demo script (about 3 minutes)

Open https://prototype-yourprepbuddy.vercel.app/ in a clean window and have a second tab ready on `/app/dsa/playground`.

## 1. The problem (20 s)
"When you learn code, you see the finished program but never what it does while it runs. YourPrepBuddy shows that, one step at a time, in the browser."

## 2. Landing page (15 s)
Scroll to the live trace demo and press the arrow keys. Point at the yellow line: "Yellow always means the line running now."

## 3. Python, DSA playground (80 s)
1. Continue as guest, open **DSA, Playground**.
2. Load **Binary search**, press **Visualize**. Step with the arrow keys. Point at the list: `lo`, `mid`, `hi` move and the box turns green.
3. Turn on **Read aloud**: the sentence under the code is spoken.
4. Load **Binary search tree: insert**: the tree draws itself as nodes are added.
5. Turn on **Predict mode**, click the line you think runs next. It says right or wrong.
6. Press **Explain** under the panels: the AI tutor explains this step in plain English.
7. Press **Share**: "The code travels in the link, no account needed."

## 4. SQL, DBMS playground (50 s)
1. Open **DBMS, Playground**, run the default query.
2. Step through the stages: FROM, WHERE (dropped rows are struck through), SELECT, ORDER BY.
3. Load the LEFT JOIN or GROUP BY and HAVING example to show rows being dropped or grouped.

## 5. Learn (20 s)
Open **DBMS, Learn, Transactions and ACID**: run the "crash inside a transaction" scenario and watch the total stay at 800. Then show a quiz answer with its explanation.

## 6. Close (10 s)
"Everything runs in your browser. Python runs on Pyodide, SQL on SQLite compiled to WebAssembly. No install, no sign-up."

## If something fails live
- Python is slow the first time (it downloads once): open the playground a minute early.
- If AI says "try again", skip step 6. Everything else works without it.
