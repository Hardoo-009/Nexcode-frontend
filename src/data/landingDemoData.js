export const DEMO_PROBLEM = {
  title: '1. Two Sum',
  difficulty: 'Easy',
};

export const DEMO_LANGUAGE_OPTIONS = [
  { id: 'cpp', label: 'C++', shortLabel: 'C++' },
  { id: 'java', label: 'Java', shortLabel: 'Java' },
  { id: 'javascript', label: 'JavaScript', shortLabel: 'JS' },
];

export const DEMO_LANGUAGES = {
  cpp: {
    id: 'cpp',
    label: 'C++',
    fileName: 'twoSum.cpp',
    aiContext: 'Context read: Two Sum · C++',
    streamingLabel: 'Reading your C++ code...',
    telemetry: {
      banner:
        'Accepted  ·  3 / 3 test cases passed  ·  Simulated output (4 ms, 13.4 MB)',
      runtime: '4 ms (simulated)',
      memory: '13.4 MB (simulated)',
    },
    aiHint:
      'Good question. Look at lines 5 and 6 when nums is [3, 3] and target is 6. If you store seen[nums[0]] = 0 before checking seen.count(need), the lookup returns index 0 twice ([0, 0]). Checking seen.count(need) on line 5 before inserting seen[nums[i]] = i on line 6 guarantees you only pair the current element with an earlier index. Can you trace i = 0 and i = 1 in that order?',
    lines: [
      {
        num: 1,
        tokens: [
          { text: 'vector<', cls: 'text-text' },
          { text: 'int', cls: 'text-accent' },
          { text: '> ', cls: 'text-text' },
          { text: 'twoSum', cls: 'text-text' },
          { text: '(vector<', cls: 'text-text-muted' },
          { text: 'int', cls: 'text-accent' },
          { text: '>& nums, ', cls: 'text-text-muted' },
          { text: 'int ', cls: 'text-accent' },
          { text: 'target) {', cls: 'text-text-muted' },
        ],
      },
      {
        num: 2,
        tokens: [
          { text: '  unordered_map<', cls: 'text-text' },
          { text: 'int', cls: 'text-accent' },
          { text: ', ', cls: 'text-text-muted' },
          { text: 'int', cls: 'text-accent' },
          { text: '> seen;', cls: 'text-text' },
        ],
      },
      {
        num: 3,
        tokens: [
          { text: '  for ', cls: 'text-accent' },
          { text: '(', cls: 'text-text-muted' },
          { text: 'int ', cls: 'text-accent' },
          { text: 'i = ', cls: 'text-text' },
          { text: '0', cls: 'text-success' },
          { text: '; i < (', cls: 'text-text-muted' },
          { text: 'int', cls: 'text-accent' },
          { text: ')nums.size(); i++) {', cls: 'text-text-muted' },
        ],
      },
      {
        num: 4,
        tokens: [
          { text: '    int ', cls: 'text-accent' },
          { text: 'need = target - nums[i];', cls: 'text-text' },
        ],
      },
      {
        num: 5,
        tokens: [
          { text: '    if ', cls: 'text-accent' },
          { text: '(seen.count(need)) ', cls: 'text-text' },
          { text: 'return ', cls: 'text-accent' },
          { text: '{seen[need], i};', cls: 'text-text' },
        ],
      },
      {
        num: 6,
        tokens: [{ text: '    seen[nums[i]] = i;', cls: 'text-text' }],
      },
      {
        num: 7,
        tokens: [{ text: '  }', cls: 'text-text-muted' }],
      },
      {
        num: 8,
        tokens: [
          { text: '  return ', cls: 'text-accent' },
          { text: '{};', cls: 'text-text-muted' },
        ],
      },
      {
        num: 9,
        tokens: [{ text: '}', cls: 'text-text-muted' }],
      },
    ],
  },
  java: {
    id: 'java',
    label: 'Java',
    fileName: 'TwoSum.java',
    aiContext: 'Context read: Two Sum · Java',
    streamingLabel: 'Reading your Java code...',
    telemetry: {
      banner:
        'Accepted  ·  3 / 3 test cases passed  ·  Simulated output (2 ms, 44.1 MB)',
      runtime: '2 ms (simulated)',
      memory: '44.1 MB (simulated)',
    },
    aiHint:
      'Good question. Look at lines 5 and 6 when nums is [3, 3] and target is 6. If you call seen.put(nums[0], 0) before checking seen.containsKey(need), the map returns index 0 twice ([0, 0]). Checking seen.containsKey(need) on line 5 before calling seen.put(nums[i], i) on line 6 guarantees you only pair the current element with an earlier index. Can you trace i = 0 and i = 1 in that order?',
    lines: [
      {
        num: 1,
        tokens: [
          { text: 'public int', cls: 'text-accent' },
          { text: '[] ', cls: 'text-text-muted' },
          { text: 'twoSum', cls: 'text-text' },
          { text: '(', cls: 'text-text-muted' },
          { text: 'int', cls: 'text-accent' },
          { text: '[] nums, ', cls: 'text-text-muted' },
          { text: 'int ', cls: 'text-accent' },
          { text: 'target) {', cls: 'text-text-muted' },
        ],
      },
      {
        num: 2,
        tokens: [
          { text: '  Map<Integer, Integer> seen = ', cls: 'text-text' },
          { text: 'new ', cls: 'text-accent' },
          { text: 'HashMap<>();', cls: 'text-text' },
        ],
      },
      {
        num: 3,
        tokens: [
          { text: '  for ', cls: 'text-accent' },
          { text: '(', cls: 'text-text-muted' },
          { text: 'int ', cls: 'text-accent' },
          { text: 'i = ', cls: 'text-text' },
          { text: '0', cls: 'text-success' },
          { text: '; i < nums.length; i++) {', cls: 'text-text-muted' },
        ],
      },
      {
        num: 4,
        tokens: [
          { text: '    int ', cls: 'text-accent' },
          { text: 'need = target - nums[i];', cls: 'text-text' },
        ],
      },
      {
        num: 5,
        tokens: [
          { text: '    if ', cls: 'text-accent' },
          { text: '(seen.containsKey(need)) ', cls: 'text-text' },
          { text: 'return new int', cls: 'text-accent' },
          { text: '[]{seen.get(need), i};', cls: 'text-text' },
        ],
      },
      {
        num: 6,
        tokens: [{ text: '    seen.put(nums[i], i);', cls: 'text-text' }],
      },
      {
        num: 7,
        tokens: [{ text: '  }', cls: 'text-text-muted' }],
      },
      {
        num: 8,
        tokens: [
          { text: '  return new int', cls: 'text-accent' },
          { text: '[]{};', cls: 'text-text-muted' },
        ],
      },
      {
        num: 9,
        tokens: [{ text: '}', cls: 'text-text-muted' }],
      },
    ],
  },
  javascript: {
    id: 'javascript',
    label: 'JavaScript',
    fileName: 'twoSum.js',
    aiContext: 'Context read: Two Sum · JavaScript',
    streamingLabel: 'Reading your JavaScript code...',
    telemetry: {
      banner:
        'Accepted  ·  3 / 3 test cases passed  ·  Simulated output (12 ms, 41.8 MB)',
      runtime: '12 ms (simulated)',
      memory: '41.8 MB (simulated)',
    },
    aiHint:
      'Good question. Look at lines 5 and 6 when nums is [3, 3] and target is 6. If you store nums[0] = 3 with seen.set(nums[0], 0) first and then check for target - 3, the map returns index 0 twice ([0, 0]). Checking seen.has(need) on line 5 before calling seen.set(nums[i], i) on line 6 guarantees you only pair the current element with an earlier index. Can you trace i = 0 and i = 1 in that order?',
    lines: [
      {
        num: 1,
        tokens: [
          { text: 'function ', cls: 'text-accent' },
          { text: 'twoSum', cls: 'text-text' },
          { text: '(nums, target) {', cls: 'text-text-muted' },
        ],
      },
      {
        num: 2,
        tokens: [
          { text: '  const ', cls: 'text-accent' },
          { text: 'seen = ', cls: 'text-text' },
          { text: 'new ', cls: 'text-accent' },
          { text: 'Map();', cls: 'text-text' },
        ],
      },
      {
        num: 3,
        tokens: [
          { text: '  for ', cls: 'text-accent' },
          { text: '(', cls: 'text-text-muted' },
          { text: 'let ', cls: 'text-accent' },
          { text: 'i = ', cls: 'text-text' },
          { text: '0', cls: 'text-success' },
          { text: '; i < nums.length; i++) {', cls: 'text-text-muted' },
        ],
      },
      {
        num: 4,
        tokens: [
          { text: '    const ', cls: 'text-accent' },
          { text: 'need = target - nums[i];', cls: 'text-text' },
        ],
      },
      {
        num: 5,
        tokens: [
          { text: '    if ', cls: 'text-accent' },
          { text: '(seen.has(need)) ', cls: 'text-text' },
          { text: 'return ', cls: 'text-accent' },
          { text: '[seen.get(need), i];', cls: 'text-text' },
        ],
      },
      {
        num: 6,
        tokens: [{ text: '    seen.set(nums[i], i);', cls: 'text-text' }],
      },
      {
        num: 7,
        tokens: [{ text: '  }', cls: 'text-text-muted' }],
      },
      {
        num: 8,
        tokens: [
          { text: '  return ', cls: 'text-accent' },
          { text: '[];', cls: 'text-text-muted' },
        ],
      },
      {
        num: 9,
        tokens: [{ text: '}', cls: 'text-text-muted' }],
      },
    ],
  },
};

export const DEMO_TEST_CASES = [
  {
    id: 'case-1',
    label: 'Case 1',
    input: 'nums = [2,7,11,15], target = 9',
    expected: '[0,1]',
    hidden: false,
  },
  {
    id: 'case-2',
    label: 'Case 2',
    input: 'nums = [3,2,4], target = 6',
    expected: '[1,2]',
    hidden: false,
  },
  {
    id: 'case-3',
    label: 'Case 3 (Hidden)',
    input: 'nums = [3,3], target = 6',
    expected: '[0,1]',
    hidden: true,
  },
];

export const DEMO_AI_PROMPT =
  'Why do I need to check the map before inserting the current number? What breaks on [3, 3] with target 6?';
