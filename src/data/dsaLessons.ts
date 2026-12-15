import type { Lesson } from './lessons'
import type { LessonContent } from './lessonContent'
import { BFS_CODE, BRACKETS_CODE, BUCKET_CODE, DFS_CODE, INSERTION_CODE, MERGE_CODE, PAIRS_CODE, QUEUE_CODE, SELECTION_CODE } from './dsaScenes'
import type { PyExample } from './pyExamples'

/* DSA (Python) lessons. Their animations live in dsaScenes.ts. */

/** Shown first in the DSA track. */
export const dsaIntroLessons: Lesson[] = [
  {
    slug: 'big-o',
    track: 'python',
    title: 'Big-O: how code slows down',
    summary: 'Count the steps a program takes and see how that count grows when the input doubles.',
    minutes: 10,
    outcomes: ['Count the work a loop does', 'Tell O(1), O(log n), O(n) and O(n²) apart', 'Spot a loop inside a loop as O(n²)'],
    starter: PAIRS_CODE,
  },
]

/** Shown after the existing DSA lessons. */
export const dsaLessons: Lesson[] = [
  {
    slug: 'stacks-queues',
    track: 'python',
    title: 'Stacks and queues',
    summary: 'Last in, first out versus first in, first out, and the problems each one solves.',
    minutes: 12,
    outcomes: ['Push and pop on a stack', 'Use a stack to check brackets', 'Use deque as a queue with append and popleft'],
    starter: BRACKETS_CODE,
  },
  {
    slug: 'simple-sorts',
    track: 'python',
    title: 'Bubble, selection and insertion sort',
    summary: 'Three ways to sort by comparing neighbours, and why all three are O(n²).',
    minutes: 16,
    outcomes: ['Trace a pass of bubble sort', 'Explain how selection and insertion sort grow a sorted part', 'Say which simple sort is fastest on nearly sorted data'],
    starter: INSERTION_CODE,
  },
  {
    slug: 'merge-sort',
    track: 'python',
    title: 'Merge sort',
    summary: 'Split the list in half until it is trivial, then merge sorted halves back together.',
    minutes: 15,
    outcomes: ['Split a list down to the base case', 'Merge two sorted lists with two pointers', 'Explain why merge sort is O(n log n)'],
    starter: MERGE_CODE,
  },
  {
    slug: 'hash-maps',
    track: 'python',
    title: 'Hash maps and dicts',
    summary: 'How a dict finds any key in one jump, and what happens when two keys land in the same bucket.',
    minutes: 12,
    outcomes: ['Count things with a dict and get', 'Explain what a hash function does', 'Say what a collision is and how buckets handle it'],
    starter: BUCKET_CODE,
  },
  {
    slug: 'graph-search',
    track: 'python',
    title: 'Graphs: BFS and DFS',
    summary: 'Walk a small graph two ways: ring by ring with a queue, or path by path with recursion.',
    minutes: 16,
    outcomes: ['Store a graph as an adjacency list', 'Run BFS with a queue and a seen set', 'Run DFS with recursion and say how it differs from BFS'],
    starter: BFS_CODE,
  },
]

export const dsaContent: Record<string, LessonContent> = {
  'big-o': {
    intro: [
      'Big-O describes how the amount of work grows as the input grows. It ignores the speed of your laptop and small constant costs, and keeps only the shape of the growth.',
      'Step through both programs below and watch the checks counter. One loop over n items does about n checks. A loop inside a loop does about n × n.',
    ],
    facts: [
      ['O(1)', 'constant: same work for any n. A dict lookup.'],
      ['O(log n)', 'halves the problem each step. Binary search: about 10 steps for 1,000 items.'],
      ['O(n)', 'one pass over the data. Finding the largest: 1,000 checks for 1,000 items.'],
      ['O(n log n)', 'good sorting, like merge sort: about 10,000 steps for 1,000 items.'],
      ['O(n²)', 'every pair. Nested loops: about 1,000,000 steps for 1,000 items.'],
      ['Worst case', 'Big-O usually describes the slowest input, like a target that is not there.'],
    ],
    quiz: [
      { q: 'A function loops once over a list of n items and does a fixed amount of work per item. What is its Big-O?', options: ['O(1)', 'O(n)', 'O(n²)', 'O(log n)'], answer: 1, why: 'The work grows in step with n: twice the items, twice the work.' },
      { q: 'pair_sum checks every pair. If the list grows from 1,000 to 2,000 items, the number of checks roughly…', options: ['Stays the same', 'Doubles', 'Quadruples', 'Goes up by 1,000'], answer: 2, why: 'For O(n²), doubling n multiplies the work by 2 × 2 = 4.' },
      { q: 'Which of these grows the slowest as n gets large?', options: ['O(n)', 'O(n log n)', 'O(log n)', 'O(n²)'], answer: 2, why: 'log n barely moves: about 10 for a thousand, about 20 for a million.' },
      { q: 'Why does Big-O drop constants, so that 3n steps is still O(n)?', options: ['Constants are always zero', 'It cares about how work grows with n, not the exact count', 'Python ignores them', 'Because 3 is small'], answer: 1, why: 'Big-O compares growth shapes. 3n and n both double when n doubles.' },
    ],
  },
  'stacks-queues': {
    intro: [
      'A stack is a pile: you add (push) and remove (pop) only at the top, so the last thing in is the first thing out (LIFO). In Python, a list with append and pop is a stack.',
      'A queue is a line: you add at the back and remove from the front, so the first thing in is the first thing out (FIFO). In Python, use collections.deque with append and popleft.',
    ],
    facts: [
      ['stack.append(x)', 'push x on top. O(1).'],
      ['stack.pop()', 'remove and return the top. O(1).'],
      ['queue.append(x)', 'join at the back. O(1).'],
      ['queue.popleft()', 'leave from the front. O(1) with deque, O(n) with list.pop(0).'],
      ['Stacks are used for', 'undo, the browser back button, bracket matching, the call stack and DFS.'],
      ['Queues are used for', 'printer jobs, task schedulers, message queues and BFS.'],
    ],
    quiz: [
      { q: 'You push 1, then 2, then 3 onto a stack, then pop once. What comes out?', options: ['1', '2', '3', 'Nothing'], answer: 2, why: 'A stack is last in, first out. 3 went in last, so it comes out first.' },
      { q: 'People join a queue in the order Asha, Ben, Chen. Who is served second?', options: ['Asha', 'Ben', 'Chen', 'Whoever is last'], answer: 1, why: 'A queue is first in, first out, so it serves in arrival order.' },
      { q: "Why does balanced('([)]') return False?", options: ['It has an odd number of brackets', "When ')' arrives, the top of the stack is '[', not '('", 'The stack is empty at the start', 'Square brackets are not allowed'], answer: 1, why: 'The closer must match the most recent unclosed opener, which is the top of the stack.' },
      { q: 'Why use deque.popleft() instead of list.pop(0) for a queue?', options: ['It sorts the queue', 'list.pop(0) shifts every other item, so it is O(n)', 'deque uses less memory', 'list.pop(0) does not exist'], answer: 1, why: 'Removing the first item of a list moves all the others down one place. deque removes it in O(1).' },
    ],
  },
  recursion: {
    intro: [
      'A recursive function solves a problem by calling itself on a smaller version of it. Every recursive function needs a base case: an input small enough to answer directly, without another call.',
      'Each call gets its own frame on the call stack, holding its own variables. Watch the frames pile up as fact calls itself, then unwind as each one returns its answer to the one below.',
    ],
    facts: [
      ['Base case', 'the input that is answered without recursing. Here, n <= 1.'],
      ['Recursive case', 'calls itself on a smaller input. Here, n * fact(n - 1).'],
      ['Call stack', 'one frame per running call. The newest is on top and finishes first.'],
      ['RecursionError', 'Python stops at about 1,000 frames, which usually means a missing base case.'],
    ],
    quiz: [
      { q: 'What stops a recursive function from calling itself forever?', options: ['A print statement', 'A base case', 'A global variable', 'The return type'], answer: 1, why: 'The base case returns without making another call, so the calls can unwind.' },
      { q: 'While fact(3) is running, where does fact(4) keep its variables?', options: ['Deleted', 'In a global', 'In its own frame on the call stack', 'Nowhere'], answer: 2, why: 'Each call gets its own frame, which stays until that call returns.' },
      { q: 'How many frames for fact are on the stack at the deepest point of fact(4)?', options: ['1', '2', '4', '24'], answer: 2, why: 'fact(4), fact(3), fact(2) and fact(1) are all waiting at once.' },
      { q: 'Which call returns first?', options: ['fact(4)', 'fact(1)', 'They return together', 'print'], answer: 1, why: 'The newest frame is on top of the stack, so the base case fact(1) finishes first and the others unwind after it.' },
    ],
  },
  'simple-sorts': {
    intro: [
      'Bubble, selection and insertion sort all build a sorted part of the list one item at a time, by comparing values and moving them a short way.',
      'Use the tabs to compare them on the same five numbers. Green cells are in their final sorted place, yellow cells are being compared.',
    ],
    facts: [
      ['Bubble sort', 'swap neighbours that are out of order. Each pass carries the largest value to the end.'],
      ['Selection sort', 'find the smallest of the unsorted part and swap it to the front.'],
      ['Insertion sort', 'take the next item and slide it left into the sorted part, like sorting cards in your hand.'],
      ['Cost', 'all three are O(n²) in the worst case. Insertion sort is close to O(n) on nearly sorted lists.'],
      ['In real code', "use Python's sorted() or list.sort(): Timsort, O(n log n)."],
    ],
    quiz: [
      { q: 'After the first full pass of bubble sort, which value is guaranteed to be in its final place?', options: ['The smallest', 'The largest', 'The middle one', 'None'], answer: 1, why: 'Each pass carries the largest remaining value all the way to the end.' },
      { q: 'Selection sort on [5, 2, 9, 1, 6]: what is the list after the first swap?', options: ['[1, 2, 9, 5, 6]', '[2, 5, 9, 1, 6]', '[1, 5, 9, 2, 6]', '[5, 2, 1, 9, 6]'], answer: 0, why: 'The smallest value, 1, is swapped with the first item, 5.' },
      { q: 'Which simple sort is fastest on a list that is already almost sorted?', options: ['Bubble sort', 'Selection sort', 'Insertion sort', 'They are all equal'], answer: 2, why: 'Each item only slides a step or two, so insertion sort does about n steps. Selection sort still scans everything.' },
      { q: 'Why are all three O(n²)?', options: ['They use recursion', 'Each of n items can be compared with up to n others', 'They copy the list', 'They sort twice'], answer: 1, why: 'A loop inside a loop over the list: about n × n / 2 comparisons.' },
    ],
  },
  'merge-sort': {
    intro: [
      'Merge sort is divide and conquer. Split the list in half, sort each half with merge sort, then merge the two sorted halves into one sorted list.',
      'Splitting stops at lists of one item, which are already sorted. Merging is easy because you only ever compare the front of each half. Watch the call stack grow as the list splits.',
    ],
    facts: [
      ['Divide', 'split at mid = len(a) // 2 until each piece has one item.'],
      ['Merge', 'two pointers i and j; take the smaller front item each time.'],
      ['Levels', 'a list of n items splits about log₂ n times.'],
      ['Cost', 'each level merges all n items: O(n log n) every time, even in the worst case.'],
      ['Space', 'merge builds new lists, so it uses O(n) extra memory.'],
      ['Stable', 'using <= keeps equal items in their original order.'],
    ],
    quiz: [
      { q: 'What is the base case of merge_sort?', options: ['The list is sorted', 'The list has 0 or 1 items', 'mid is 0', 'The list has 2 items'], answer: 1, why: 'A list with at most one item is already sorted, so it is returned as it is.' },
      { q: 'Merging [1, 6] and [3, 8]: what is taken first, second and third?', options: ['1, 3, 6', '1, 6, 3', '3, 1, 6', '1, 3, 8'], answer: 0, why: 'Compare the fronts each time: 1 vs 3 takes 1, 6 vs 3 takes 3, 6 vs 8 takes 6.' },
      { q: 'Why is merge sort O(n log n)?', options: ['It compares every pair', 'There are about log n levels of splitting, and each level does n work to merge', 'It uses a dict', 'It only looks at half the list'], answer: 1, why: 'log n levels × n work per level = n log n.' },
      { q: 'Compared with insertion sort, merge sort is better for…', options: ['A list that is already sorted', 'Very large random lists', 'Lists of one item', 'Saving memory'], answer: 1, why: 'On large random input, n log n is far smaller than n². Insertion sort wins only on tiny or nearly sorted lists.' },
    ],
  },
  'hash-maps': {
    intro: [
      'A hash map stores key and value pairs and finds a key in one jump instead of searching. Python’s dict is a hash map.',
      'The first tab uses a dict to count words. The second opens the box: a tiny hash table with five buckets and a simple hash function, so you can see where each key lands and what a collision looks like.',
    ],
    facts: [
      ['Hash function', 'turns a key into a number, then % size picks a bucket.'],
      ['Collision', 'two keys land in the same bucket. The bucket holds a small list of pairs.'],
      ['Lookup cost', 'O(1) on average; O(n) only if everything collides.'],
      ['counts.get(k, 0)', 'returns the value, or 0 when the key is missing, without an error.'],
      ['Keys must be hashable', 'str, int and tuple work. A list cannot be a key, because it can change.'],
      ['set', 'a hash map with keys only. `x in seen` is O(1).'],
    ],
    quiz: [
      { q: 'On average, how long does looking up a key in a dict take as the dict grows?', options: ['O(n)', 'O(log n)', 'O(1)', 'O(n²)'], answer: 2, why: 'The hash points straight to one bucket, so the time does not grow with the number of keys.' },
      { q: "In the hash table example, why do 'cat' and 'act' land in the same bucket?", options: ['They are both 3 letters long', 'Same letters give the same sum of character codes, so the same slot', 'Python put them there at random', 'Bucket 2 is the default'], answer: 1, why: 'The toy hash adds the character codes, and order does not change a sum. Real hash functions mix order in.' },
      { q: "What does counts.get('zebra', 0) return if 'zebra' is not a key?", options: ['None', 'A KeyError', '0', "'zebra'"], answer: 2, why: 'get returns its second argument when the key is missing.' },
      { q: 'Which of these cannot be used as a dict key?', options: ["'name'", '42', '(1, 2)', '[1, 2]'], answer: 3, why: 'A list can change after it is stored, which would change its hash, so Python does not allow it.' },
    ],
  },
  'graph-search': {
    intro: [
      'A graph is a set of nodes joined by edges, like cities and roads or people and friendships. In Python, a dict that maps each node to a list of its neighbours (an adjacency list) is the simplest way to store one.',
      'BFS visits nodes in rings, nearest first, using a queue. DFS follows one path as deep as it can before backing up, using recursion (the call stack). Both keep a seen set so they never visit a node twice.',
    ],
    facts: [
      ['Adjacency list', "graph['B'] == ['A', 'D', 'E']: the neighbours of B."],
      ['seen', 'a set of visited nodes, so cycles do not loop forever.'],
      ['BFS', 'queue, FIFO. Finds the path with the fewest edges.'],
      ['DFS', 'stack or recursion, LIFO. Good for exploring paths, mazes and cycles.'],
      ['Cost', 'both are O(V + E): every node and every edge is handled once.'],
    ],
    quiz: [
      { q: 'Which data structure does BFS use to decide which node to visit next?', options: ['A stack', 'A queue', 'A dict', 'A sorted list'], answer: 1, why: 'Nodes found first are visited first, which is FIFO: a queue.' },
      { q: 'In the example graph, what order does BFS from A visit the nodes?', options: ['A, B, D, E, F, C', 'A, B, C, D, E, F', 'A, C, F, E, B, D', 'A, D, E, F, B, C'], answer: 1, why: 'BFS finishes A’s neighbours (B, C) before going one more edge away (D, E, F).' },
      { q: 'Why do both searches keep a seen set?', options: ['To sort the nodes', 'To avoid visiting a node twice and looping forever on cycles', 'To count the edges', 'Python requires it'], answer: 1, why: 'A to B to A to B… would never end without remembering where you have been.' },
      { q: 'You need the route with the fewest hops between two stations. Which search fits?', options: ['DFS', 'BFS', 'Binary search', 'Merge sort'], answer: 1, why: 'BFS reaches every node at distance 1 before distance 2, so the first time it reaches the target is by a shortest route.' },
    ],
  },
}

/** Extra programs for the DSA playground's example list. */
export const dsaPyExamples: PyExample[] = [
  { id: 'selection', label: 'Selection sort', code: SELECTION_CODE },
  { id: 'insertion', label: 'Insertion sort', code: INSERTION_CODE },
  { id: 'merge', label: 'Merge sort', code: MERGE_CODE },
  { id: 'queue', label: 'Queue with deque', code: QUEUE_CODE },
  { id: 'hashtable', label: 'Hash table with buckets', code: BUCKET_CODE },
  { id: 'bfs', label: 'Graph: BFS', code: BFS_CODE },
  { id: 'dfs', label: 'Graph: DFS', code: DFS_CODE },
  { id: 'pairs', label: 'Big-O: every pair', code: PAIRS_CODE },
]
