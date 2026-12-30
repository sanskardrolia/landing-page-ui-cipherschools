/* ══════════════════════════════════════════════════════════════
   Free practice (DSA · Programming · SQL) — /dashboard/practice
   A standalone, free question bank (open on every plan and in the
   preview). It is NOT the per-unit practice inside Content: solved
   state lives in its own storage key and never counts toward module
   progress, activity or certificates.
   Problem statements are original summaries; difficulty, company and
   topic tags are PLACEHOLDER data to show the layout — replace with
   the real bank.
   ══════════════════════════════════════════════════════════════ */

const P = (slug, title, level, topics, companies, fn, params, returns, statement, examples, constraints = [], track = 'DSA') => ({
  id: `fp-${slug}`, kind: 'coding', track, title, level, topics, companies, fn, params, returns, statement, examples, constraints
});
/* Programming basics: same coding workspace, track 'Programming' */
const G = (slug, title, level, topics, companies, fn, params, returns, statement, examples) =>
  P(slug, title, level, topics, companies, fn, params, returns, statement, examples, [], 'Programming');
/* SQL: opens the SQL workspace (schema + query editor) */
const Q = (slug, title, level, topics, companies, statement, schema, examples) => ({
  id: `fp-${slug}`, kind: 'sql', track: 'SQL', language: 'sql', title, level, topics, companies, statement, schema, examples,
  starter: '-- Write your query below\nSELECT\n'
});
const ex = (input, output, explanation) => ({ input, output, ...(explanation ? { explanation } : {}) });

const HAND_PICKED = [
  P('two-sum', 'Two Sum', 'Easy', ['Arrays', 'Hashing'], ['Amazon', 'Google'], 'twoSum', [['nums', 'int[]'], ['target', 'int']], 'int[]',
    'Return the indices of the two numbers in nums that add up to target. Exactly one valid pair exists and you may not use the same element twice.',
    [ex('nums = [2, 7, 11, 15], target = 9', '[0, 1]', 'nums[0] + nums[1] = 9')], ['2 ≤ nums.length ≤ 10⁴']),
  P('best-time-stock', 'Best Time to Buy and Sell Stock', 'Easy', ['Arrays', 'Greedy'], ['Amazon', 'Flipkart'], 'maxProfit', [['prices', 'int[]']], 'int',
    'prices[i] is a stock price on day i. Buy once and sell once on a later day; return the largest profit, or 0 if no profit is possible.',
    [ex('prices = [7, 1, 5, 3, 6, 4]', '5', 'Buy at 1, sell at 6.')]),
  P('valid-parentheses', 'Valid Parentheses', 'Easy', ['Stack', 'Strings'], ['Microsoft', 'Razorpay'], 'isValid', [['s', 'string']], 'bool',
    'Given a string of brackets ()[]{}, return true if every bracket is closed by the same type in the right order.',
    [ex('s = "([]{})"', 'true'), ex('s = "(]"', 'false')]),
  P('majority-element', 'Majority Element', 'Easy', ['Arrays', 'Counting'], ['Zoho'], 'majorityElement', [['nums', 'int[]']], 'int',
    'Return the element that appears more than n / 2 times. One always exists. Try O(1) extra space.',
    [ex('nums = [2, 2, 1, 1, 1, 2, 2]', '2')]),
  P('reverse-list', 'Reverse a Linked List', 'Easy', ['Linked List'], ['Amazon', 'Paytm'], 'reverseList', [['head', 'ListNode']], 'ListNode',
    'Reverse a singly linked list and return the new head.',
    [ex('head = 1 → 2 → 3 → 4', '4 → 3 → 2 → 1')]),
  P('binary-search', 'Binary Search', 'Easy', ['Binary Search', 'Arrays'], ['TCS', 'Infosys'], 'search', [['nums', 'int[]'], ['target', 'int']], 'int',
    'nums is sorted in ascending order. Return the index of target, or -1 if it is missing. Run in O(log n).',
    [ex('nums = [-1, 0, 3, 5, 9, 12], target = 9', '4')]),
  P('max-depth', 'Maximum Depth of a Binary Tree', 'Easy', ['Trees', 'Recursion'], ['Uber'], 'maxDepth', [['root', 'TreeNode']], 'int',
    'Return the number of nodes on the longest path from the root down to a leaf.',
    [ex('root = [3, 9, 20, null, null, 15, 7]', '3')]),
  P('longest-substring', 'Longest Substring Without Repeats', 'Medium', ['Strings', 'Sliding Window'], ['Amazon', 'Swiggy'], 'lengthOfLongestSubstring', [['s', 'string']], 'int',
    'Return the length of the longest substring of s with no repeated characters.',
    [ex('s = "abcabcbb"', '3', '"abc" is the longest.')]),
  P('product-except-self', 'Product of Array Except Self', 'Medium', ['Arrays', 'Prefix Sum'], ['Microsoft', 'PhonePe'], 'productExceptSelf', [['nums', 'int[]']], 'int[]',
    'Return an array where answer[i] is the product of every element except nums[i], without using division, in O(n).',
    [ex('nums = [1, 2, 3, 4]', '[24, 12, 8, 6]')]),
  P('group-anagrams', 'Group Anagrams', 'Medium', ['Hashing', 'Strings'], ['Goldman Sachs'], 'groupAnagrams', [['words', 'string[]']], 'string[][]',
    'Group the words that are anagrams of each other. Return the groups in any order.',
    [ex('words = ["eat", "tea", "tan", "ate", "nat", "bat"]', '[["bat"], ["nat", "tan"], ["ate", "eat", "tea"]]')]),
  P('kth-largest', 'Kth Largest Element', 'Medium', ['Heaps', 'Sorting'], ['Google', 'Zomato'], 'findKthLargest', [['nums', 'int[]'], ['k', 'int']], 'int',
    'Return the kth largest element in nums (by sorted order, not distinct). Aim for better than a full sort.',
    [ex('nums = [3, 2, 1, 5, 6, 4], k = 2', '5')]),
  P('number-of-islands', 'Number of Islands', 'Medium', ['Graphs', 'BFS / DFS'], ['Amazon', 'Atlassian'], 'numIslands', [['grid', 'char[][]']], 'int',
    'grid holds "1" for land and "0" for water. Count the islands: groups of land joined up, down, left or right.',
    [ex('grid = [["1","1","0"],["1","0","0"],["0","0","1"]]', '2')]),
  P('coin-change', 'Coin Change', 'Medium', ['Dynamic Programming'], ['Razorpay', 'Paytm'], 'coinChange', [['coins', 'int[]'], ['amount', 'int']], 'int',
    'Return the fewest coins needed to make amount, using any number of each coin. Return -1 if it cannot be made.',
    [ex('coins = [1, 2, 5], amount = 11', '3', '5 + 5 + 1')]),
  P('merge-intervals', 'Merge Intervals', 'Medium', ['Arrays', 'Sorting'], ['Google', 'Zerodha'], 'merge', [['intervals', 'int[][]']], 'int[][]',
    'Merge every overlapping interval and return the result sorted by start.',
    [ex('intervals = [[1,3],[2,6],[8,10],[15,18]]', '[[1,6],[8,10],[15,18]]')]),
  P('lca-bst', 'Lowest Common Ancestor in a BST', 'Medium', ['Trees', 'BST'], ['Microsoft'], 'lowestCommonAncestor', [['root', 'TreeNode'], ['p', 'int'], ['q', 'int']], 'int',
    'In a binary search tree, return the value of the lowest node that has both p and q as descendants (a node counts as its own descendant).',
    [ex('root = [6,2,8,0,4,7,9], p = 2, q = 8', '6')]),
  P('course-schedule', 'Course Schedule', 'Medium', ['Graphs', 'Topological Sort'], ['Uber', 'Intuit'], 'canFinish', [['numCourses', 'int'], ['prereqs', 'int[][]']], 'bool',
    'prereqs[i] = [a, b] means course b must come before a. Return true if every course can be finished.',
    [ex('numCourses = 2, prereqs = [[1, 0]]', 'true')]),
  P('trapping-rain', 'Trapping Rain Water', 'Hard', ['Two Pointers', 'Arrays'], ['Amazon', 'Goldman Sachs'], 'trap', [['height', 'int[]']], 'int',
    'height[i] is the height of a bar of width 1. Return how much rain water is trapped between the bars.',
    [ex('height = [0,1,0,2,1,0,1,3,2,1,2,1]', '6')]),
  P('median-two-arrays', 'Median of Two Sorted Arrays', 'Hard', ['Binary Search'], ['Google'], 'findMedianSortedArrays', [['a', 'int[]'], ['b', 'int[]']], 'double',
    'Return the median of the two sorted arrays combined. Aim for O(log (m + n)).',
    [ex('a = [1, 3], b = [2]', '2.0')]),
  P('edit-distance', 'Edit Distance', 'Hard', ['Dynamic Programming', 'Strings'], ['Microsoft', 'CRED'], 'minDistance', [['a', 'string'], ['b', 'string']], 'int',
    'Return the fewest insertions, deletions and replacements needed to turn string a into string b.',
    [ex('a = "horse", b = "ros"', '3')]),
  P('merge-k-lists', 'Merge K Sorted Lists', 'Hard', ['Linked List', 'Heaps'], ['Amazon', 'Flipkart'], 'mergeKLists', [['lists', 'ListNode[]']], 'ListNode',
    'Merge k sorted linked lists into one sorted list and return its head.',
    [ex('lists = [1→4→5, 1→3→4, 2→6]', '1→1→2→3→4→4→5→6')]),

  /* ── Programming ── */
  G('fizzbuzz', 'FizzBuzz', 'Easy', ['Loops', 'Conditionals'], ['TCS', 'Wipro'], 'fizzBuzz', [['n', 'int']], 'string[]',
    'Return the numbers 1 to n as strings, but "Fizz" for multiples of 3, "Buzz" for multiples of 5 and "FizzBuzz" for both.',
    [ex('n = 5', '["1", "2", "Fizz", "4", "Buzz"]')]),
  G('palindrome-number', 'Palindrome Number', 'Easy', ['Math'], ['Infosys'], 'isPalindrome', [['x', 'int']], 'bool',
    'Return true if x reads the same forwards and backwards, without converting it to a string.',
    [ex('x = 121', 'true'), ex('x = -121', 'false')]),
  G('count-vowels', 'Count the Vowels', 'Easy', ['Strings', 'Loops'], ['Cognizant'], 'countVowels', [['s', 'string']], 'int',
    'Return how many vowels (a, e, i, o, u, either case) are in s.',
    [ex('s = "CipherSchools"', '3')]),
  G('fibonacci', 'Nth Fibonacci Number', 'Easy', ['Recursion', 'Math'], ['Accenture'], 'fib', [['n', 'int']], 'int',
    'Return the nth Fibonacci number, where fib(0) = 0 and fib(1) = 1.',
    [ex('n = 7', '13')]),
  G('armstrong', 'Armstrong Number', 'Easy', ['Math', 'Loops'], ['Capgemini'], 'isArmstrong', [['n', 'int']], 'bool',
    'Return true if n equals the sum of its digits each raised to the number of digits.',
    [ex('n = 153', 'true', '1³ + 5³ + 3³ = 153')]),
  G('second-largest', 'Second Largest in an Array', 'Easy', ['Arrays'], ['HCL'], 'secondLargest', [['nums', 'int[]']], 'int',
    'Return the second largest distinct value in nums, or -1 if there is none. One pass, no sorting.',
    [ex('nums = [12, 35, 1, 10, 34, 1]', '34')]),
  G('word-frequency', 'Most Frequent Word', 'Medium', ['Strings', 'Hashing'], ['Zoho'], 'mostFrequent', [['text', 'string']], 'string',
    'Return the word that appears most often in text, ignoring case and punctuation. On a tie, return the one that appears first.',
    [ex('text = "Code, test. Code again!"', '"code"')]),
  G('matrix-spiral', 'Print a Matrix in Spiral', 'Medium', ['Arrays', 'Simulation'], ['Paytm'], 'spiralOrder', [['matrix', 'int[][]']], 'int[]',
    'Return all elements of the matrix in spiral order, starting top-left and going clockwise.',
    [ex('matrix = [[1,2,3],[4,5,6],[7,8,9]]', '[1,2,3,6,9,8,7,4,5]')]),
  G('calculator', 'Evaluate an Expression', 'Hard', ['Strings', 'Parsing'], ['Atlassian'], 'calculate', [['expr', 'string']], 'int',
    'Evaluate a string with integers, + - * / and parentheses, following normal precedence. Do not use eval. Division truncates toward zero.',
    [ex('expr = "2 * (3 + 4) - 5 / 2"', '12')]),
  /* First steps, used by the "Where to start" plan (data/startPlan.js) */
  G('celsius', 'Celsius to Fahrenheit', 'Easy', ['Math'], [], 'toFahrenheit', [['celsius', 'double']], 'double',
    'Convert a temperature from Celsius to Fahrenheit. Multiply by 9/5, then add 32.',
    [ex('celsius = 25', '77.0')]),
  G('simple-interest', 'Simple Interest', 'Easy', ['Math'], [], 'simpleInterest', [['principal', 'double'], ['rate', 'double'], ['years', 'double']], 'double',
    'Return the simple interest earned on principal at rate percent a year for the given number of years.',
    [ex('principal = 1000, rate = 5, years = 2', '100.0', '1000 × 5 × 2 / 100 = 100')]),
  G('leap-year', 'Leap Year', 'Easy', ['Conditionals'], [], 'isLeapYear', [['year', 'int']], 'bool',
    'Return true if year is a leap year: divisible by 4, except century years, which must be divisible by 400.',
    [ex('year = 2024', 'true'), ex('year = 1900', 'false')]),
  G('largest-of-three', 'Largest of Three Numbers', 'Easy', ['Conditionals'], [], 'largestOfThree', [['a', 'int'], ['b', 'int'], ['c', 'int']], 'int',
    'Return the largest of a, b and c using conditions, without a built-in max function.',
    [ex('a = 4, b = 9, c = 7', '9')]),
  G('factorial', 'Factorial', 'Easy', ['Loops', 'Math'], [], 'factorial', [['n', 'int']], 'long',
    'Return n!, the product of every number from 1 to n. By definition, 0! is 1.',
    [ex('n = 5', '120', '1 × 2 × 3 × 4 × 5 = 120')]),
  G('sum-of-digits', 'Sum of Digits', 'Easy', ['Loops', 'Math'], [], 'sumOfDigits', [['n', 'int']], 'int',
    'Return the sum of the digits of the non-negative integer n.',
    [ex('n = 4096', '19', '4 + 0 + 9 + 6 = 19')]),
  G('prime-number', 'Prime Number', 'Easy', ['Loops', 'Math'], [], 'isPrime', [['n', 'int']], 'bool',
    'Return true if n is prime: greater than 1 and divisible only by 1 and itself. You only need to check divisors up to √n.',
    [ex('n = 29', 'true'), ex('n = 21', 'false', '21 = 3 × 7')]),
  G('reverse-string', 'Reverse a String', 'Easy', ['Strings', 'Loops'], [], 'reverseString', [['s', 'string']], 'string',
    'Return s with its characters in reverse order, without a built-in reverse function.',
    [ex('s = "code"', '"edoc"')]),
  G('largest-element', 'Largest Element in an Array', 'Easy', ['Arrays'], [], 'largestElement', [['nums', 'int[]']], 'int',
    'Return the largest value in the non-empty array nums. Go through the array once.',
    [ex('nums = [3, 8, 2, 10, 5]', '10')]),
  G('star-triangle', 'Star Triangle', 'Easy', ['Loops'], [], 'starTriangle', [['n', 'int']], 'string[]',
    'Return n rows of stars, where row 1 has one star, row 2 has two, and so on.',
    [ex('n = 3', '["*", "**", "***"]')]),
  G('running-total', 'Running Total', 'Easy', ['Arrays', 'Loops'], [], 'runningTotal', [['nums', 'int[]']], 'int[]',
    'Return an array where each value is the sum of nums from the start up to that position.',
    [ex('nums = [1, 2, 3, 4]', '[1, 3, 6, 10]')]),
  G('gcd', 'Greatest Common Divisor', 'Easy', ['Recursion', 'Math'], [], 'gcd', [['a', 'int'], ['b', 'int']], 'int',
    'Return the largest number that divides both a and b. Try it with recursion: gcd(a, b) = gcd(b, a % b).',
    [ex('a = 48, b = 18', '6')]),

  /* ── SQL ── */
  Q('sql-duplicate-emails', 'Find Duplicate Emails', 'Easy', ['GROUP BY', 'HAVING'], ['TCS'],
    'Return every email that appears more than once.', 'Person(id INT, email VARCHAR)', [ex('a@x.com, b@x.com, a@x.com', 'a@x.com')]),
  Q('sql-never-ordered', 'Customers Who Never Ordered', 'Easy', ['Joins'], ['Flipkart'],
    'List the names of customers who have never placed an order.', 'Customers(id INT, name VARCHAR) · Orders(id INT, customer_id INT)', [ex('Customers: Joe, Henry, Sam · Orders by Joe', 'Henry, Sam')]),
  Q('sql-earn-more', 'Employees Earning More Than Managers', 'Easy', ['Self Join'], ['Amazon'],
    'Return employees who earn more than their manager.', 'Employee(id INT, name VARCHAR, salary INT, manager_id INT)', [ex('Joe 70k (manager Sam 60k)', 'Joe')]),
  Q('sql-orders-per-customer', 'Orders per Customer', 'Easy', ['GROUP BY', 'ORDER BY'], ['Swiggy'],
    'Return each customer id with their number of orders, most orders first.', 'Orders(id INT, customer_id INT, amount INT)', [ex('Orders by 1, 1, 2', '1 → 2, 2 → 1')]),
  Q('sql-second-salary', 'Second Highest Salary', 'Medium', ['Subqueries'], ['Amazon', 'Google'],
    'Return the second highest distinct salary, or NULL if there is none.', 'Employee(id INT, name VARCHAR, salary INT)', [ex('100, 200, 300', '200')]),
  Q('sql-running-total', 'Running Total of Sales', 'Medium', ['Window Functions'], ['Razorpay'],
    'For each day, return the sales amount and the running total up to that day.', 'Sales(day DATE, amount INT)', [ex('10, 20, 5', '10, 30, 35')]),
  Q('sql-top-three', 'Top Three Earners per Department', 'Hard', ['Window Functions', 'Joins'], ['Microsoft'],
    'Return employees who earn one of the top three distinct salaries in their department.', 'Employee(id, name, salary, department_id) · Department(id, name)', [ex('IT: 90k, 85k, 85k, 70k, 69k', 'The 90k, 85k, 85k and 70k earners')])
];

/* ── DUMMY bank filler ─────────────────────────────────────────
   ~430 generated placeholder problems so the page can be shown at
   full size (≈450 in all). Titles, statements, levels and company
   tags are made up from templates; replace with the real bank. */
const GLOBAL_CO = ['Amazon', 'Google', 'Microsoft', 'Meta', 'Apple', 'Uber', 'Adobe', 'Oracle', 'Salesforce', 'LinkedIn', 'Atlassian', 'Intuit', 'Goldman Sachs', 'PayPal', 'Walmart', 'Cisco', 'Nvidia', 'Samsung', 'D. E. Shaw', 'Airbnb', 'Accenture', 'Cognizant', 'Capgemini'];
const INDIAN_CO = ['Flipkart', 'Razorpay', 'Paytm', 'Zoho', 'TCS', 'Infosys', 'Swiggy', 'PhonePe', 'Zomato', 'Zerodha', 'CRED', 'Wipro', 'HCL', 'Myntra', 'Ola', 'Meesho', 'Freshworks', 'Groww', 'Dream11', 'Juspay'];
const ALL_CO = [...GLOBAL_CO, ...INDIAN_CO];
const LEVEL_CYCLE = ['Easy', 'Medium', 'Easy', 'Medium', 'Hard', 'Medium', 'Easy', 'Medium', 'Hard', 'Medium'];

// tiny deterministic "random" so the bank is the same on every load
const pick = (arr, seed) => arr[Math.abs(Math.imul(seed + 1, 2654435761)) % arr.length];
const camel = (t) => t.replace(/[^A-Za-z0-9 ]/g, '').split(' ').filter(Boolean).map((w, i) => (i ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase())).join('');
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const companiesFor = (n) => {
  const a = pick(ALL_CO, n * 7);
  const b = pick(ALL_CO, n * 13 + 5);
  return n % 3 === 0 || a === b ? [a] : [a, b];
};

// DSA: topic → [nouns, params, returns]
const DSA_TOPICS = [
  ['Arrays', ['Subarray', 'Pair Sum', 'Rotation', 'Peak Element', 'Leaders', 'Missing Number', 'Duplicate', 'Equilibrium Index'], [['nums', 'int[]']], 'int'],
  ['Strings', ['Palindrome', 'Anagram Pairs', 'Substring', 'Word Break', 'Common Prefix', 'Vowel Window', 'Repeated Pattern'], [['s', 'string']], 'int'],
  ['Hashing', ['Frequency', 'Distinct Elements', 'Zero Sum Subarray', 'Isomorphic Strings', 'Pair Difference'], [['nums', 'int[]']], 'int'],
  ['Two Pointers', ['Triplet Sum', 'Container', 'Sorted Squares', 'Partition', 'Closest Pair'], [['nums', 'int[]']], 'int'],
  ['Sliding Window', ['Window Maximum', 'Distinct Window', 'Fruit Baskets', 'Window Average', 'Ones After Flips'], [['nums', 'int[]'], ['k', 'int']], 'int'],
  ['Binary Search', ['Rotated Search', 'Square Root', 'Ship Capacity', 'Book Allocation', 'First Occurrence'], [['nums', 'int[]'], ['target', 'int']], 'int'],
  ['Linked List', ['Cycle', 'Middle Node', 'Intersection', 'Palindrome List', 'Reorder List', 'Odd Even List'], [['head', 'ListNode']], 'ListNode'],
  ['Stack', ['Next Greater Element', 'Histogram Area', 'Stock Span', 'Min Stack', 'Decode String'], [['nums', 'int[]']], 'int[]'],
  ['Trees', ['Diameter', 'Level Order', 'Zigzag Traversal', 'Path Sum', 'Symmetric Tree', 'Boundary Traversal'], [['root', 'TreeNode']], 'int'],
  ['Heaps', ['Top K Frequent', 'Median Stream', 'K Closest Points', 'Task Scheduler', 'Merge Ropes'], [['nums', 'int[]'], ['k', 'int']], 'int[]'],
  ['Graphs', ['Connected Components', 'Shortest Path', 'Bipartite Check', 'Rotting Oranges', 'Word Ladder', 'Network Delay'], [['n', 'int'], ['edges', 'int[][]']], 'int'],
  ['Dynamic Programming', ['Climbing Stairs', 'House Robber', 'Partition Subset', 'Longest Increasing Subsequence', 'Unique Paths', 'Knapsack', 'Palindromic Cuts'], [['nums', 'int[]']], 'int'],
  ['Greedy', ['Jump Game', 'Meeting Rooms', 'Gas Station', 'Activity Selection', 'Minimum Platforms'], [['nums', 'int[]']], 'int'],
  ['Backtracking', ['Permutations', 'Combination Sum', 'Sudoku Cells', 'Word Search', 'Letter Combinations'], [['nums', 'int[]']], 'int[][]'],
  ['Bit Manipulation', ['Single Number', 'Set Bits', 'Power of Two', 'XOR Queries', 'Bit Flips'], [['n', 'int']], 'int']
];
const DSA_VERBS = ['Count', 'Find the', 'Maximum', 'Minimum', 'Longest', 'Kth', 'Check'];
const DSA_SUFFIX = ['', ' II', ' III'];

const PROG_TOPICS = [
  ['Loops', ['Pattern Pyramid', 'Multiplication Table', 'Digit Sum', 'Number Reverse', 'Star Diamond'], [['n', 'int']], 'string'],
  ['Math', ['Prime Check', 'GCD and LCM', 'Perfect Number', 'Strong Number', 'Leap Year', 'Base Conversion'], [['n', 'int']], 'bool'],
  ['Strings', ['Title Case', 'Character Count', 'Word Reverse', 'Remove Spaces', 'Caesar Cipher', 'Toggle Case'], [['s', 'string']], 'string'],
  ['Arrays', ['Array Rotation', 'Even Odd Split', 'Running Sum', 'Matrix Transpose', 'Array Average'], [['nums', 'int[]']], 'int[]'],
  ['Recursion', ['Power Function', 'Tower of Hanoi', 'Sum of Digits', 'String Permutations'], [['n', 'int']], 'int'],
  ['OOP', ['Bank Account Class', 'Shape Areas', 'Student Grades', 'Inventory Tracker', 'Parking Lot'], [['ops', 'string[]']], 'string[]']
];
const PROG_VERBS = ['Print the', 'Build a', 'Implement', 'Write a', 'Compute'];

const SQL_TOPICS = [
  ['Joins', ['Customers and Orders', 'Employees and Departments', 'Products Never Sold', 'Students and Courses']],
  ['GROUP BY', ['Orders per City', 'Revenue per Month', 'Average Salary by Role', 'Active Users per Day']],
  ['Window Functions', ['Rank by Score', 'Running Revenue', 'Previous Order Gap', 'Top Seller per Region']],
  ['Subqueries', ['Above Average Salary', 'Latest Order', 'Repeat Customers', 'Second Best Product']],
  ['Date Functions', ['Monthly Signups', 'Weekend Orders', 'Retention After 7 Days', 'Login Streaks']],
  ['Aggregation', ['Total Sales', 'Distinct Visitors', 'Max Order Value', 'Cancelled Order Rate']]
];
const SQL_VERBS = ['Find', 'Report', 'List', 'Calculate', 'Show'];

const generated = [];
const seen = new Set(HAND_PICKED.map((p) => p.title));
const add = (p) => { if (!seen.has(p.title)) { seen.add(p.title); generated.push(p); } };

// DSA: 15 topics × ~5.6 nouns × verbs/suffixes → ~300
let n = 0;
DSA_TOPICS.forEach(([topic, nouns, params, returns], ti) => {
  nouns.forEach((noun, ni) => {
    for (let v = 0; v < 3; v++) {
      n += 1;
      const verb = pick(DSA_VERBS, ti * 31 + ni * 7 + v);
      const title = `${verb} ${noun}${DSA_SUFFIX[v]}`;
      const level = LEVEL_CYCLE[(ti + ni * 3 + v) % LEVEL_CYCLE.length];
      const other = DSA_TOPICS[(ti + ni + 1) % DSA_TOPICS.length][0];
      add(P(`g-${slug(title)}`, title, level, v === 1 ? [topic, other] : [topic], companiesFor(n), camel(title), params, returns,
        `${verb === 'Check' ? 'Decide whether' : 'Work out'} the ${noun.toLowerCase()} for the given input and return the result. Aim for a solution better than brute force.`,
        [ex(params.map(([k, t]) => `${k} = ${t.endsWith('[]') ? '[3, 1, 4, 1, 5]' : t === 'int' ? '3' : '…'}`).join(', '), returns === 'bool' ? 'true' : '2')]));
    }
  });
});

// Programming: ~90
PROG_TOPICS.forEach(([topic, nouns, params, returns], ti) => {
  nouns.forEach((noun, ni) => {
    for (let v = 0; v < 3; v++) {
      n += 1;
      const verb = pick(PROG_VERBS, ti * 17 + ni * 5 + v);
      const title = `${verb} ${noun}${DSA_SUFFIX[v]}`;
      add(G(`g-${slug(title)}`, title, LEVEL_CYCLE[(ti * 2 + ni + v * 3) % LEVEL_CYCLE.length] === 'Hard' && v < 2 ? 'Medium' : LEVEL_CYCLE[(ti * 2 + ni + v * 3) % LEVEL_CYCLE.length],
        [topic], companiesFor(n), camel(title), params, returns,
        `${verb} ${noun.toLowerCase()} for the given input using only core language features.`,
        [ex(params.map(([k]) => `${k} = 5`).join(', '), '…')]));
    }
  });
});

// SQL: ~70
SQL_TOPICS.forEach(([topic, nouns], ti) => {
  nouns.forEach((noun, ni) => {
    for (let v = 0; v < 3; v++) {
      n += 1;
      const verb = pick(SQL_VERBS, ti * 11 + ni * 3 + v);
      const title = `${verb} ${noun}${DSA_SUFFIX[v]}`;
      add(Q(`g-${slug(title)}`, title, LEVEL_CYCLE[(ti + ni * 2 + v) % LEVEL_CYCLE.length], [topic], companiesFor(n),
        `${verb} the ${noun.toLowerCase()} from the tables below.`,
        'Users(id INT, name VARCHAR, city VARCHAR, joined DATE) · Orders(id INT, user_id INT, amount INT, created DATE)',
        [ex('Sample rows in Users and Orders', 'One row per result')]));
    }
  });
});

export const FREE_PROBLEMS = [...HAND_PICKED, ...generated];

export const FREE_TRACKS = [
  { id: 'DSA', label: 'DSA', lede: 'DSA questions asked in real interviews.' },
  { id: 'Programming', label: 'Programming', lede: 'Programming basics to build logic and fluency in any language.' },
  { id: 'SQL', label: 'SQL', lede: 'SQL queries asked in data and backend interviews.' }
];

export const FREE_LEVELS = ['Easy', 'Medium', 'Hard'];

/* Company tags: only the first N problems of each list show them on free Practice.
   The rest show a lock that asks to upgrade; inside Content (DSA Basics / Advanced) they are all shown. */
export const FREE_COMPANY_OPEN = 2;
export const companiesOpen = (p) => FREE_PROBLEMS.filter((x) => x.track === p.track).indexOf(p) < FREE_COMPANY_OPEN;
export const FREE_TOPICS = [...new Set(FREE_PROBLEMS.flatMap((p) => p.topics))].sort();
export const topicsFor = (track) => [...new Set(FREE_PROBLEMS.filter((p) => p.track === track).flatMap((p) => p.topics))].sort();
export const findFreeProblem = (id) => FREE_PROBLEMS.find((p) => p.id === id) || null;

/* Solved state, separate from module progress */
const SOLVED_KEY = 'cs_free_practice_solved';
export const readFreeSolved = () => { try { return JSON.parse(localStorage.getItem(SOLVED_KEY)) || {}; } catch { return {}; } };
export const markFreeSolved = (id) => {
  const all = readFreeSolved();
  all[id] = new Date().toISOString();
  try { localStorage.setItem(SOLVED_KEY, JSON.stringify(all)); } catch { /* storage blocked */ }
};
