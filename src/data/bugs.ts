/** Broken Python programs for the "Find the bug" practice. `lines` are the 1-based lines that count as the right answer. */
export interface BugCase {
  id: string
  title: string
  symptom: string
  code: string
  lines: number[]
  why: string
  fix: string
}

export const bugs: BugCase[] = [
  {
    id: 'off-by-one',
    title: 'The crash at the end of the loop',
    symptom: 'The program stops with an IndexError before it prints anything.',
    code: `nums = [4, 8, 15]
total = 0
for i in range(4):
    total += nums[i]
print(total)`,
    lines: [3],
    why: 'range(4) counts 0, 1, 2, 3, but the list only has indexes 0 to 2. On the fourth pass nums[3] does not exist.',
    fix: 'for i in range(len(nums)):',
  },
  {
    id: 'stuck-search',
    title: 'A binary search that never ends',
    symptom: 'Looking for 7 in [1, 3, 5, 7] runs forever.',
    code: `def find(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid
        else:
            hi = mid - 1
    return -1

print(find([1, 3, 5, 7], 7))`,
    lines: [8],
    why: 'When nums[mid] is too small, mid itself has already been checked. Setting lo = mid keeps the same window forever once lo and mid meet.',
    fix: 'lo = mid + 1',
  },
  {
    id: 'default-list',
    title: 'The list that remembers',
    symptom: 'The second call prints [1, 2] when it should print [2].',
    code: `def add(x, items=[]):
    items.append(x)
    return items

print(add(1))
print(add(2))`,
    lines: [1],
    why: 'A default value is created once, when the function is defined, not on every call. Both calls share the same list.',
    fix: 'def add(x, items=None):  then  items = items or []',
  },
  {
    id: 'base-case',
    title: 'Factorial that never stops',
    symptom: 'fact(0) fails with a RecursionError.',
    code: `def fact(n):
    if n == 1:
        return 1
    return n * fact(n - 1)

print(fact(0))`,
    lines: [2],
    why: 'Starting at 0, n goes 0, -1, -2 and never equals 1, so the recursion has no way to stop.',
    fix: 'if n <= 1:',
  },
  {
    id: 'bad-swap',
    title: 'A bubble sort that loses numbers',
    symptom: 'The list [5, 2, 9, 1] comes out with repeated values.',
    code: `nums = [5, 2, 9, 1]
for i in range(len(nums)):
    for j in range(len(nums) - 1):
        if nums[j] > nums[j + 1]:
            nums[j] = nums[j + 1]
            nums[j + 1] = nums[j]
print(nums)`,
    lines: [5, 6],
    why: 'The first assignment overwrites nums[j], so the second line copies the new value back and the old one is gone. A swap needs both values at once.',
    fix: 'nums[j], nums[j + 1] = nums[j + 1], nums[j]',
  },
  {
    id: 'remove-while-looping',
    title: 'The even number that survived',
    symptom: 'Every even number should be removed, but 6 is still there.',
    code: `nums = [1, 2, 3, 4, 6]
for n in nums:
    if n % 2 == 0:
        nums.remove(n)
print(nums)`,
    lines: [4],
    why: 'Removing from a list while looping over it shifts the items left, so the loop skips the one after each removal.',
    fix: 'nums = [n for n in nums if n % 2 != 0]',
  },
  {
    id: 'shared-rows',
    title: 'One change, three rows',
    symptom: 'Setting one cell changes the same cell in every row.',
    code: `grid = [[0] * 3] * 3
grid[0][0] = 1
print(grid)`,
    lines: [1],
    why: 'Multiplying a list copies the reference, not the list. All three rows are the same object.',
    fix: 'grid = [[0] * 3 for _ in range(3)]',
  },
  {
    id: 'average',
    title: 'An average that is far too high',
    symptom: 'The average of 90, 80 and 70 prints 23.33 instead of 80.',
    code: `scores = [90, 80, 70]
total = 0
for s in scores:
    total = s
print(total / len(scores))`,
    lines: [4],
    why: 'The loop replaces total on each pass instead of adding to it, so only the last score is left.',
    fix: 'total += s',
  },
]
