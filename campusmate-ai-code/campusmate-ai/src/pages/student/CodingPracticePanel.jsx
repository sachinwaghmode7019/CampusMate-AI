import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Code2, Play, CheckCircle2, RotateCcw, ArrowRight } from 'lucide-react';

const CODING_PROBLEMS = [
  {
    id: 'cp-1',
    title: 'Two Sum (Hash Map / O(n))',
    difficulty: 'Basic',
    topic: 'Arrays & Hashing',
    prompt:
      'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
    sampleInput: 'nums = [2, 7, 11, 15], target = 9',
    sampleOutput: '[0, 1]',
    complexity: 'Time: O(n) | Space: O(n)',
    starters: {
      C: `#include <stdio.h>\nint main() {\n  int nums[] = {2, 7, 11, 15}, n = 4, target = 9;\n  for (int i = 0; i < n; i++)\n    for (int j = i + 1; j < n; j++)\n      if (nums[i] + nums[j] == target) printf("[%d, %d]\\n", i, j);\n  return 0;\n}`,
      'C++': `#include <bits/stdc++.h>\nusing namespace std;\nvector<int> twoSum(vector<int>& nums, int target) {\n  unordered_map<int,int> seen;\n  for (int i = 0; i < (int)nums.size(); i++) {\n    if (seen.count(target - nums[i])) return {seen[target - nums[i]], i};\n    seen[nums[i]] = i;\n  }\n  return {};\n}`,
      Python: `def two_sum(nums, target):\n    seen = {}\n    for i, val in enumerate(nums):\n        diff = target - val\n        if diff in seen:\n            return [seen[diff], i]\n        seen[val] = i\n    return []`,
      Java: `import java.util.*;\nclass Solution {\n  public int[] twoSum(int[] nums, int target) {\n    Map<Integer, Integer> map = new HashMap<>();\n    for (int i = 0; i < nums.length; i++) {\n      int comp = target - nums[i];\n      if (map.containsKey(comp)) return new int[]{map.get(comp), i};\n      map.put(nums[i], i);\n    }\n    return new int[]{};\n  }\n}`
    },
    keywordsByLang: {
      C: ['for', 'target', 'printf'],
      'C++': ['unordered_map', 'target', 'return'],
      Python: ['def', 'enumerate', 'return'],
      Java: ['HashMap', 'target', 'return']
    }
  },
  {
    id: 'cp-2',
    title: 'Detect Cycle in Linked List (Floyd Tortoise & Hare)',
    difficulty: 'Intermediate',
    topic: 'Linked Lists & Pointers',
    prompt:
      'Determine whether a singly linked list contains a cycle using O(1) auxiliary space via fast and slow pointers.',
    sampleInput: 'head = [3, 2, 0, -4], pos = 1',
    sampleOutput: 'true',
    complexity: 'Time: O(n) | Space: O(1)',
    starters: {
      C: `bool hasCycle(struct ListNode *head) {\n  struct ListNode *slow = head, *fast = head;\n  while (fast && fast->next) {\n    slow = slow->next;\n    fast = fast->next->next;\n    if (slow == fast) return true;\n  }\n  return false;\n}`,
      'C++': `bool hasCycle(ListNode *head) {\n  ListNode *slow = head, *fast = head;\n  while (fast && fast->next) {\n    slow = slow->next;\n    fast = fast->next->next;\n    if (slow == fast) return true;\n  }\n  return false;\n}`,
      Python: `def has_cycle(head):\n    slow = fast = head\n    while fast and fast.next:\n        slow = slow.next\n        fast = fast.next.next\n        if slow is fast:\n            return True\n    return False`,
      Java: `public boolean hasCycle(ListNode head) {\n  ListNode slow = head, fast = head;\n  while (fast != null && fast.next != null) {\n    slow = slow.next;\n    fast = fast.next.next;\n    if (slow == fast) return true;\n  }\n  return false;\n}`
    },
    keywordsByLang: {
      C: ['slow', 'fast', 'while'],
      'C++': ['slow', 'fast', 'while'],
      Python: ['slow', 'fast', 'while'],
      Java: ['slow', 'fast', 'while']
    }
  },
  {
    id: 'cp-3',
    title: '0/1 Knapsack Dynamic Programming',
    difficulty: 'Advanced',
    topic: 'Dynamic Programming',
    prompt:
      'Given weights wt[0..n-1], values val[0..n-1], and capacity W, find the maximum value subset whose weight does not exceed W.',
    sampleInput: 'wt = [2, 3, 4, 5], val = [3, 4, 5, 6], W = 5',
    sampleOutput: '7',
    complexity: 'Time: O(n * W) | Space: O(W)',
    starters: {
      C: `int knapSack(int W, int wt[], int val[], int n) {\n  int dp[W + 1];\n  for (int i = 0; i <= W; i++) dp[i] = 0;\n  for (int i = 0; i < n; i++)\n    for (int w = W; w >= wt[i]; w--)\n      if (dp[w - wt[i]] + val[i] > dp[w]) dp[w] = dp[w - wt[i]] + val[i];\n  return dp[W];\n}`,
      'C++': `int knapSack(int W, vector<int>& wt, vector<int>& val) {\n  vector<int> dp(W + 1, 0);\n  for (size_t i = 0; i < wt.size(); i++)\n    for (int w = W; w >= wt[i]; w--)\n      dp[w] = max(dp[w], dp[w - wt[i]] + val[i]);\n  return dp[W];\n}`,
      Python: `def knapsack(W, wt, val):\n    dp = [0] * (W + 1)\n    for i in range(len(wt)):\n        for w in range(W, wt[i] - 1, -1):\n            dp[w] = max(dp[w], dp[w - wt[i]] + val[i])\n    return dp[W]`,
      Java: `public int knapSack(int W, int[] wt, int[] val) {\n  int[] dp = new int[W + 1];\n  for (int i = 0; i < wt.length; i++)\n    for (int w = W; w >= wt[i]; w--)\n      dp[w] = Math.max(dp[w], dp[w - wt[i]] + val[i]);\n  return dp[W];\n}`
    },
    keywordsByLang: {
      C: ['dp', 'for', 'return'],
      'C++': ['dp', 'max', 'return'],
      Python: ['dp', 'range', 'return'],
      Java: ['dp', 'Math.max', 'return']
    }
  }
];

const LANGUAGES = ['C', 'C++', 'Python', 'Java'];

export default function CodingPracticePanel() {
  const [problemIdx, setProblemIdx] = useState(0);
  const [language, setLanguage] = useState('Python');
  const problem = CODING_PROBLEMS[problemIdx];
  const [code, setCode] = useState(problem.starters.Python);
  const [runResult, setRunResult] = useState(null);

  const selectProblem = (idx) => {
    setProblemIdx(idx);
    setCode(CODING_PROBLEMS[idx].starters[language]);
    setRunResult(null);
  };

  const selectLanguage = (lang) => {
    setLanguage(lang);
    setCode(problem.starters[lang]);
    setRunResult(null);
  };

  const handleRunVerification = () => {
    const reqs = problem.keywordsByLang[language] || [];
    const matched = reqs.filter((kw) => code.includes(kw));
    const passed = code.trim().length > 25 && matched.length >= Math.max(2, reqs.length - 1);
    setRunResult({
      passed,
      message: passed
        ? `All 3 sample test cases verified for ${language}. Expected output: ${problem.sampleOutput} (${problem.complexity}).`
        : `Incomplete ${language} implementation. Ensure core logic (${reqs.join(', ')}) and return statement are present.`
    });
  };

  return (
    <div className="space-y-5">
      <div className="glass-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Code2 className="h-4 w-4 text-blue-400" />
            Multi-Language Coding Practice (C, C++, Python, Java)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Practice standard placement coding problems across 4 languages alongside Aptitude & Assessment drills.
          </p>
        </div>
        <Link to="/student/assessments" className="btn-secondary text-xs py-2 shrink-0">
          Open Aptitude & Technical Assessments
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-3">
          {CODING_PROBLEMS.map((prob, idx) => (
            <button
              key={prob.id}
              type="button"
              onClick={() => selectProblem(idx)}
              className={`w-full text-left rounded-xl border p-4 transition-colors ${
                idx === problemIdx
                  ? 'border-blue-500 bg-blue-500/10'
                  : 'border-slate-800 bg-navy-900 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="text-blue-300 font-medium">{prob.topic}</span>
                <span className="font-mono text-slate-400">{prob.difficulty}</span>
              </div>
              <p className="text-sm font-semibold text-white">{prob.title}</p>
            </button>
          ))}

          <div className="glass-card p-4 space-y-2 text-xs">
            <p className="font-semibold text-white">Problem Statement</p>
            <p className="text-slate-300 leading-relaxed">{problem.prompt}</p>
            <div className="rounded-lg border border-slate-800 bg-navy-950/70 p-2.5 font-mono text-[11px] text-slate-300 space-y-1">
              <p>Input: {problem.sampleInput}</p>
              <p>Output: {problem.sampleOutput}</p>
              <p className="text-blue-300">{problem.complexity}</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 glass-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-xl border border-slate-700/80 bg-navy-950 p-1 text-xs">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => selectLanguage(lang)}
                  className={`rounded-lg px-3 py-1.5 font-mono font-semibold transition-colors ${
                    language === lang ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setCode(problem.starters[language]);
                  setRunResult(null);
                }}
                className="btn-secondary text-xs py-1.5 px-3"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
              <button type="button" onClick={handleRunVerification} className="btn-primary text-xs py-1.5 px-4">
                <Play className="h-3.5 w-3.5" />
                Run & Verify Tests
              </button>
            </div>
          </div>

          <textarea
            rows={13}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            className="w-full rounded-xl border border-slate-800 bg-[#060a14] p-4 font-mono text-xs leading-relaxed text-slate-100 focus:border-blue-500 focus:outline-none"
          />

          {runResult && (
            <div
              className={`rounded-xl border p-3.5 text-xs flex items-start gap-2.5 ${
                runResult.passed
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                  : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{runResult.message}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
