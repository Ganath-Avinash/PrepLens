import type { Scene, SceneBox, SceneFrame, SceneGraph } from '../components/DsaScene'

/*
  Frames for the DSA lesson animations. Each generator simulates its Python program
  step by step, so the numbers on screen always match what the code really does.
*/

/** Returns a lookup from a unique piece of a line to its 1-based line number. */
function lineOf(code: string) {
  const lines = code.split('\n')
  return (snippet: string) => {
    const i = lines.findIndex((l) => l.includes(snippet))
    if (i < 0) throw new Error(`Scene line not found: ${snippet}`)
    return i + 1
  }
}

const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i)
const show = (xs: (string | number)[]) => `[${xs.join(', ')}]`
const q = (s: string) => `'${s}'`

/* ---------------- Sorting ---------------- */

const START = [5, 2, 9, 1, 6]

export const BUBBLE_CODE = `def bubble(a):
    n = len(a)
    for i in range(n):
        for j in range(n - 1 - i):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
    return a

print(bubble([5, 2, 9, 1, 6]))`

function bubbleFrames(): SceneFrame[] {
  const a = [...START]
  const n = a.length
  const L = lineOf(BUBBLE_CODE)
  const done = (k: number) => range(n - k, n)
  const f: SceneFrame[] = [{ line: L('print('), say: 'Call bubble with five numbers in no order.', boxes: [{ name: 'a', items: [...a] }] }]
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - 1 - i; j++) {
      const big = a[j] > a[j + 1]
      const box = (): SceneBox => ({ name: 'a', items: [...a], active: [j, j + 1], done: done(i), tags: { [j]: 'j', [j + 1]: 'j+1' } })
      f.push({ line: L('if a[j] > a[j + 1]'), vars: [['i', `${i}`], ['j', `${j}`]], boxes: [box()], say: big ? `${a[j]} is bigger than ${a[j + 1]}: these two are in the wrong order.` : `${a[j]} is not bigger than ${a[j + 1]}: leave them.` })
      if (big) {
        ;[a[j], a[j + 1]] = [a[j + 1], a[j]]
        f.push({ line: L('a[j], a[j + 1] ='), vars: [['i', `${i}`], ['j', `${j}`]], boxes: [box()], say: `Swap them. The bigger value, ${a[j + 1]}, moves one place to the right.` })
      }
    }
    f.push({ line: L('for i in range(n)'), vars: [['i', `${i}`]], boxes: [{ name: 'a', items: [...a], done: done(i + 1) }], say: `Pass ${i + 1} is over. The biggest value left, ${a[n - 1 - i]}, has "bubbled" to its final place.` })
  }
  f.push({ line: L('return a'), boxes: [{ name: 'a', items: [...a], done: range(0, n) }], say: 'Sorted. Bubble sort compared 4 + 3 + 2 + 1 = 10 pairs for 5 items: about n² / 2, so O(n²).', out: show(a) })
  return f
}

export const SELECTION_CODE = `def selection(a):
    n = len(a)
    for i in range(n):
        smallest = i
        for j in range(i + 1, n):
            if a[j] < a[smallest]:
                smallest = j
        a[i], a[smallest] = a[smallest], a[i]
    return a

print(selection([5, 2, 9, 1, 6]))`

function selectionFrames(): SceneFrame[] {
  const a = [...START]
  const n = a.length
  const L = lineOf(SELECTION_CODE)
  const f: SceneFrame[] = [{ line: L('print('), say: 'Call selection with the same five numbers.', boxes: [{ name: 'a', items: [...a] }] }]
  for (let i = 0; i < n; i++) {
    let s = i
    const box = (j?: number): SceneBox => ({
      name: 'a',
      items: [...a],
      done: range(0, i),
      active: j === undefined ? [s] : [s, j],
      tags: j === undefined ? { [i]: s === i ? 'i, smallest' : 'i', ...(s !== i ? { [s]: 'smallest' } : {}) } : { [s]: s === i ? 'i, smallest' : 'smallest', [j]: 'j', ...(s !== i ? { [i]: 'i' } : {}) },
    })
    f.push({ line: L('smallest = i'), vars: [['i', `${i}`], ['smallest', `${s}`]], boxes: [box()], say: i === n - 1 ? `Only ${a[i]} is left, so it is already the smallest.` : `Assume a[${i}] = ${a[i]} is the smallest of the unsorted part, then check the rest.` })
    for (let j = i + 1; j < n; j++) {
      const less = a[j] < a[s]
      f.push({ line: L('if a[j] < a[smallest]'), vars: [['i', `${i}`], ['j', `${j}`], ['smallest', `${s}`]], boxes: [box(j)], say: less ? `${a[j]} is smaller than ${a[s]}: remember index ${j} instead.` : `${a[j]} is not smaller than ${a[s]}.` })
      if (less) s = j
    }
    ;[a[i], a[s]] = [a[s], a[i]]
    f.push({ line: L('a[i], a[smallest] ='), vars: [['i', `${i}`], ['smallest', `${s}`]], boxes: [{ name: 'a', items: [...a], done: range(0, i + 1) }], say: s === i ? `${a[i]} was already in place. Position ${i} is final.` : `Swap the smallest (${a[i]}) into position ${i}. Everything left of here is now final.` })
  }
  f.push({ line: L('return a'), boxes: [{ name: 'a', items: [...a], done: range(0, n) }], say: 'Sorted. Selection sort always scans the whole unsorted part, so it is O(n²) even if the list starts sorted.', out: show(a) })
  return f
}

export const INSERTION_CODE = `def insertion(a):
    for i in range(1, len(a)):
        key = a[i]
        j = i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key
    return a

print(insertion([5, 2, 9, 1, 6]))`

function insertionFrames(): SceneFrame[] {
  const a = [...START]
  const n = a.length
  const L = lineOf(INSERTION_CODE)
  const f: SceneFrame[] = [{ line: L('print('), say: 'Call insertion. The first item on its own counts as a sorted hand of one card.', boxes: [{ name: 'a', items: [...a], done: [0] }] }]
  for (let i = 1; i < n; i++) {
    const key = a[i]
    let j = i - 1
    f.push({ line: L('key = a[i]'), vars: [['i', `${i}`], ['key', `${key}`]], boxes: [{ name: 'a', items: [...a], done: range(0, i), active: [i], tags: { [i]: 'i' } }], say: `Pick up ${key}. Everything to its left is already sorted.` })
    while (j >= 0 && a[j] > key) {
      f.push({ line: L('while j >= 0'), vars: [['i', `${i}`], ['j', `${j}`], ['key', `${key}`]], boxes: [{ name: 'a', items: [...a], done: range(0, i + 1).filter((x) => x !== j), active: [j], tags: { [j]: 'j' } }], say: `${a[j]} is bigger than ${key}, so shift ${a[j]} one place right to make room.` })
      a[j + 1] = a[j]
      j--
    }
    f.push({ line: L('while j >= 0'), vars: [['i', `${i}`], ['j', `${j}`], ['key', `${key}`]], boxes: [{ name: 'a', items: [...a], done: range(0, i + 1), tags: j >= 0 ? { [j]: 'j' } : {} }], say: j < 0 ? `Reached the front of the list: ${key} is the smallest so far.` : `${a[j]} is not bigger than ${key}: stop shifting.` })
    a[j + 1] = key
    f.push({ line: L('a[j + 1] = key'), vars: [['i', `${i}`], ['key', `${key}`]], boxes: [{ name: 'a', items: [...a], done: range(0, i + 1), active: [j + 1] }], say: `Drop ${key} into the gap at index ${j + 1}. The first ${i + 1} items are now sorted.` })
  }
  f.push({ line: L('return a'), boxes: [{ name: 'a', items: [...a], done: range(0, n) }], say: 'Sorted. Insertion sort is O(n²) in the worst case but very fast on lists that are almost sorted.', out: show(a) })
  return f
}

export const MERGE_CODE = `def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    left = merge_sort(a[:mid])
    right = merge_sort(a[mid:])
    return merge(left, right)

def merge(left, right):
    out = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    return out + left[i:] + right[j:]

print(merge_sort([6, 3, 8, 1, 5]))`

function mergeFrames(): SceneFrame[] {
  const L = lineOf(MERGE_CODE)
  const f: SceneFrame[] = []
  const calls: string[] = []
  const push = (fr: SceneFrame) => f.push({ ...fr, calls: [...calls] })

  function sort(a: number[]): number[] {
    calls.push(`merge_sort(${show(a)})`)
    push({ line: L('if len(a) <= 1'), boxes: [{ name: 'a', items: a }], say: a.length <= 1 ? `${show(a)} has one item, so it is already sorted. This is the base case.` : `${show(a)} has ${a.length} items. Split it in half.` })
    if (a.length <= 1) {
      push({ line: L('        return a'), boxes: [{ name: 'a', items: a, done: [0] }], say: `Return ${show(a)} as it is.` })
      calls.pop()
      return a
    }
    const mid = Math.floor(a.length / 2)
    push({ line: L('mid = len(a)'), boxes: [{ name: 'a', items: a, tags: { [mid]: 'mid' }, dim: range(mid, a.length) }], say: `mid is ${mid}: the left half is ${show(a.slice(0, mid))}, the right half is ${show(a.slice(mid))}. Sort the left half first.` })
    const left = sort(a.slice(0, mid))
    push({ line: L('right = merge_sort'), boxes: [{ name: 'a', items: a, dim: range(0, mid) }, { name: 'left', items: left, done: range(0, left.length) }], say: `The left half came back sorted as ${show(left)}. Now sort the right half.` })
    const right = sort(a.slice(mid))
    calls.push(`merge(${show(left)}, ${show(right)})`)
    const out: number[] = []
    let i = 0
    let j = 0
    const boxes = (take?: 'l' | 'r'): SceneBox[] => [
      { name: 'left', items: left, tags: i < left.length ? { [i]: 'i' } : {}, active: take === 'l' ? [i] : take ? [] : [i], dim: range(0, i) },
      { name: 'right', items: right, tags: j < right.length ? { [j]: 'j' } : {}, active: take === 'r' ? [j] : take ? [] : [j], dim: range(0, j) },
      { name: 'out', items: [...out], done: range(0, out.length) },
    ]
    push({ line: L('while i < len(left)'), boxes: boxes(), say: `Merge two sorted lists: ${show(left)} and ${show(right)}. Only the front of each needs checking.` })
    while (i < left.length && j < right.length) {
      const takeLeft = left[i] <= right[j]
      push({ line: L('if left[i] <= right[j]'), boxes: boxes(takeLeft ? 'l' : 'r'), say: takeLeft ? `${left[i]} ≤ ${right[j]}: take ${left[i]} from the left.` : `${right[j]} < ${left[i]}: take ${right[j]} from the right.` })
      if (takeLeft) out.push(left[i++])
      else out.push(right[j++])
    }
    const merged = [...out, ...left.slice(i), ...right.slice(j)]
    push({ line: L('return out + left[i:]'), boxes: [{ name: 'out', items: merged, done: range(0, merged.length) }], say: `One side ran out, so copy the rest of the other side. Merged: ${show(merged)}.` })
    calls.pop()
    push({ line: L('return merge(left, right)'), boxes: [{ name: 'a', items: merged, done: range(0, merged.length) }], say: `Return ${show(merged)} to the caller.` })
    calls.pop()
    return merged
  }

  push({ line: L('print('), say: 'Call merge_sort on five numbers. It splits the list until each piece has one item, then merges pieces back in order.', boxes: [{ name: 'a', items: [6, 3, 8, 1, 5] }] })
  const res = sort([6, 3, 8, 1, 5])
  push({ line: L('print('), boxes: [{ name: 'result', items: res, done: range(0, res.length) }], say: 'Done. The list was halved about log n times, and each level of merging touches all n items: O(n log n).', out: show(res) })
  return f
}

/* ---------------- Recursion ---------------- */

export const FACT_CODE = `def fact(n):
    if n <= 1:
        return 1
    return n * fact(n - 1)

print(fact(4))`

function factFrames(): SceneFrame[] {
  const L = lineOf(FACT_CODE)
  const f: SceneFrame[] = [{ line: L('print('), calls: ['<module>'], say: 'The program calls fact(4). Python creates a frame for it: a box holding its own n.' }]
  const calls = ['<module>  waits for fact(4)']
  for (let n = 4; n >= 1; n--) {
    calls.push(`fact(n=${n})`)
    f.push({ line: L('if n <= 1'), calls: [...calls], vars: [['n', `${n}`]], say: n <= 1 ? `n is ${n}, so n <= 1 is true. This is the base case: no more calls.` : `n is ${n}. Is n <= 1? No, so this is not the base case.` })
    if (n > 1) {
      calls[calls.length - 1] = `fact(n=${n})  waits: ${n} * fact(${n - 1})`
      f.push({ line: L('return n * fact'), calls: [...calls], vars: [['n', `${n}`]], say: `To return ${n} * fact(${n - 1}), Python must first run fact(${n - 1}). This frame pauses and a new one goes on top.` })
    }
  }
  f.push({ line: L('return 1'), calls: [...calls], vars: [['n', '1']], say: 'fact(1) returns 1. Its frame is popped off the stack. Now the waiting calls can finish, newest first.' })
  calls.pop()
  let result = 1
  for (let n = 2; n <= 4; n++) {
    const before = result
    result = n * result
    f.push({ line: L('return n * fact'), calls: [...calls], vars: [['n', `${n}`], ['fact(n - 1) gave', `${before}`]], say: `fact(${n - 1}) gave back ${before}, so fact(${n}) returns ${n} * ${before} = ${result} and its frame is popped.` })
    calls.pop()
  }
  f.push({ line: L('print('), calls: ['<module>'], say: 'Back at the top level with the answer. The stack went 4 frames deep, one per call.', out: `${result}` })
  return f
}

/* ---------------- Stacks and queues ---------------- */

export const BRACKETS_CODE = `def balanced(s):
    stack = []
    pairs = {')': '(', ']': '[', '}': '{'}
    for ch in s:
        if ch in '([{':
            stack.append(ch)
        elif not stack or stack.pop() != pairs[ch]:
            return False
    return not stack

print(balanced('{[()]}'))`

function bracketFrames(): SceneFrame[] {
  const L = lineOf(BRACKETS_CODE)
  const s = '{[()]}'
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' }
  const stack: string[] = []
  const chars = s.split('')
  const f: SceneFrame[] = [{ line: L('print('), say: `Check the string ${q(s)}. Every opener must be closed by the matching closer, in reverse order.`, boxes: [{ name: 's', items: chars }, { name: 'stack', items: [], layout: 'stack' }] }]
  chars.forEach((ch, i) => {
    const sBox: SceneBox = { name: 's', items: chars, active: [i], done: range(0, i), tags: { [i]: 'ch' } }
    if ('([{'.includes(ch)) {
      stack.push(ch)
      f.push({ line: L('stack.append(ch)'), boxes: [sBox, { name: 'stack', items: [...stack], layout: 'stack', active: [stack.length - 1] }], say: `${q(ch)} is an opener: push it on top of the stack.` })
    } else {
      const top = stack[stack.length - 1]
      f.push({ line: L('elif not stack'), boxes: [sBox, { name: 'stack', items: [...stack], layout: 'stack', active: [stack.length - 1] }], say: `${q(ch)} is a closer. Pop the top of the stack: it is ${q(top)}, which matches ${q(pairs[ch])}. Good.` })
      stack.pop()
    }
  })
  f.push({ line: L('return not stack'), boxes: [{ name: 's', items: chars, done: range(0, chars.length) }, { name: 'stack', items: [], layout: 'stack' }], say: 'End of the string and the stack is empty: every opener found its closer. Last in, first out (LIFO) is exactly what nesting needs.', out: 'True' })
  return f
}

export const QUEUE_CODE = `from collections import deque

line = deque()
for name in ['Asha', 'Ben', 'Chen']:
    line.append(name)
served = line.popleft()
line.append('Dia')
print(served, list(line))`

function queueFrames(): SceneFrame[] {
  const L = lineOf(QUEUE_CODE)
  const line: string[] = []
  const box = (active?: number): SceneBox => ({ name: 'line', items: [...line], active: active === undefined ? [] : [active], tags: line.length ? (line.length === 1 ? { 0: 'front, back' } : { 0: 'front', [line.length - 1]: 'back' }) : {} })
  const f: SceneFrame[] = [{ line: L('line = deque()'), boxes: [box()], say: 'A deque is a list built for fast adds and removes at both ends. Start with an empty queue.' }]
  for (const name of ['Asha', 'Ben', 'Chen']) {
    line.push(name)
    f.push({ line: L('line.append(name)'), vars: [['name', q(name)]], boxes: [box(line.length - 1)], say: `${name} joins at the back of the queue.` })
  }
  const served = line.shift()!
  f.push({ line: L('served = line.popleft()'), vars: [['served', q(served)]], boxes: [box()], say: `popleft removes from the front: ${served} arrived first, so ${served} is served first.` })
  line.push('Dia')
  f.push({ line: L("line.append('Dia')"), vars: [['served', q(served)]], boxes: [box(line.length - 1)], say: 'Dia joins at the back. A queue is first in, first out (FIFO), like a real line.' })
  f.push({ line: L('print('), vars: [['served', q(served)]], boxes: [box()], say: 'Use deque, not a list, for queues: list.pop(0) has to shift every item, but popleft is O(1).', out: `Asha ${show(line.map(q))}` })
  return f
}

/* ---------------- Hash maps ---------------- */

export const COUNT_CODE = `counts = {}
for w in ['to', 'be', 'or', 'not', 'to', 'be']:
    counts[w] = counts.get(w, 0) + 1
print(counts)`

function countFrames(): SceneFrame[] {
  const L = lineOf(COUNT_CODE)
  const words = ['to', 'be', 'or', 'not', 'to', 'be']
  const counts = new Map<string, number>()
  const entries = () => [...counts].map(([k, v]) => [q(k), `${v}`] as [string, string])
  const f: SceneFrame[] = [{ line: L('counts = {}'), dict: { entries: [] }, boxes: [{ name: 'words', items: words.map(q) }], say: 'Count how often each word appears, using an empty dict.' }]
  words.forEach((w, i) => {
    const had = counts.get(w) ?? 0
    counts.set(w, had + 1)
    f.push({ line: L('counts[w] ='), vars: [['w', q(w)]], boxes: [{ name: 'words', items: words.map(q), active: [i], done: range(0, i) }], dict: { entries: entries(), active: q(w) }, say: had ? `${q(w)} is already a key with ${had}. Jump straight to it and store ${had + 1}. No searching through the other keys.` : `${q(w)} is not a key yet, so get returns the default 0. Store 0 + 1 = 1.` })
  })
  f.push({ line: L('print('), dict: { entries: entries() }, boxes: [{ name: 'words', items: words.map(q), done: range(0, words.length) }], say: 'Each lookup and update took about the same time, however big the dict: O(1) on average. Six words, six quick steps: O(n) in total.', out: `{${[...counts].map(([k, v]) => `${q(k)}: ${v}`).join(', ')}}` })
  return f
}

export const BUCKET_CODE = `SIZE = 5
buckets = [[] for _ in range(SIZE)]

def slot(key):
    return sum(ord(c) for c in key) % SIZE

def put(key, value):
    bucket = buckets[slot(key)]
    for pair in bucket:
        if pair[0] == key:
            pair[1] = value
            return
    bucket.append([key, value])

def get(key):
    for k, v in buckets[slot(key)]:
        if k == key:
            return v
    return None

put('cat', 3)
put('dog', 5)
put('act', 1)
put('cat', 4)
print(get('act'))`

function bucketFrames(): SceneFrame[] {
  const L = lineOf(BUCKET_CODE)
  const SIZE = 5
  const slots: [string, number][][] = Array.from({ length: SIZE }, () => [])
  const view = () => slots.map((b) => b.map(([k, v]) => `${k}:${v}`))
  const slot = (key: string) => [...key].reduce((s, c) => s + c.charCodeAt(0), 0) % SIZE
  const sumText = (key: string) => [...key].map((c) => c.charCodeAt(0)).join(' + ')
  const f: SceneFrame[] = [{ line: L('buckets = [[]'), buckets: { slots: view() }, say: 'A hash table is a row of buckets. A hash function turns a key into a bucket number, so we know where to look straight away.' }]
  const ops: [string, number][] = [['cat', 3], ['dog', 5], ['act', 1], ['cat', 4]]
  for (const [key, value] of ops) {
    const s = slot(key)
    const total = [...key].reduce((t, c) => t + c.charCodeAt(0), 0)
    f.push({ line: L('bucket = buckets[slot(key)]'), vars: [['key', q(key)], ['slot', `${s}`]], buckets: { slots: view(), active: s }, say: `slot(${q(key)}) = (${sumText(key)}) % 5 = ${total} % 5 = ${s}. Go to bucket ${s}.` })
    const found = slots[s].find((p) => p[0] === key)
    if (found) {
      found[1] = value
      f.push({ line: L('pair[1] = value'), vars: [['key', q(key)], ['slot', `${s}`]], buckets: { slots: view(), active: s, hit: key }, say: `${q(key)} is already in bucket ${s}. Update its value to ${value} instead of adding a copy.` })
    } else {
      const collide = slots[s].length > 0
      slots[s].push([key, value])
      f.push({ line: L('bucket.append([key, value])'), vars: [['key', q(key)], ['slot', `${s}`]], buckets: { slots: view(), active: s, hit: key }, say: collide ? `Collision: ${q(key)} has the same letters as ${q(slots[s][0][0])}, so the same sum and the same bucket. Both pairs share bucket ${s} in a small list.` : `Bucket ${s} has no ${q(key)}, so append the pair [${q(key)}, ${value}].` })
    }
  }
  const s = slot('act')
  f.push({ line: L('for k, v in buckets[slot(key)]'), vars: [['key', q('act')], ['slot', `${s}`]], buckets: { slots: view(), active: s }, say: `get(${q('act')}) hashes to bucket ${s} again. Only this bucket is searched, never the others.` })
  f.push({ line: L('return v'), vars: [['key', q('act')], ['slot', `${s}`]], buckets: { slots: view(), active: s, hit: 'act' }, say: `Skip ${q('cat')}, find ${q('act')} and return 1. With a good hash, buckets stay tiny, so get and put are O(1) on average. Python's dict works this way, with a much better hash.`, out: '1' })
  return f
}

/* ---------------- Graphs ---------------- */

const GRAPH_SRC = `graph = {
    'A': ['B', 'C'],
    'B': ['A', 'D', 'E'],
    'C': ['A', 'F'],
    'D': ['B'],
    'E': ['B', 'F'],
    'F': ['C', 'E'],
}`

const ADJ: Record<string, string[]> = { A: ['B', 'C'], B: ['A', 'D', 'E'], C: ['A', 'F'], D: ['B'], E: ['B', 'F'], F: ['C', 'E'] }

export const GRAPH: SceneGraph = {
  nodes: [
    { id: 'A', x: 160, y: 28 },
    { id: 'B', x: 85, y: 95 },
    { id: 'C', x: 235, y: 95 },
    { id: 'D', x: 35, y: 162 },
    { id: 'E', x: 140, y: 162 },
    { id: 'F', x: 270, y: 162 },
  ],
  edges: [['A', 'B'], ['A', 'C'], ['B', 'D'], ['B', 'E'], ['C', 'F'], ['E', 'F']],
}

export const BFS_CODE = `${GRAPH_SRC}

def bfs(start):
    seen = {start}
    queue = [start]
    order = []
    while queue:
        node = queue.pop(0)
        order.append(node)
        for nb in graph[node]:
            if nb not in seen:
                seen.add(nb)
                queue.append(nb)
    return order

print(bfs('A'))`

function bfsFrames(): SceneFrame[] {
  const L = lineOf(BFS_CODE)
  const seen = new Set(['A'])
  const queue = ['A']
  const order: string[] = []
  const boxes = (): SceneBox[] => [
    { name: 'queue', items: [...queue], tags: queue.length ? { 0: 'front' } : {} },
    { name: 'order', items: [...order], done: range(0, order.length) },
  ]
  const f: SceneFrame[] = [{ line: L('queue = [start]'), graph: { frontier: [...queue] }, boxes: boxes(), say: 'Breadth-first search visits nodes in rings: first A, then everything one edge away, then two edges away. Start with A in the queue.' }]
  while (queue.length) {
    const node = queue.shift()!
    order.push(node)
    f.push({ line: L('node = queue.pop(0)'), vars: [['node', q(node)]], graph: { current: node, visited: [...order], frontier: [...queue] }, boxes: boxes(), say: `Take ${node} from the front of the queue and visit it.` })
    for (const nb of ADJ[node]) {
      const isNew = !seen.has(nb)
      if (isNew) {
        seen.add(nb)
        queue.push(nb)
      }
      f.push({ line: L(isNew ? 'queue.append(nb)' : 'if nb not in seen'), vars: [['node', q(node)], ['nb', q(nb)]], graph: { current: node, visited: [...order], frontier: [...queue], edge: [node, nb] }, boxes: boxes(), say: isNew ? `${nb} is new: mark it seen and add it to the back of the queue.` : `${nb} was already seen. Skip it, or we would go round in circles.` })
    }
  }
  f.push({ line: L('return order'), graph: { visited: [...order] }, boxes: boxes(), say: 'The queue is empty, so every reachable node was visited. Each node and edge was handled once: O(V + E). BFS also finds the fewest-edges path from A.', out: show(order.map(q)) })
  return f
}

export const DFS_CODE = `${GRAPH_SRC}

def dfs(node, seen, order):
    seen.add(node)
    order.append(node)
    for nb in graph[node]:
        if nb not in seen:
            dfs(nb, seen, order)
    return order

print(dfs('A', set(), []))`

function dfsFrames(): SceneFrame[] {
  const L = lineOf(DFS_CODE)
  const seen = new Set<string>()
  const order: string[] = []
  const calls: string[] = ['<module>']
  const f: SceneFrame[] = []
  const box = (): SceneBox[] => [{ name: 'order', items: [...order], done: range(0, order.length) }]
  function visit(node: string) {
    calls.push(`dfs(${q(node)})`)
    seen.add(node)
    order.push(node)
    f.push({ line: L('seen.add(node)'), calls: [...calls], graph: { current: node, visited: [...order] }, boxes: box(), say: `Visit ${node} and mark it seen.` })
    for (const nb of ADJ[node]) {
      const isNew = !seen.has(nb)
      f.push({ line: L(isNew ? 'dfs(nb, seen, order)' : 'if nb not in seen'), calls: [...calls], vars: [['node', q(node)], ['nb', q(nb)]], graph: { current: node, visited: [...order], edge: [node, nb] }, boxes: box(), say: isNew ? `${nb} is not seen yet: go deep into ${nb} right away. ${node} waits on the call stack.` : `${nb} is already seen. Skip it.` })
      if (isNew) visit(nb)
    }
    calls.pop()
    f.push({ line: L('return order'), calls: [...calls], graph: { current: calls.length > 1 ? calls[calls.length - 1].slice(5, 6) : undefined, visited: [...order] }, boxes: box(), say: calls.length > 1 ? `${node} has no unseen neighbours left. Return, and back up to ${calls[calls.length - 1].slice(5, 6)}.` : 'Back at the top: every node reachable from A was visited.' })
  }
  f.push({ line: L('print('), calls: [...calls], graph: {}, boxes: box(), say: 'Depth-first search goes as deep as it can along one path, then backs up. The call stack remembers the way back.' })
  visit('A')
  f[f.length - 1] = { ...f[f.length - 1], out: show(order.map(q)), say: 'Done. DFS went A, B, D, then backed up to try E, F and C. It is also O(V + E), but explores paths, not rings.' }
  return f
}

/* ---------------- Big-O ---------------- */

export const LARGEST_CODE = `def largest(nums):
    best = nums[0]
    for x in nums:
        if x > best:
            best = x
    return best

print(largest([4, 9, 2, 7, 5]))`

function largestFrames(): SceneFrame[] {
  const L = lineOf(LARGEST_CODE)
  const nums = [4, 9, 2, 7, 5]
  let best = nums[0]
  let checks = 0
  const f: SceneFrame[] = [{ line: L('best = nums[0]'), vars: [['best', `${best}`], ['checks', '0']], boxes: [{ name: 'nums', items: nums }], say: 'Start by guessing the first number is the largest.' }]
  nums.forEach((x, i) => {
    checks++
    const bigger = x > best
    if (bigger) best = x
    f.push({ line: L(bigger ? 'best = x' : 'if x > best'), vars: [['x', `${x}`], ['best', `${best}`], ['checks', `${checks}`]], boxes: [{ name: 'nums', items: nums, active: [i], done: range(0, i), tags: { [i]: 'x' } }], say: bigger ? `${x} beats the best so far: best becomes ${x}.` : `${x} is not bigger than ${best}.` })
  })
  f.push({ line: L('return best'), vars: [['best', `${best}`], ['checks', `${checks}`]], boxes: [{ name: 'nums', items: nums, done: range(0, nums.length) }], say: `${nums.length} numbers, ${checks} checks. Double the list and the checks double too. Work that grows in step with n is O(n).`, out: `${best}` })
  return f
}

export const PAIRS_CODE = `def pair_sum(nums, target):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return (i, j)
    return None

print(pair_sum([3, 8, 1, 6, 4], 20))`

function pairFrames(): SceneFrame[] {
  const L = lineOf(PAIRS_CODE)
  const nums = [3, 8, 1, 6, 4]
  let checks = 0
  const f: SceneFrame[] = [{ line: L('print('), vars: [['checks', '0']], boxes: [{ name: 'nums', items: nums }], say: 'Is there a pair that adds up to 20? (There is not, so this is the worst case: every pair gets checked.)' }]
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      checks++
      f.push({ line: L('if nums[i] + nums[j]'), vars: [['i', `${i}`], ['j', `${j}`], ['checks', `${checks}`]], boxes: [{ name: 'nums', items: nums, active: [i, j], tags: { [i]: 'i', [j]: 'j' } }], say: `${nums[i]} + ${nums[j]} = ${nums[i] + nums[j]}. Not 20.` })
    }
  }
  f.push({ line: L('return None'), vars: [['checks', `${checks}`]], boxes: [{ name: 'nums', items: nums, dim: range(0, nums.length) }], say: `${nums.length} numbers took ${checks} checks: n × (n − 1) / 2. With 1,000 numbers that is about 500,000 checks. A loop inside a loop is O(n²).`, out: 'None' })
  return f
}

/* ---------------- Scenes per lesson ---------------- */

export const dsaScenes: Record<string, Scene[]> = {
  'big-o': [
    { id: 'linear', label: 'O(n): find the largest', file: 'largest.py', code: LARGEST_CODE, frames: largestFrames() },
    { id: 'quadratic', label: 'O(n²): check every pair', file: 'pair_sum.py', code: PAIRS_CODE, frames: pairFrames() },
  ],
  'stacks-queues': [
    { id: 'stack', label: 'Stack: brackets', file: 'balanced.py', code: BRACKETS_CODE, frames: bracketFrames() },
    { id: 'queue', label: 'Queue: a line', file: 'queue.py', code: QUEUE_CODE, frames: queueFrames() },
  ],
  recursion: [{ id: 'fact', label: 'fact(4)', file: 'fact.py', code: FACT_CODE, frames: factFrames() }],
  'simple-sorts': [
    { id: 'bubble', label: 'Bubble', file: 'bubble.py', code: BUBBLE_CODE, frames: bubbleFrames() },
    { id: 'selection', label: 'Selection', file: 'selection.py', code: SELECTION_CODE, frames: selectionFrames() },
    { id: 'insertion', label: 'Insertion', file: 'insertion.py', code: INSERTION_CODE, frames: insertionFrames() },
  ],
  'merge-sort': [{ id: 'merge', label: 'Merge sort', file: 'merge_sort.py', code: MERGE_CODE, frames: mergeFrames() }],
  'hash-maps': [
    { id: 'count', label: 'Using a dict', file: 'count.py', code: COUNT_CODE, frames: countFrames() },
    { id: 'buckets', label: 'Inside a hash table', file: 'hash_table.py', code: BUCKET_CODE, frames: bucketFrames() },
  ],
  'graph-search': [
    { id: 'bfs', label: 'BFS (queue)', file: 'bfs.py', code: BFS_CODE, frames: bfsFrames(), graph: GRAPH },
    { id: 'dfs', label: 'DFS (recursion)', file: 'dfs.py', code: DFS_CODE, frames: dfsFrames(), graph: GRAPH },
  ],
}
