import { dsaPyExamples } from './dsaLessons'

export interface PyExample {
  id: string
  label: string
  code: string
}

export const pyExamples: PyExample[] = [
  { id: 'loop', label: 'A loop that adds up', code: `total = 0\nfor n in [3, 8, 15]:\n    total = total + n\nprint(total)` },
  { id: 'binary', label: 'Binary search', code: `def find(nums, target):\n    lo, hi = 0, len(nums) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if nums[mid] == target:\n            return mid\n        if nums[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1\n\nprint(find([3, 8, 15, 21, 34, 42, 57], 34))` },
  { id: 'fact', label: 'Recursion: factorial', code: `def fact(n):\n    if n <= 1:\n        return 1\n    return n * fact(n - 1)\n\nprint(fact(4))` },
  { id: 'fib', label: 'Recursion: Fibonacci', code: `def fib(n):\n    if n < 2:\n        return n\n    return fib(n - 1) + fib(n - 2)\n\nprint(fib(4))` },
  { id: 'bubble', label: 'Bubble sort', code: `def bubble(a):\n    n = len(a)\n    for i in range(n):\n        for j in range(n - 1 - i):\n            if a[j] > a[j + 1]:\n                a[j], a[j + 1] = a[j + 1], a[j]\n    return a\n\nprint(bubble([5, 2, 9, 1]))` },
  { id: 'linked', label: 'Linked list: reverse', code: `class Node:\n    def __init__(self, val, next=None):\n        self.val = val\n        self.next = next\n\nhead = Node(1, Node(2, Node(3)))\nprev, cur = None, head\nwhile cur:\n    cur.next, prev, cur = prev, cur, cur.next\nprint(prev.val)` },
  { id: 'bst', label: 'Binary search tree: insert', code: `class Node:\n    def __init__(self, key):\n        self.key = key\n        self.left = None\n        self.right = None\n\ndef insert(root, key):\n    if root is None:\n        return Node(key)\n    if key < root.key:\n        root.left = insert(root.left, key)\n    else:\n        root.right = insert(root.right, key)\n    return root\n\nroot = None\nfor k in [8, 3, 10, 1, 6]:\n    root = insert(root, k)\nprint(root.key)` },
  { id: 'dict', label: 'Count words with a dict', code: `counts = {}\nfor w in ['to', 'be', 'or', 'not', 'to', 'be']:\n    counts[w] = counts.get(w, 0) + 1\nprint(counts)` },
  { id: 'stack', label: 'Stack: balanced brackets', code: `def balanced(s):\n    stack = []\n    pairs = {')': '(', ']': '['}\n    for ch in s:\n        if ch in '([':\n            stack.append(ch)\n        elif not stack or stack.pop() != pairs[ch]:\n            return False\n    return not stack\n\nprint(balanced('([])'))` },
  ...dsaPyExamples,
  { id: 'bug', label: 'A program that crashes', code: `nums = [4, 8, 15]\ntotal = 0\nfor i in range(4):\n    total += nums[i]\nprint(total)` },
]
