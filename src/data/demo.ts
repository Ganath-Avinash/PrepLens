/*
  Hand-written traces for the landing page and placeholder screens.
  The real engines will produce richer data (see types/trace.ts); these only
  need enough to show what the product feels like.
*/

export const binarySearchCode = `def find(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

find([3, 8, 15, 21, 34, 42, 57], 34)`

export const demoNums = [3, 8, 15, 21, 34, 42, 57]

export interface DemoStep {
  line: number
  lo?: number
  hi?: number
  mid?: number
  /** What a tutor would say about this step. */
  note: string
  found?: boolean
}

export const binarySearchSteps: DemoStep[] = [
  { line: 13, note: 'Call find with a sorted list of 7 numbers, looking for 34.' },
  { line: 2, note: 'Start with the whole list: lo is the first index, hi the last.' },
  { line: 3, lo: 0, hi: 6, note: 'lo (0) is not past hi (6), so there is still a range to search.' },
  { line: 4, lo: 0, hi: 6, note: 'Pick the middle of the range.' },
  { line: 5, lo: 0, hi: 6, mid: 3, note: 'nums[3] is 21. Not 34.' },
  { line: 7, lo: 0, hi: 6, mid: 3, note: '21 is smaller than 34, so 34 must be to the right.' },
  { line: 8, lo: 0, hi: 6, mid: 3, note: 'Throw away the left half: move lo past mid.' },
  { line: 3, lo: 4, hi: 6, mid: 3, note: 'Range is now indexes 4 to 6. Keep going.' },
  { line: 4, lo: 4, hi: 6, mid: 3, note: 'Pick the middle of the smaller range.' },
  { line: 5, lo: 4, hi: 6, mid: 5, note: 'nums[5] is 42. Not 34.' },
  { line: 7, lo: 4, hi: 6, mid: 5, note: '42 is not smaller than 34, so go to the else branch.' },
  { line: 10, lo: 4, hi: 6, mid: 5, note: 'Throw away the right half: move hi before mid.' },
  { line: 3, lo: 4, hi: 4, mid: 5, note: 'One element left in the range.' },
  { line: 4, lo: 4, hi: 4, mid: 5, note: 'The middle of a one-element range is that element.' },
  { line: 5, lo: 4, hi: 4, mid: 4, note: 'nums[4] is 34. Found it.', found: true },
  { line: 6, lo: 4, hi: 4, mid: 4, note: 'Return 4. Three comparisons for seven numbers.', found: true },
]

/* ---------------- SQL demo ---------------- */

export const studentsColumns = ['name', 'city', 'score'] as const

export const studentsRows: [string, string, number][] = [
  ['Riya', 'Pune', 91],
  ['Arjun', 'Delhi', 64],
  ['Meera', 'Chennai', 85],
  ['Kabir', 'Pune', 72],
  ['Ananya', 'Delhi', 88],
  ['Dev', 'Chennai', 79],
]

export const sqlDemoQuery = [
  { stage: 'FROM', text: 'FROM students' },
  { stage: 'WHERE', text: 'WHERE score >= 80' },
  { stage: 'SELECT', text: 'SELECT name, city' },
  { stage: 'ORDER BY', text: 'ORDER BY name;' },
] as const

export type SqlDemoStage = (typeof sqlDemoQuery)[number]['stage']
