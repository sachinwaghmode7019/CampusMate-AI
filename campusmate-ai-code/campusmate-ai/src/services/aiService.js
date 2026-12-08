/**
 * AI Doubt Solver Service
 * Calls the secure backend serverless proxy (/api/ai-doubt) so API keys are NEVER exposed in frontend code.
 * If no live AI API key is configured on the server, transparently falls back to a clearly labelled Demo Mode.
 */

function buildDemoTutorResponse(question, subject, language) {
  const q = String(question || '').trim();
  const lower = q.toLowerCase();

  // Detect topic patterns for tailored step-by-step academic help
  let topicTag = 'General Academic Concept';
  let englishSteps = [
    `**1. Core Concept (${subject}):** Break the problem into inputs, constraints, and expected output before jumping to the final answer.`,
    `**2. Step-by-Step Analysis:**\n   - Identify the fundamental rule or theorem governing "${q.slice(0, 90)}${q.length > 90 ? '...' : ''}".\n   - Work through a small concrete example by hand to verify edge cases.\n   - Check time/space complexity or boundary conditions.`,
    `**3. Quick Summary:** Verify units/assumptions and test your solution on a minimal case.`
  ].join('\n\n');

  if (lower.includes('dijkstra') || lower.includes('shortest path') || lower.includes('graph') || lower.includes('bfs') || lower.includes('dfs')) {
    topicTag = 'Graph Algorithms';
    englishSteps = `**1. Core Idea:** Graph traversal & shortest path algorithms explore vertices systematically.\n\n**2. Step-by-Step Breakdown:**\n- **BFS** explores level-by-level in $O(V + E)$ for unweighted graphs.\n- **Dijkstra's Algorithm** uses a Min-Priority Queue to greedily pick the closest unvisited node in $O((V + E) \\log V)$ (requires non-negative weights).\n- **Bellman-Ford** relaxes all edges $V - 1$ times in $O(V \\cdot E)$ and handles negative edge weights.\n\n\`\`\`python\nimport heapq\ndef dijkstra(graph, start):\n    dist = {node: float('inf') for node in graph}\n    dist[start] = 0\n    pq = [(0, start)]\n    while pq:\n        d, u = heapq.heappop(pq)\n        if d > dist[u]: continue\n        for v, w in graph[u]:\n            if d + w < dist[v]:\n                dist[v] = d + w\n                heapq.heappush(pq, (dist[v], v))\n    return dist\n\`\`\`\n\n**Tip:** Always check whether edge weights can be negative before choosing Dijkstra.`;
  } else if (lower.includes('machine learning') || lower.includes('gradient') || lower.includes('overfit') || lower.includes('svm') || lower.includes('neural') || subject === 'Machine Learning' || subject === 'AIML') {
    topicTag = 'AIML & Machine Learning';
    englishSteps = `**1. Core Principle (${subject}):**\nBalance model capacity (Bias) against sensitivity to training noise (Variance).\n\n**2. Step-by-Step Explanation:**\n- **Objective:** Minimize regularized empirical loss $L(\\theta) + \\lambda R(\\theta)$.\n- **Optimization:** Update weights via Gradient Descent or Adam, ensuring feature scaling (StandardScaler) is fit strictly inside each CV fold to avoid data leakage.\n- **Evaluation:** For imbalanced classes use Precision, Recall, F1-Score, and ROC-AUC rather than raw accuracy.`;
  } else if (lower.includes('binary search') || lower.includes('sort') || lower.includes('dp') || lower.includes('dynamic programming') || lower.includes('recursion') || subject === 'Programming' || subject === 'C Programming' || subject === 'Python' || subject === 'Data Structures & Algorithms') {
    topicTag = 'Programming & Algorithms';
    englishSteps = `**1. Problem Decomposition:** Every algorithmic question in **${subject}** starts with defining state, base case, and transition.\n\n**2. Step-by-Step Approach:**\n- **Step 1:** Clarify constraints ($N \\le 10^5$ usually needs $O(N)$ or $O(N \\log N)$).\n- **Step 2:** Write a brute-force recurrence first, then optimize repeated states with memoization or tabulation.\n- **Step 3:** Dry-run with an empty/single-element edge case.\n\n\`\`\`js\n// Example: Iterative Binary Search O(log n)\nfunction binarySearch(arr, target) {\n  let lo = 0, hi = arr.length - 1;\n  while (lo <= hi) {\n    const mid = lo + Math.floor((hi - lo) / 2);\n    if (arr[mid] === target) return mid;\n    if (arr[mid] < target) lo = mid + 1;\n    else hi = mid - 1;\n  }\n  return -1;\n}\n\`\`\`\n\n**Tip:** Use \`lo + Math.floor((hi - lo) / 2)\` to avoid integer overflow.`;
  } else if (lower.includes('derivative') || lower.includes('integral') || lower.includes('matrix') || lower.includes('eigen') || lower.includes('probability') || subject === 'Mathematics' || subject === 'Engineering Mathematics' || subject === 'Aptitude') {
    topicTag = 'Engineering Mathematics & Aptitude';
    englishSteps = `**1. Mathematical Formulation:**\nIdentify known variables, domain limits, and standard identities applicable to your query.\n\n**2. Step-by-Step Solution Pattern:**\n- **Step 1:** Rewrite the expression in canonical form (e.g., separate variables or factorize).\n- **Step 2:** Apply the relevant rule (Chain/Product rule for calculus, $A\\mathbf{v} = \\lambda \\mathbf{v}$ for eigenvalues, Bayes' theorem for conditional probability).\n- **Step 3:** Substitute boundary values to verify correctness.\n\n**Example Check:** For $\\det(A - \\lambda I) = 0$, the sum of eigenvalues equals $\\text{trace}(A)$ and their product equals $\\det(A)$.`;
  } else if (lower.includes('normalization') || lower.includes('sql') || lower.includes('acid') || lower.includes('deadlock') || lower.includes('tcp') || subject === 'Engineering' || subject === 'DBMS' || subject === 'Operating Systems') {
    topicTag = 'Core Engineering & CS';
    englishSteps = `**1. Core Engineering Principle:**\nUnderstand both the theoretical definition and real-world system trade-off.\n\n**2. Step-by-Step Explanation:**\n- **Definition:** State the exact mechanism clearly (e.g., ACID in DBMS, Banker's safety check in OS, or 3-way handshake in TCP).\n- **Why it matters:** Prevents race conditions, data anomalies, or resource starvation.\n- **Exam Tip:** Draw a neat labeled state diagram or truth/transition table to score full marks.`;
  }

  if (language === 'Hindi') {
    return [
      `### [डेमो AI ट्यूटर — ${subject}]`,
      `**विषय (Topic):** ${topicTag}`,
      `**आपका प्रश्न:** "${q}"`,
      `**चरण-दर-चरण व्याख्या (Step-by-Step Explanation):**`,
      `1. **मूल सिद्धांत (Core Concept):** सबसे पहले प्रश्न की मुख्य शर्तों (inputs, constraints और आवश्यक परिणाम) को स्पष्ट रूप से लिखें।`,
      `2. **हल करने की विधि (Method):**\n   - मानक सूत्र (Formula) या एल्गोरिदम चुनें (जैसे Time Complexity या Engineering Law)।\n   - एक छोटे उदाहरण (Dry Run) से प्रत्येक स्टेप की जाँच करें।\n   - Edge cases (जैसे शून्य, नेगेटिव मान, या खाली इनपुट) का परीक्षण करें।`,
      `3. **परीक्षा सुझाव (Exam Tip):** उत्तर में साफ़ डायग्राम या स्यूडोकोड शामिल करें।`,
      `---`,
      `*नोट: यह Demo AI Mode का उदाहरण उत्तर है। लाइव बहुभाषी Gemini उत्तरों के लिए सर्वर पर \`GEMINI_API_KEY\` सेट करें।*`
    ].join('\n\n');
  }

  if (language === 'Marathi') {
    return [
      `### [डेमो AI ट्यूटर — ${subject}]`,
      `**विषय (Topic):** ${topicTag}`,
      `**तुमचा प्रश्न:** "${q}"`,
      `**टप्प्याटप्प्याने स्पष्टीकरण (Step-by-Step Explanation):**`,
      `1. **मूळ संकल्पना (Core Concept):** सर्वप्रथम प्रश्नातील दिलेली माहिती (Inputs), अटी (Constraints) आणि अपेक्षित उत्तर स्पष्टपणे वेगळे करा.`,
      `2. **सोडवण्याची पद्धत (Approach):**\n   - योग्य सूत्र (Formula) किंवा अल्गोरिदम निवडा.\n   - एका लहान उदाहरणावर (Dry Run) प्रत्येक टप्पा तपासून पहा.\n   - Edge cases (उदा. शून्य किंवा सीमा मूल्ये) तपासण्यास विसरू नका.`,
      `3. **परीक्षेसाठी टीप (Exam Tip):** उत्तरात सुबक आकृती किंवा कोड ब्लॉक लिहिल्यास पूर्ण गुण मिळण्यास मदत होते.`,
      `---`,
      `*टीप: हा Demo AI Mode मधील नमुना प्रतिसाद आहे. थेट (Live) Gemini AI साठी सर्व्हरवर \`GEMINI_API_KEY\` कॉन्फिगर करा.*`
    ].join('\n\n');
  }

  return `${englishSteps}\n\n---\n*Demo AI Mode (${topicTag}) — Configure \`GEMINI_API_KEY\` in Vercel environment variables for live AI responses.*`;
}

export async function askAiDoubt({ question, subject = 'Programming', language = 'English', history = [] }) {
  try {
    const response = await fetch('/api/ai-doubt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, subject, language, history })
    });

    const contentType = response.headers.get('content-type') || '';
    if (response.ok && contentType.includes('application/json')) {
      const data = await response.json();
      if (data.mode === 'live' && data.answer) {
        return {
          mode: 'live',
          model: data.model || 'Gemini',
          answer: data.answer
        };
      }
      if (data.mode === 'demo') {
        return {
          mode: 'demo',
          reason: data.message || 'Server AI API key is not configured.',
          answer: buildDemoTutorResponse(question, subject, language)
        };
      }
      if (data.mode === 'error') {
        return {
          mode: 'demo',
          reason: data.error || 'Live AI temporarily unavailable; switched to Demo Mode.',
          answer: buildDemoTutorResponse(question, subject, language)
        };
      }
    }
  } catch {
    // Local `vite dev` without Vercel serverless runtime falls back cleanly here
  }

  // Simulate realistic response latency in Demo Mode
  await new Promise((resolve) => setTimeout(resolve, 450));
  return {
    mode: 'demo',
    reason: 'Running without live /api/ai-doubt server key (Demo Tutor Mode).',
    answer: buildDemoTutorResponse(question, subject, language)
  };
}
