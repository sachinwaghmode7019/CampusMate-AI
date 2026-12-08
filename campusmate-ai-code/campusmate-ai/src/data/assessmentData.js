import { daysOffsetDateKey, daysOffsetIso } from '../utils/assessmentUtils';

function q(id, subject, difficulty, topic, question, options, correctIndex, explanation, codeSnippet = '') {
  return {
    id,
    subject,
    difficulty,
    topic,
    question,
    codeSnippet,
    options,
    correctIndex,
    marks: 1,
    explanation
  };
}

export const ASSESSMENT_QUESTION_BANK = [
  // ==================== 1. MATHEMATICS ====================
  q(
    'math-1',
    'Mathematics',
    'Basic',
    'Set Theory & Relations',
    'If a set A has 4 elements, how many symmetric relations can be defined on A?',
    ['2^4', '2^6', '2^10', '2^16'],
    2,
    'A symmetric relation on a set of n elements is determined by the n diagonal pairs and n(n-1)/2 unordered off-diagonal pairs: n + n(n-1)/2 = n(n+1)/2. For n=4, 4(5)/2 = 10, so 2^10 relations.'
  ),
  q(
    'math-2',
    'Mathematics',
    'Basic',
    'Combinatorics',
    'In how many ways can 5 distinct engineering textbooks be arranged on a shelf if 2 specific books must always remain adjacent?',
    ['24', '48', '72', '120'],
    1,
    'Treat the 2 adjacent books as a single block, giving 4! = 24 arrangements. The 2 books within the block can permute in 2! = 2 ways. Total = 24 * 2 = 48.'
  ),
  q(
    'math-3',
    'Mathematics',
    'Basic',
    'Propositional Logic',
    'Which of the following statements is logically equivalent to the implication p -> q?',
    ['~p -> ~q', '~q -> ~p', 'q -> p', 'p AND ~q'],
    1,
    'The contrapositive (~q -> ~p) always shares the exact same truth table as the original conditional statement p -> q.'
  ),
  q(
    'math-4',
    'Mathematics',
    'Intermediate',
    'Graph Theory',
    'A simple connected planar graph has 8 vertices and 13 edges. How many faces (regions) does its planar embedding have?',
    ['5', '6', '7', '8'],
    2,
    'By Euler’s planar graph formula, V - E + F = 2. Substituting V = 8 and E = 13 gives 8 - 13 + F = 2, hence F = 7.'
  ),
  q(
    'math-5',
    'Mathematics',
    'Intermediate',
    'Number Theory',
    'What is the remainder when 3^40 is divided by 7?',
    ['1', '2', '4', '5'],
    2,
    'By Fermat’s Little Theorem, 3^6 ≡ 1 (mod 7). Since 40 = 6*6 + 4, 3^40 ≡ 3^4 = 81 ≡ 4 (mod 7).'
  ),
  q(
    'math-6',
    'Mathematics',
    'Intermediate',
    'Recurrence Relations',
    'What is the closed-form asymptotic solution to the recurrence T(n) = 2T(n/2) + n log n?',
    ['Theta(n)', 'Theta(n log n)', 'Theta(n log^2 n)', 'Theta(n^2)'],
    2,
    'Using Case 2 of the extended Master Theorem, f(n) = n log^k n with k = 1 matches n^(log_b a) * log^k n = n log n, yielding Theta(n log^2 n).'
  ),
  q(
    'math-7',
    'Mathematics',
    'Intermediate',
    'Probability',
    'Two fair six-sided dice are rolled independently. Given that the sum is 8, what is the probability that at least one die shows 5?',
    ['1/5', '2/5', '1/3', '2/9'],
    1,
    'Outcomes summing to 8: {(2,6), (3,5), (4,4), (5,3), (6,2)} — 5 equally likely outcomes. Two of them, (3,5) and (5,3), contain a 5, so P = 2/5.'
  ),
  q(
    'math-8',
    'Mathematics',
    'Advanced',
    'Group Theory',
    'In a finite group G of order 35, what is the maximum possible order of a proper subgroup of G?',
    ['5', '7', '15', '17'],
    1,
    'By Lagrange’s Theorem, the order of any subgroup must divide |G| = 35. The proper divisors of 35 are 1, 5, and 7; hence the maximum proper subgroup order is 7.'
  ),
  q(
    'math-9',
    'Mathematics',
    'Advanced',
    'Lattice & Posets',
    'In a Boolean algebra B, if every element x satisfies x v x\' = 1 and x ^ x\' = 0, how many elements can a finite Boolean algebra have?',
    ['Any even integer', '2^n for some n >= 1', 'n^2 for any n >= 1', 'Any prime power'],
    1,
    'By Stone’s Representation Theorem for finite Boolean algebras, every finite Boolean algebra is isomorphic to the power set of an n-element set, so its cardinality is always 2^n.'
  ),
  q(
    'math-10',
    'Mathematics',
    'Advanced',
    'Generating Functions',
    'What is the coefficient of x^5 in the expansion of (1 - x)^(-3)?',
    ['15', '21', '28', '35'],
    1,
    'The coefficient of x^k in (1 - x)^(-n) is C(n + k - 1, k). For n = 3 and k = 5, C(3 + 5 - 1, 5) = C(7, 5) = 21.'
  ),
  q(
    'math-11',
    'Mathematics',
    'Basic',
    'Pigeonhole Principle',
    'What is the minimum number of students required in a discrete mathematics class to guarantee that at least 4 students receive the same grade out of 5 possible grades (A, B, C, D, F)?',
    ['15', '16', '20', '21'],
    1,
    'By the Generalized Pigeonhole Principle, to guarantee at least k = 4 items in one of n = 5 boxes, we need n(k - 1) + 1 = 5(3) + 1 = 16 students.'
  ),
  q(
    'math-12',
    'Mathematics',
    'Basic',
    'Set Cardinality',
    'In a survey of 100 engineering students, 65 study Python, 45 study C, and 20 study both. How many students study neither Python nor C?',
    ['10', '15', '20', '30'],
    0,
    'By Inclusion-Exclusion: |P U C| = 65 + 45 - 20 = 90. Students studying neither = 100 - 90 = 10.'
  ),
  q(
    'math-13',
    'Mathematics',
    'Intermediate',
    'Trees & Graph Theory',
    'How many labeled spanning trees exist for a complete graph K_5 on 5 vertices?',
    ['25', '64', '125', '625'],
    2,
    'By Cayley’s formula, the number of labeled trees on n vertices is n^(n - 2). For n = 5, 5^(5 - 2) = 5^3 = 125.'
  ),
  q(
    'math-14',
    'Mathematics',
    'Advanced',
    'Modular Arithmetic',
    'What is the multiplicative inverse of 7 modulo 26?',
    ['11', '15', '19', '23'],
    1,
    'Testing 7 * 15 = 105 = 4 * 26 + 1 ≡ 1 (mod 26), so the multiplicative inverse of 7 mod 26 is 15.'
  ),
  q(
    'math-15',
    'Mathematics',
    'Advanced',
    'Partial Orders & Hasse Diagrams',
    'In the poset (D_30, |) of positive divisors of 30 ordered by divisibility, which elements are maximal?',
    ['1 only', '2, 3, 5', '30 only', '6, 10, 15'],
    2,
    'Every divisor of 30 divides 30, so 30 is the unique greatest (and therefore unique maximal) element of the lattice (D_30, |).'
  ),

  // ==================== 2. C PROGRAMMING ====================
  q(
    'c-1',
    'C Programming',
    'Basic',
    'Operators & Precedence',
    'What is the output of the following C code snippet?',
    ['11', '12', '10', 'Undefined behavior'],
    0,
    'Post-increment returns the original value (5) before incrementing x to 6, while pre-increment increments y to 6 first and returns 6. 5 + 6 = 11.',
    'int x = 5, y = 5;\nprintf("%d", x++ + ++y);'
  ),
  q(
    'c-2',
    'C Programming',
    'Basic',
    'Storage Classes',
    'Which storage class preserves the value of a local variable across multiple function invocations in C?',
    ['auto', 'register', 'static', 'extern'],
    2,
    'A local static variable has block scope but static storage duration, so it is initialized once and retains its value across function calls.'
  ),
  q(
    'c-3',
    'C Programming',
    'Basic',
    'Strings & Arrays',
    'What does sizeof("GATE") evaluate to in standard C?',
    ['4', '5', '8', 'Compile error'],
    1,
    'String literals in C include an implicit null terminator "\\0" at the end, so "GATE" occupies 4 + 1 = 5 bytes.'
  ),
  q(
    'c-4',
    'C Programming',
    'Intermediate',
    'Pointers & Arrays',
    'Assume int occupies 4 bytes. What is the output of the following C snippet?',
    ['30', '40', '20', 'Compilation error'],
    0,
    'ptr points to a[1] (20). Expression *(ptr + 1) accesses a[2], which is 30.',
    'int a[] = {10, 20, 30, 40};\nint *ptr = a + 1;\nprintf("%d", *(ptr + 1));'
  ),
  q(
    'c-5',
    'C Programming',
    'Intermediate',
    'Dynamic Memory',
    'What is the key difference between malloc(n * sizeof(int)) and calloc(n, sizeof(int))?',
    [
      'malloc allocates on stack while calloc allocates on heap',
      'calloc zero-initializes allocated memory whereas malloc leaves it uninitialized',
      'malloc returns void* while calloc returns int*',
      'calloc automatically frees memory when scope exits'
    ],
    1,
    'Both allocate heap memory and return void*, but calloc initializes all allocated bytes to zero while malloc leaves indeterminate garbage values.'
  ),
  q(
    'c-6',
    'C Programming',
    'Intermediate',
    'Bitwise Operations',
    'What does the expression (n & (n - 1)) == 0 check for a positive integer n?',
    [
      'Whether n is odd',
      'Whether n is prime',
      'Whether n is a power of 2',
      'Whether n is divisible by 4'
    ],
    2,
    'Powers of 2 have exactly one set bit in binary. Subtracting 1 flips that bit to 0 and all lower bits to 1, so n & (n - 1) equals 0 if and only if n is a power of 2.'
  ),
  q(
    'c-7',
    'C Programming',
    'Intermediate',
    'Recursion',
    'What is printed when fun(4) is called?',
    ['1 2 3 4', '4 3 2 1', '1 2 3', '4 3 2'],
    0,
    'Recursive calls unwind before printf executes (head recursion), printing from base case upward: 1 2 3 4.',
    'void fun(int n) {\n  if (n == 0) return;\n  fun(n - 1);\n  printf("%d ", n);\n}'
  ),
  q(
    'c-8',
    'C Programming',
    'Advanced',
    'Function Pointers',
    'Which declaration correctly defines fp as a pointer to a function taking (int, char) and returning a pointer to int?',
    [
      'int *fp(int, char);',
      'int (*fp)(int, char);',
      'int *(*fp)(int, char);',
      'int (*fp*)(int, char);'
    ],
    2,
    '(*fp) makes fp a pointer, (int, char) specifies parameters, and leading int * specifies the return type is pointer to int.'
  ),
  q(
    'c-9',
    'C Programming',
    'Advanced',
    'Memory Alignment & Structs',
    'On a 64-bit architecture where char is 1 byte, int is 4 bytes (4-byte aligned), and double is 8 bytes (8-byte aligned), what is sizeof(struct Node)?',
    ['13', '16', '24', '20'],
    1,
    'char c (1 byte) + 3 bytes padding + int i (4 bytes) occupies 8 bytes; double d (8 bytes) sits cleanly at offset 8. Total size = 16 bytes.',
    'struct Node {\n  char c;\n  int i;\n  double d;\n};'
  ),
  q(
    'c-10',
    'C Programming',
    'Advanced',
    'Const & Pointers',
    'In the declaration `const int *p = &x;`, which operation causes a compile-time error?',
    ['p = &y;', '*p = 20;', 'int z = *p;', 'p++;'],
    1,
    '`const int *p` is a pointer to a constant integer. The pointer p itself can be reassigned, but the value pointed to (*p) cannot be modified through p.'
  ),
  q(
    'c-11',
    'C Programming',
    'Basic',
    'Control Flow & Switch',
    'What is printed by the following C code when x = 2?',
    ['Two', 'Two Three', 'Two Three Default', 'Compile error'],
    2,
    'Because there are no `break` statements after case 2 and case 3, execution falls through sequentially until the end of the switch block, printing Two Three Default.',
    'int x = 2;\nswitch (x) {\n  case 1: printf("One ");\n  case 2: printf("Two ");\n  case 3: printf("Three ");\n  default: printf("Default");\n}'
  ),
  q(
    'c-12',
    'C Programming',
    'Basic',
    'Standard I/O & Types',
    'Which format specifier is defined in ISO C for printing a `size_t` value returned by `sizeof`?',
    ['%d', '%ld', '%zu', '%u'],
    2,
    'C99 introduced the `%zu` length modifier and conversion specifier specifically for unsigned `size_t` values across 32-bit and 64-bit platforms.'
  ),
  q(
    'c-13',
    'C Programming',
    'Intermediate',
    'Preprocessor Macros',
    'What does `printf("%d", SQ(2 + 3));` output with `#define SQ(x) x * x`?',
    ['25', '11', '13', '10'],
    1,
    'Macro substitution is purely textual: SQ(2 + 3) expands to 2 + 3 * 2 + 3 = 2 + 6 + 3 = 11 due to operator precedence.'
  ),
  q(
    'c-14',
    'C Programming',
    'Advanced',
    'Memory & Undefined Behavior',
    'Which of the following causes a dangling pointer defect in C?',
    [
      'Returning the address of a static local variable',
      'Returning the address of a non-static local stack variable from a function',
      'Assigning NULL to a pointer immediately after free()',
      'Allocating an array with calloc()'
    ],
    1,
    'A non-static local variable is deallocated when its stack frame pops on function return; dereferencing the returned address accesses invalid stack memory.'
  ),
  q(
    'c-15',
    'C Programming',
    'Advanced',
    'Unions & Representation',
    'On a little-endian 32-bit system, if `u.val = 0x12345678`, what is `u.bytes[0]`?',
    ['0x12', '0x34', '0x56', '0x78'],
    3,
    'In little-endian byte order, the least significant byte (0x78) is stored at the lowest memory address (`bytes[0]`).',
    'union Data {\n  unsigned int val;\n  unsigned char bytes[4];\n} u;'
  ),

  // ==================== 3. PYTHON ====================
  q(
    'py-1',
    'Python',
    'Basic',
    'Data Structures',
    'Which Python built-in collection is immutable and preserves insertion order?',
    ['list', 'set', 'tuple', 'dict'],
    2,
    'A tuple is an ordered, immutable sequence in Python. Lists and dicts are mutable, while sets are unordered.'
  ),
  q(
    'py-2',
    'Python',
    'Basic',
    'Slicing & Indexing',
    'What is the output of the following Python statement?',
    ['[4, 3, 2]', '[5, 4, 3]', '[4, 3]', '[2, 3, 4]'],
    0,
    'nums[::-1] reverses [1,2,3,4,5] to [5,4,3,2,1], and slicing [1:4] extracts indices 1, 2, 3 -> [4, 3, 2].',
    'nums = [1, 2, 3, 4, 5]\nprint(nums[::-1][1:4])'
  ),
  q(
    'py-3',
    'Python',
    'Basic',
    'Reference Semantics',
    'What does the following Python code output?',
    ['[1, 2, 3]', '[1, 2, 3, 4]', 'Error', 'None'],
    1,
    'b = a creates an alias referencing the same list object in memory. Appending via b mutates the shared list, so printing a shows [1, 2, 3, 4].',
    'a = [1, 2, 3]\nb = a\nb.append(4)\nprint(a)'
  ),
  q(
    'py-4',
    'Python',
    'Intermediate',
    'Default Mutable Arguments',
    'What is printed by the two consecutive calls to add_item?',
    ['[1] and [2]', '[1] and [1, 2]', '[1] and []', 'TypeError'],
    1,
    'Default parameter objects in Python are evaluated once at function definition time. Therefore both calls mutate the same default list.',
    'def add_item(val, bucket=[]):\n    bucket.append(val)\n    return bucket\n\nprint(add_item(1))\nprint(add_item(2))'
  ),
  q(
    'py-5',
    'Python',
    'Intermediate',
    'Generators & Laziness',
    'Why do generator expressions use O(1) memory compared to list comprehensions?',
    [
      'Generators store compressed bytearrays internally',
      'Generators yield one item at a time on demand via __next__()',
      'Generators offload elements to disk swap automatically',
      'Generators only evaluate integer expressions'
    ],
    1,
    'A generator produces values lazily one at a time upon iteration rather than materializing the entire sequence in memory.'
  ),
  q(
    'py-6',
    'Python',
    'Intermediate',
    'Comprehensions & Dicts',
    'What is the result of `{x: x**2 for x in range(4) if x % 2 == 1}`?',
    ['{1: 1, 3: 9}', '{0: 0, 2: 4}', '{1: 1, 2: 4, 3: 9}', '{1: 2, 3: 6}'],
    0,
    'range(4) yields 0, 1, 2, 3. Filtering x % 2 == 1 keeps 1 and 3, mapping them to their squares: {1: 1, 3: 9}.'
  ),
  q(
    'py-7',
    'Python',
    'Intermediate',
    'Time Complexity',
    'What is the average-case time complexity of checking membership `x in my_set` in Python?',
    ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    0,
    'Python sets are backed by open-addressed hash tables, providing O(1) expected-time membership lookup.'
  ),
  q(
    'py-8',
    'Python',
    'Advanced',
    'Closures & Late Binding',
    'What does `[f() for f in funcs]` evaluate to?',
    ['[0, 1, 2]', '[2, 2, 2]', '[0, 0, 0]', 'NameError'],
    1,
    'Python closures bind variables lexically by name (late binding). By the time each lambda executes, the loop variable i has value 2, so all three return 2.',
    'funcs = [lambda: i for i in range(3)]\nprint([f() for f in funcs])'
  ),
  q(
    'py-9',
    'Python',
    'Advanced',
    'Concurrency & GIL',
    'For CPU-bound numerical computation in CPython, why is `multiprocessing` preferred over `threading`?',
    [
      'Threads cannot access global variables in Python',
      'The Global Interpreter Lock (GIL) allows only one thread to execute Python bytecode at a time per process',
      'Multiprocessing shares heap memory without IPC overhead',
      'Threads in Python do not support floating-point arithmetic'
    ],
    1,
    'CPython’s GIL serializes bytecode execution across threads in a single process. `multiprocessing` spawns separate OS processes with independent GILs to utilize multiple CPU cores.'
  ),
  q(
    'py-10',
    'Python',
    'Advanced',
    'Decorators & Descriptor Protocol',
    'Which `functools` utility ensures a wrapper function preserves the original function’s `__name__` and `__doc__` metadata?',
    ['@functools.lru_cache', '@functools.wraps(func)', '@functools.partial', '@functools.singledispatch'],
    1,
    '`@functools.wraps(func)` copies `__name__`, `__doc__`, `__annotations__`, and `__wrapped__` from the wrapped function onto the decorator wrapper.'
  ),
  q(
    'py-11',
    'Python',
    'Basic',
    'Exception Handling',
    'In a Python `try / except / else / finally` block, when does the `else` clause execute?',
    [
      'Whenever an exception is caught by except',
      'Only if the try block completes without raising any exception',
      'Always, right before finally regardless of exceptions',
      'Only when finally returns False'
    ],
    1,
    'The `else` suite runs strictly when no exception was raised in the `try` block, keeping normal continuation code separate from exception handlers.'
  ),
  q(
    'py-12',
    'Python',
    'Basic',
    'Equality vs Identity',
    'Why should `x is None` be used instead of `x == None` in idiomatic Python?',
    [
      '`==` raises TypeError when comparing against None',
      '`is` checks object identity in O(1) and cannot be overridden by custom `__eq__` methods',
      '`is` performs deep structural comparison',
      '`==` mutates the left operand'
    ],
    1,
    '`None` is a singleton object in Python. `is` compares pointer identity directly and avoids unexpected behavior from overloaded `__eq__` methods.'
  ),
  q(
    'py-13',
    'Python',
    'Intermediate',
    'Iterators & Unpacking',
    'What are the values of `a`, `b`, and `c` after `a, *b, c = [10, 20, 30, 40, 50]`?',
    [
      'a=10, b=[20, 30, 40], c=50',
      'a=[10, 20], b=30, c=[40, 50]',
      'a=10, b=(20, 30, 40), c=50',
      'ValueError: too many values to unpack'
    ],
    0,
    'Extended iterable unpacking (`*b`) captures all middle elements into a `list`: a = 10, b = [20, 30, 40], c = 50.'
  ),
  q(
    'py-14',
    'Python',
    'Advanced',
    'Memory Optimization',
    'What is the primary purpose of defining `__slots__` on a Python class with millions of instances?',
    [
      'To enforce thread-safe locking on attribute writes',
      'To replace per-instance `__dict__` hash maps with fixed-offset storage, reducing memory overhead',
      'To automatically serialize instances to JSON',
      'To prevent inheritance by subclasses'
    ],
    1,
    'Defining `__slots__` avoids allocating a dynamic `__dict__` per instance, significantly cutting RAM footprint and speeding up attribute access.'
  ),
  q(
    'py-15',
    'Python',
    'Advanced',
    'Asyncio & Event Loop',
    'Inside an `async def` coroutine, calling `time.sleep(5)` instead of `await asyncio.sleep(5)` causes:',
    [
      'Automatic offloading to a background thread',
      'Blocking of the entire event loop so no other concurrent coroutines can progress for 5 seconds',
      'A SyntaxError at module import time',
      'Immediate cancellation of the running task'
    ],
    1,
    '`time.sleep()` is a synchronous blocking syscall that freezes the single-threaded event loop, whereas `await asyncio.sleep()` yields control back to the loop.'
  ),

  // ==================== 4. AIML ====================
  q(
    'aiml-1',
    'AIML',
    'Basic',
    'Uninformed Search',
    'Which uninformed search strategy is guaranteed to find the shortest path (minimum edge count) in an unweighted graph?',
    ['Depth-First Search (DFS)', 'Breadth-First Search (BFS)', 'Depth-Limited Search', 'Hill Climbing'],
    1,
    'BFS explores nodes level by level in order of increasing depth, guaranteeing the shallowest goal state in an unweighted graph.'
  ),
  q(
    'aiml-2',
    'AIML',
    'Basic',
    'Informed Search',
    'In the A* search algorithm, what does the evaluation function f(n) = g(n) + h(n) represent?',
    [
      'Exact path cost from start to goal',
      'Estimated total cost of the cheapest solution passing through node n',
      'Depth of node n multiplied by branching factor',
      'Heuristic error margin at node n'
    ],
    1,
    'g(n) is the actual path cost from the start state to n, and h(n) is the heuristic estimate from n to the goal; f(n) estimates total solution cost through n.'
  ),
  q(
    'aiml-3',
    'AIML',
    'Basic',
    'Knowledge Representation',
    'In propositional logic, converting a knowledge base to Conjunctive Normal Form (CNF) is primarily required for which inference rule?',
    ['Modus Ponens', 'Resolution Refutation', 'Forward Chaining', 'Bayes Rule'],
    1,
    'Resolution operates on clauses (disjunctions of literals) arranged as a conjunction (CNF) to derive contradictions.'
  ),
  q(
    'aiml-4',
    'AIML',
    'Intermediate',
    'Heuristic Admissibility',
    'For A* tree search to be guaranteed optimal, the heuristic function h(n) must be:',
    [
      'Consistent and always strictly greater than g(n)',
      'Admissible (never overestimates the true minimum cost to reach the goal)',
      'Monotonically increasing along every path',
      'Zero for all non-goal nodes'
    ],
    1,
    'An admissible heuristic satisfies 0 <= h(n) <= h*(n), ensuring A* never prunes an optimal path before expanding the goal.'
  ),
  q(
    'aiml-5',
    'AIML',
    'Intermediate',
    'Adversarial Search',
    'What is the best-case time complexity of Minimax with Alpha-Beta pruning for branching factor b and depth d?',
    ['O(b^d)', 'O(b^(d/2))', 'O(d log b)', 'O(b * d)'],
    1,
    'With optimal move ordering, Alpha-Beta pruning halves the effective exponent, reducing complexity from O(b^d) to O(b^(d/2)).'
  ),
  q(
    'aiml-6',
    'AIML',
    'Intermediate',
    'Constraint Satisfaction',
    'Which heuristic in Constraint Satisfaction Problems (CSPs) chooses the variable with the fewest remaining legal values?',
    [
      'Least Constraining Value (LCV)',
      'Minimum Remaining Values (MRV)',
      'Degree Heuristic',
      'Arc Consistency (AC-3)'
    ],
    1,
    'Minimum Remaining Values (also called fail-first heuristic) selects the variable with the smallest domain of legal values to detect dead-ends early.'
  ),
  q(
    'aiml-7',
    'AIML',
    'Intermediate',
    'Probabilistic Reasoning',
    'In a Bayesian Network, a node is conditionally independent of all its non-descendants given its:',
    ['Children', 'Parents', 'Root ancestors', 'Markov blanket only'],
    1,
    'By the local Markov property of Bayesian networks, every variable is conditionally independent of its non-descendants given its immediate parents.'
  ),
  q(
    'aiml-8',
    'AIML',
    'Advanced',
    'Markov Decision Processes',
    'In Reinforcement Learning, what is the role of the discount factor gamma in [0, 1) within the Bellman equation?',
    [
      'It scales the learning rate of stochastic gradient descent',
      'It weights future rewards relative to immediate rewards and guarantees convergence of infinite sums',
      'It forces exploration over exploitation',
      'It normalizes transition probabilities to sum to 1'
    ],
    1,
    'Gamma geometrically discounts future rewards (gamma^t * R_t), bounding infinite-horizon returns when rewards are bounded.'
  ),
  q(
    'aiml-9',
    'AIML',
    'Advanced',
    'Neural Architectures',
    'In Scaled Dot-Product Self-Attention, why is QK^T divided by sqrt(d_k) before applying softmax?',
    [
      'To enforce L1 sparsity on attention weights',
      'To prevent large dot products from pushing softmax into regions with vanishingly small gradients',
      'To reduce the quadratic O(N^2) complexity to linear O(N)',
      'To make attention matrices symmetric'
    ],
    1,
    'When dimension d_k is large, dot products grow in variance proportional to d_k, saturating softmax. Dividing by sqrt(d_k) restores unit variance.'
  ),
  q(
    'aiml-10',
    'AIML',
    'Advanced',
    'LLM & RAG Systems',
    'Which decoding strategy samples tokens from the smallest vocabulary subset whose cumulative probability exceeds threshold p?',
    ['Beam Search', 'Top-k Sampling', 'Nucleus (Top-p) Sampling', 'Greedy Decoding'],
    2,
    'Nucleus (Top-p) sampling dynamically adjusts the candidate token pool so their cumulative probability mass reaches at least p.'
  ),
  q(
    'aiml-11',
    'AIML',
    'Basic',
    'Agent Environments',
    'In Russell & Norvig’s classification, a chess engine playing against an opponent with full board visibility operates in which environment?',
    [
      'Partially observable and stochastic',
      'Fully observable, deterministic, and adversarial (multi-agent)',
      'Continuous and episodic',
      'Partially observable and static'
    ],
    1,
    'Both players observe the complete board state (fully observable), moves lead to deterministic states, and the opponent acts as a competitive agent.'
  ),
  q(
    'aiml-12',
    'AIML',
    'Basic',
    'Search Complexity',
    'Which search algorithm combines the O(bd) space efficiency of DFS with the completeness and optimality guarantees of BFS?',
    [
      'Greedy Best-First Search',
      'Iterative Deepening Depth-First Search (IDDFS)',
      'Bidirectional DFS',
      'Simulated Annealing'
    ],
    1,
    'IDDFS repeatedly runs depth-limited DFS with increasing depth limits, achieving O(bd) memory while finding the shallowest goal like BFS.'
  ),
  q(
    'aiml-13',
    'AIML',
    'Intermediate',
    'First-Order Logic',
    'During resolution in First-Order Logic, what is Skolemization used for?',
    [
      'Sorting Horn clauses alphabetically',
      'Eliminating existential quantifiers by introducing Skolem constants or functions',
      'Computing posterior probabilities in Markov chains',
      'Pruning redundant edges in search trees'
    ],
    1,
    'Skolemization replaces existentially quantified variables with constants or functions of enclosing universally quantified variables prior to unification.'
  ),
  q(
    'aiml-14',
    'AIML',
    'Advanced',
    'Reinforcement Learning',
    'Why is Q-learning classified as an off-policy Temporal Difference (TD) control algorithm?',
    [
      'It requires a complete transition probability model T(s, a, s\')',
      'Its update target uses max_a\' Q(s\', a\') corresponding to the greedy optimal policy while following an exploratory behavior policy',
      'It only updates value estimates at the end of an episode',
      'It eliminates the discount factor gamma'
    ],
    1,
    'Q-learning learns the value of the optimal greedy policy (`max_a\' Q(s\', a\')`) independently of the epsilon-greedy behavior policy used to collect experience.'
  ),
  q(
    'aiml-15',
    'AIML',
    'Advanced',
    'Retrieval-Augmented Generation',
    'In a Retrieval-Augmented Generation (RAG) pipeline, why is hybrid retrieval (BM25 + dense vector embeddings) often superior to dense retrieval alone?',
    [
      'BM25 reduces transformer context window size to zero',
      'Hybrid retrieval captures both exact lexical/identifier matches (BM25) and semantic similarity (dense vectors)',
      'Dense embeddings cannot index PDF documents',
      'BM25 eliminates the need for an LLM generator'
    ],
    1,
    'Dense embeddings excel at semantic paraphrasing, while sparse lexical scoring (BM25) preserves precision on exact error codes, acronyms, and domain terms.'
  ),

  // ==================== 5. ENGINEERING MATHEMATICS ====================
  q(
    'em-1',
    'Engineering Mathematics',
    'Basic',
    'Linear Algebra',
    'If A is a 3x3 matrix with eigenvalues 2, -3, and 5, what is the determinant of A?',
    ['4', '-30', '30', '10'],
    1,
    'The determinant of a square matrix equals the product of its eigenvalues: 2 * (-3) * 5 = -30.'
  ),
  q(
    'em-2',
    'Engineering Mathematics',
    'Basic',
    'Matrix Properties',
    'What is the trace of a square matrix equal to?',
    [
      'Product of its diagonal entries',
      'Sum of its eigenvalues',
      'Rank of the matrix',
      'Norm of its largest eigenvector'
    ],
    1,
    'The trace (sum of main diagonal entries) of any n x n matrix equals the sum of its eigenvalues counted with algebraic multiplicity.'
  ),
  q(
    'em-3',
    'Engineering Mathematics',
    'Basic',
    'Differential Calculus',
    'What is lim (x -> 0) (sin 5x) / (3x)?',
    ['0', '1', '5/3', '3/5'],
    2,
    'Using lim (u -> 0) (sin u)/u = 1: (sin 5x)/(3x) = (5/3) * (sin 5x)/(5x) -> 5/3.'
  ),
  q(
    'em-4',
    'Engineering Mathematics',
    'Intermediate',
    'Vector Calculus',
    'If f(x, y, z) = x^2 y + y^2 z, what is the gradient grad(f) at the point (1, 2, 1)?',
    ['(4, 5, 4)', '(2, 5, 4)', '(4, 4, 2)', '(2, 4, 5)'],
    0,
    'df/dx = 2xy = 4; df/dy = x^2 + 2yz = 1 + 4 = 5; df/dz = y^2 = 4. Thus grad(f) = (4, 5, 4).'
  ),
  q(
    'em-5',
    'Engineering Mathematics',
    'Intermediate',
    'Ordinary Differential Equations',
    'What is the general solution of the homogeneous ODE: y\'\' - 5y\' + 6y = 0?',
    [
      'y = C1 e^(2x) + C2 e^(3x)',
      'y = C1 e^(-2x) + C2 e^(-3x)',
      'y = (C1 + C2 x) e^(2x)',
      'y = C1 cos(2x) + C2 sin(3x)'
    ],
    0,
    'The characteristic equation r^2 - 5r + 6 = 0 factors into (r - 2)(r - 3) = 0, giving roots r = 2, 3 and general solution C1 e^(2x) + C2 e^(3x).'
  ),
  q(
    'em-6',
    'Engineering Mathematics',
    'Intermediate',
    'Laplace Transforms',
    'What is the Laplace transform L{ t * e^(-2t) } for s > -2?',
    ['1 / (s + 2)', '1 / (s + 2)^2', '2 / (s + 2)^3', 's / (s + 2)^2'],
    1,
    'Since L{t} = 1/s^2, applying the first shifting theorem L{e^(at) f(t)} = F(s - a) with a = -2 yields 1 / (s + 2)^2.'
  ),
  q(
    'em-7',
    'Engineering Mathematics',
    'Intermediate',
    'Numerical Methods',
    'What is the order of convergence of the Newton-Raphson method for finding a simple root of f(x) = 0?',
    ['Linear (order 1)', 'Superlinear (order 1.618)', 'Quadratic (order 2)', 'Cubic (order 3)'],
    2,
    'For a simple root (f\'(r) != 0), the error in Newton-Raphson satisfies e_{n+1} ≈ C * e_n^2, giving quadratic convergence.'
  ),
  q(
    'em-8',
    'Engineering Mathematics',
    'Advanced',
    'Complex Analysis',
    'By Cauchy’s Residue Theorem, what is the value of the contour integral of 1/(z - 2) counterclockwise around the circle |z| = 3?',
    ['0', 'pi * i', '2 * pi * i', '4 * pi * i'],
    2,
    'The simple pole z = 2 lies strictly inside |z| = 3 with residue 1. By Cauchy’s Residue Theorem, the integral equals 2 * pi * i * Res = 2 * pi * i.'
  ),
  q(
    'em-9',
    'Engineering Mathematics',
    'Advanced',
    'Linear Algebra & SVD',
    'For any real m x n matrix A, the Singular Value Decomposition A = U Sigma V^T guarantees that the columns of V are eigenvectors of:',
    ['A + A^T', 'A A^T', 'A^T A', 'A^(-1)'],
    2,
    'Right singular vectors (columns of V) are orthonormal eigenvectors of the symmetric positive semidefinite matrix A^T A.'
  ),
  q(
    'em-10',
    'Engineering Mathematics',
    'Advanced',
    'Fourier Series',
    'At a point of jump discontinuity x0 of a piecewise smooth periodic function f(x), its Fourier series converges to:',
    [
      'f(x0+)',
      'f(x0-)',
      '(f(x0+) + f(x0-)) / 2',
      '0'
    ],
    2,
    'By Dirichlet’s theorem for Fourier series, at a jump discontinuity the series converges to the arithmetic mean of the left-hand and right-hand limits.'
  ),
  q(
    'em-11',
    'Engineering Mathematics',
    'Basic',
    'Linear Systems & Rank',
    'A homogeneous linear system Ax = 0 with n variables has a nontrivial (non-zero) solution if and only if:',
    [
      'rank(A) = n',
      'rank(A) < n',
      'det(A) != 0',
      'A is symmetric'
    ],
    1,
    'By the Rank-Nullity Theorem, nullity(A) = n - rank(A). Nontrivial solutions exist iff nullity(A) >= 1, i.e., rank(A) < n.'
  ),
  q(
    'em-12',
    'Engineering Mathematics',
    'Basic',
    'Probability Distributions',
    'For a Binomial distribution B(n = 100, p = 0.2), what are its mean and variance?',
    ['Mean = 20, Variance = 16', 'Mean = 20, Variance = 20', 'Mean = 16, Variance = 20', 'Mean = 80, Variance = 16'],
    0,
    'For B(n, p), Mean = np = 100 * 0.2 = 20, and Variance = np(1 - p) = 20 * 0.8 = 16.'
  ),
  q(
    'em-13',
    'Engineering Mathematics',
    'Intermediate',
    'Numerical Integration',
    'Simpson’s 1/3 rule gives exact results for integrating any polynomial up to degree:',
    ['1', '2', '3', '4'],
    2,
    'Although Simpson’s 1/3 rule is derived using quadratic (degree 2) Lagrange interpolation, symmetry causes the cubic error term to vanish, making it exact up to degree 3.'
  ),
  q(
    'em-14',
    'Engineering Mathematics',
    'Advanced',
    'Vector Calculus & Divergence',
    'For the position vector field r = x i + y j + z k in R^3, what is div(r) = nabla . r?',
    ['0', '1', '3', 'r^2'],
    2,
    'div(r) = d(x)/dx + d(y)/dy + d(z)/dz = 1 + 1 + 1 = 3.'
  ),
  q(
    'em-15',
    'Engineering Mathematics',
    'Advanced',
    'Cayley-Hamilton Theorem',
    'If a 2x2 matrix A has characteristic polynomial lambda^2 - 4*lambda + 3 = 0, then A^(-1) equals:',
    ['(4I - A) / 3', '(A - 4I) / 3', '(4I + A) / 3', '(3I - A) / 4'],
    0,
    'By Cayley-Hamilton, A^2 - 4A + 3I = 0 => A(4I - A) = 3I => A^(-1) = (4I - A) / 3.'
  ),

  // ==================== 6. MACHINE LEARNING ====================
  q(
    'ml-1',
    'Machine Learning',
    'Basic',
    'Bias-Variance Tradeoff',
    'A model achieves 99.2% training accuracy but only 61.5% validation accuracy. Which condition best describes this behavior?',
    ['High Bias (Underfitting)', 'High Variance (Overfitting)', 'Data Leakage', 'Optimal Generalization'],
    1,
    'A wide gap between very high training performance and poor validation performance indicates high variance (overfitting to training noise).'
  ),
  q(
    'ml-2',
    'Machine Learning',
    'Basic',
    'Evaluation Metrics',
    'In an imbalanced binary classification problem (e.g. fraud detection), which metric balances Precision and Recall via their harmonic mean?',
    ['Accuracy', 'F1-Score', 'Mean Squared Error', 'R-Squared'],
    1,
    'F1-Score = 2 * (Precision * Recall) / (Precision + Recall), penalizing extreme imbalance between precision and recall.'
  ),
  q(
    'ml-3',
    'Machine Learning',
    'Basic',
    'Feature Scaling',
    'Which algorithm is most sensitive to unscaled feature magnitudes?',
    ['Decision Tree', 'Random Forest', 'k-Nearest Neighbors (k-NN)', 'XGBoost'],
    2,
    'k-NN relies on Euclidean/Minkowski distances between feature vectors, so features with larger numerical ranges dominate distance calculations unless standardized.'
  ),
  q(
    'ml-4',
    'Machine Learning',
    'Intermediate',
    'Regularization',
    'Why does L1 (Lasso) regularization produce sparse weight vectors compared to L2 (Ridge) regularization?',
    [
      'L1 penalty has non-differentiable corners along coordinate axes, driving weak weights to exact zero',
      'L1 squares all coefficients before summing',
      'L1 automatically performs PCA before regression',
      'L2 uses gradient ascent instead of gradient descent'
    ],
    0,
    'The diamond-shaped L1 constraint region ||w||_1 <= t has vertices on the coordinate axes, where the contour of the loss function frequently intersects and sets weights to exactly 0.'
  ),
  q(
    'ml-5',
    'Machine Learning',
    'Intermediate',
    'Logistic Regression',
    'What loss function is minimized during binary Logistic Regression training?',
    ['Hinge Loss', 'Binary Cross-Entropy (Log Loss)', 'Huber Loss', 'Triplet Loss'],
    1,
    'Maximizing the Bernoulli likelihood of predicted sigmoid probabilities is equivalent to minimizing Binary Cross-Entropy loss, which is convex for logistic regression.'
  ),
  q(
    'ml-6',
    'Machine Learning',
    'Intermediate',
    'Decision Trees',
    'For a binary node with class proportions p = 0.5 and 1 - p = 0.5, what is the Gini Impurity?',
    ['0.0', '0.25', '0.5', '1.0'],
    2,
    'Gini Impurity = 1 - (p^2 + (1 - p)^2) = 1 - (0.25 + 0.25) = 0.5, which is the maximum impurity for binary classes.'
  ),
  q(
    'ml-7',
    'Machine Learning',
    'Intermediate',
    'Ensemble Learning',
    'How do Bagging (e.g., Random Forest) and Boosting (e.g., Gradient Boosting) primarily differ?',
    [
      'Bagging trains trees sequentially to reduce bias; Boosting trains trees independently to reduce variance',
      'Bagging trains parallel models on bootstrap samples to reduce variance; Boosting trains sequentially to reduce bias',
      'Boosting cannot be used for regression',
      'Bagging requires feature normalization while Boosting does not'
    ],
    1,
    'Bagging averages independent high-variance estimators on bootstrap samples (variance reduction), whereas Boosting iteratively fits residual errors (bias reduction).'
  ),
  q(
    'ml-8',
    'Machine Learning',
    'Intermediate',
    'Dimensionality Reduction',
    'In Principal Component Analysis (PCA), the first principal component maximizes:',
    [
      'Class separability via Fisher ratio',
      'Projected variance of the centered dataset',
      'Reconstruction error',
      'Mutual information with target labels'
    ],
    1,
    'PCA is unsupervised and finds orthogonal unit directions along which the variance of the centered data is maximized.'
  ),
  q(
    'ml-9',
    'Machine Learning',
    'Advanced',
    'Support Vector Machines',
    'In soft-margin SVM optimization, increasing the regularization parameter C leads to:',
    [
      'Wider margin and more margin violations tolerated',
      'Narrower margin and stricter penalty on misclassified training points',
      'Zero support vectors',
      'Elimination of the kernel trick'
    ],
    1,
    'C weights the sum of slack variables xi_i in the primal objective (1/2)||w||^2 + C sum(xi_i). Larger C penalizes misclassifications heavily, shrinking the margin.'
  ),
  q(
    'ml-10',
    'Machine Learning',
    'Advanced',
    'Optimization',
    'How does the Adam optimizer improve upon standard Stochastic Gradient Descent?',
    [
      'By computing the exact inverse Hessian matrix at every step',
      'By combining momentum (first moment) with adaptive per-parameter learning rates (second moment) and bias correction',
      'By discarding mini-batches with high gradient norm',
      'By freezing weights after 10 epochs'
    ],
    1,
    'Adam tracks exponential moving averages of gradients (m_t) and squared gradients (v_t) with bias-correction terms to adapt step sizes per parameter.'
  ),
  q(
    'ml-11',
    'Machine Learning',
    'Intermediate',
    'Cross-Validation',
    'When tuning hyperparameters on a dataset, why should StandardScaler be fit inside each cross-validation fold rather than on the full dataset beforehand?',
    [
      'Fitting on the full dataset causes data leakage from validation folds into training statistics',
      'StandardScaler fails on datasets larger than 1,000 rows',
      'Cross-validation requires integer-valued features only',
      'Test accuracy becomes artificially lower when fit on full data'
    ],
    0,
    'Computing global mean/std before splitting leaks validation distribution information into training, yielding overly optimistic validation scores.'
  ),
  q(
    'ml-12',
    'Machine Learning',
    'Advanced',
    'ROC-AUC Analysis',
    'An ROC-AUC score of 0.50 on a binary classifier indicates:',
    [
      '50% precision at all thresholds',
      'Performance equivalent to random guessing across thresholds',
      'Perfect separation of positive and negative classes',
      'Severe class imbalance in the test set'
    ],
    1,
    'ROC-AUC represents the probability that a randomly chosen positive instance is ranked higher than a randomly chosen negative instance; 0.5 corresponds to random ranking.'
  ),
  q(
    'ml-13',
    'Machine Learning',
    'Basic',
    'Unsupervised Learning',
    'Which clustering algorithm requires specifying the number of clusters k before fitting and minimizes within-cluster sum of squared distances?',
    ['DBSCAN', 'k-Means', 'Agglomerative Hierarchical Clustering', 't-SNE'],
    1,
    'k-Means partitions points into k Voronoi cells by iteratively assigning points to nearest centroids and minimizing intra-cluster inertia.'
  ),
  q(
    'ml-14',
    'Machine Learning',
    'Basic',
    'Linear Regression',
    'In Ordinary Least Squares (OLS) regression, adding an irrelevant random feature to the training set will cause training R^2 to:',
    [
      'Strictly decrease',
      'Never decrease (stay the same or slightly increase)',
      'Always drop to 0',
      'Become negative'
    ],
    1,
    'Ordinary R^2 is non-decreasing as features are added because OLS can always assign coefficient 0 to the new feature; Adjusted R^2 penalizes unnecessary predictors.'
  ),
  q(
    'ml-15',
    'Machine Learning',
    'Advanced',
    'Kernel Methods',
    'What does Mercer’s Theorem guarantee for a kernel function K(x, z) used in Support Vector Machines?',
    [
      'That training completes in O(n) time',
      'That K(x, z) corresponds to a valid inner product <phi(x), phi(z)> in a reproducing kernel Hilbert space if its Gram matrix is positive semidefinite',
      'That the decision boundary is always linear in input space',
      'That outliers are automatically removed'
    ],
    1,
    'Mercer’s condition ensures the Gram matrix K_{ij} = K(x_i, x_j) is positive semidefinite, making the dual SVM quadratic program convex and well-defined.'
  ),

  // ==================== 7. APTITUDE ====================
  q(
    'apt-1',
    'Aptitude',
    'Basic',
    'Time, Speed & Distance',
    'A train 180 m long passes an electric pole in 9 seconds. What is its speed in km/h?',
    ['60 km/h', '68 km/h', '72 km/h', '80 km/h'],
    2,
    'Speed = 180 / 9 = 20 m/s. Converting to km/h: 20 * (18/5) = 72 km/h.'
  ),
  q(
    'apt-2',
    'Aptitude',
    'Basic',
    'Percentages & Ratios',
    'If the price of a server component increases by 25%, by what percentage must consumption be reduced so expenditure remains unchanged?',
    ['15%', '20%', '25%', '33.3%'],
    1,
    'Required reduction = (25 / (100 + 25)) * 100 = (25 / 125) * 100 = 20%.'
  ),
  q(
    'apt-3',
    'Aptitude',
    'Basic',
    'Time & Work',
    'Engineer A can complete a module in 12 days and Engineer B in 18 days. Working together, in how many days will they complete the module?',
    ['6.5 days', '7.2 days', '8.0 days', '9.0 days'],
    1,
    'Combined rate = 1/12 + 1/18 = (3 + 2)/36 = 5/36 work/day. Total time = 36/5 = 7.2 days.'
  ),
  q(
    'apt-4',
    'Aptitude',
    'Intermediate',
    'Profit & Loss',
    'A vendor marks an item 40% above cost price and offers a 20% discount on the marked price. What is the net profit percentage?',
    ['10%', '12%', '15%', '20%'],
    1,
    'Let CP = 100. Marked Price = 140. Selling Price = 140 * 0.80 = 112. Net profit = 12%.'
  ),
  q(
    'apt-5',
    'Aptitude',
    'Intermediate',
    'Permutations & Probability',
    'A committee of 4 is formed from 5 CSE students and 4 ECE students. What is the probability that the committee has exactly 2 CSE and 2 ECE students?',
    ['10/21', '5/14', '4/9', '1/3'],
    0,
    'Favorable ways = C(5,2) * C(4,2) = 10 * 6 = 60. Total ways = C(9,4) = 126. Probability = 60/126 = 10/21.'
  ),
  q(
    'apt-6',
    'Aptitude',
    'Intermediate',
    'Mixtures & Alligation',
    'In what ratio must two solutions of 30% and 55% concentration be mixed to obtain a 40% solution?',
    ['2 : 3', '3 : 2', '1 : 2', '5 : 3'],
    1,
    'By alligation: (55 - 40) : (40 - 30) = 15 : 10 = 3 : 2.'
  ),
  q(
    'apt-7',
    'Aptitude',
    'Intermediate',
    'Data Interpretation & Averages',
    'The average score of 20 students in an evaluation is 68. If the highest and lowest scores (96 and 32) are excluded, what is the new average?',
    ['68.5', '68.44', '69.0', '67.5'],
    1,
    'Original sum = 20 * 68 = 1360. Remaining sum = 1360 - (96 + 32) = 1232. New average = 1232 / 18 = 68.44.'
  ),
  q(
    'apt-8',
    'Aptitude',
    'Advanced',
    'Logical Deduction & Clocks',
    'At 3:40 PM, what is the acute/smaller angle between the hour hand and the minute hand of an analog clock?',
    ['120 deg', '130 deg', '135 deg', '140 deg'],
    1,
    'Angle = |30*H - 5.5*M| = |30*3 - 5.5*40| = |90 - 220| = 130 degrees.'
  ),
  q(
    'apt-9',
    'Aptitude',
    'Advanced',
    'Pipes & Cisterns',
    'Pipe A fills a tank in 10 hours, Pipe B in 15 hours, and Pipe C empties it in 30 hours. If all three are opened together, how long does it take to fill the tank?',
    ['6 hours', '7.5 hours', '8 hours', '10 hours'],
    1,
    'Net hourly rate = 1/10 + 1/15 - 1/30 = (3 + 2 - 1)/30 = 4/30 = 2/15. Time = 15/2 = 7.5 hours.'
  ),
  q(
    'apt-10',
    'Aptitude',
    'Advanced',
    'Number Series & Divisibility',
    'Find the remainder when (17^23 + 29^23) is divided by 23.',
    ['0', '1', '17', '22'],
    0,
    'Using the identity a^n + b^n is divisible by (a + b) when n is odd: 17 + 29 = 46 = 2 * 23, which is divisible by 23. Remainder = 0.'
  ),
  q(
    'apt-11',
    'Aptitude',
    'Basic',
    'Simple & Compound Interest',
    'What is the compound interest on Rs. 10,000 for 2 years at 10% per annum compounded annually?',
    ['Rs. 2,000', 'Rs. 2,100', 'Rs. 2,200', 'Rs. 1,900'],
    1,
    'Amount = 10000 * (1.10)^2 = 12,100. Compound Interest = 12,100 - 10,000 = Rs. 2,100.'
  ),
  q(
    'apt-12',
    'Aptitude',
    'Basic',
    'Ages & Linear Equations',
    'The ratio of present ages of A and B is 3 : 4. Five years hence, the ratio becomes 4 : 5. What is A’s present age?',
    ['12 years', '15 years', '18 years', '20 years'],
    1,
    'Let ages be 3x and 4x. (3x + 5)/(4x + 5) = 4/5 => 15x + 25 = 16x + 20 => x = 5. A’s age = 3 * 5 = 15 years.'
  ),
  q(
    'apt-13',
    'Aptitude',
    'Intermediate',
    'Boats & Streams',
    'A boat travels 24 km downstream in 2 hours and returns upstream in 3 hours. What is the speed of the stream?',
    ['1 km/h', '2 km/h', '3 km/h', '4 km/h'],
    1,
    'Downstream speed = 24/2 = 12 km/h. Upstream speed = 24/3 = 8 km/h. Stream speed = (12 - 8)/2 = 2 km/h.'
  ),
  q(
    'apt-14',
    'Aptitude',
    'Advanced',
    'Syllogism & Logical Reasoning',
    'Statements: All compilers are translators. Some translators are interpreters. Conclusion I: Some compilers are interpreters. Conclusion II: All translators are compilers. Which follows?',
    ['Only Conclusion I', 'Only Conclusion II', 'Both I and II', 'Neither I nor II'],
    3,
    'From "All A are B" and "Some B are C", no definite overlap between A and C is guaranteed (I does not follow), nor is the converse "All B are A" valid (II does not follow).'
  ),
  q(
    'apt-15',
    'Aptitude',
    'Advanced',
    'Data Sufficiency & Logarithms',
    'If log_10(2) ≈ 0.3010, how many digits are there in 2^50 in base 10?',
    ['15', '16', '17', '18'],
    1,
    'Number of digits = floor(50 * log_10(2)) + 1 = floor(50 * 0.3010) + 1 = floor(15.05) + 1 = 16 digits.'
  )
];

function getQuestionsForSubject(subject, count = 10) {
  return ASSESSMENT_QUESTION_BANK.filter((item) => item.subject === subject).slice(0, count);
}

const mlQuestions = getQuestionsForSubject('Machine Learning', 12);
const cQuestions = getQuestionsForSubject('C Programming', 10);
const pyQuestions = getQuestionsForSubject('Python', 12);
const aimlQuestions = getQuestionsForSubject('AIML', 12);
const mathQuestions = getQuestionsForSubject('Mathematics', 10);
const emathQuestions = getQuestionsForSubject('Engineering Mathematics', 12);
const aptQuestions = getQuestionsForSubject('Aptitude', 15);

export const INITIAL_ASSESSMENTS = [
  {
    id: 'asm-today-ml',
    title: 'Daily Academic Assessment — Machine Learning & Optimization',
    subject: 'Machine Learning',
    difficulty: 'Intermediate',
    type: 'Daily Assessment',
    department: 'CSE',
    semester: 5,
    durationMinutes: 20,
    marksPerQuestion: 1,
    negativeMarking: 0,
    totalMarks: mlQuestions.length,
    scheduledDate: daysOffsetDateKey(0),
    status: 'Active',
    createdBy: 'fac-2',
    createdByName: 'Prof. Rohan Verma',
    instructions:
      'Attempt all 12 questions within the 20-minute window. Each question carries 1 mark with no negative marking. Flag uncertain questions for review before final submission.',
    questions: mlQuestions,
    createdAt: daysOffsetIso(0, 6, 0)
  },
  {
    id: 'asm-today-c',
    title: 'Daily Academic Assessment — C Programming & Memory Systems',
    subject: 'C Programming',
    difficulty: 'Intermediate',
    type: 'Daily Assessment',
    department: 'CSE',
    semester: 5,
    durationMinutes: 15,
    marksPerQuestion: 1,
    negativeMarking: 0,
    totalMarks: cQuestions.length,
    scheduledDate: daysOffsetDateKey(0),
    status: 'Active',
    createdBy: 'fac-1',
    createdByName: 'Dr. Ananya Deshmukh',
    instructions:
      'Evaluate pointer arithmetic, memory alignment, and storage classes carefully. Time limit: 15 minutes.',
    questions: cQuestions,
    createdAt: daysOffsetIso(0, 6, 15)
  },
  {
    id: 'asm-today-py',
    title: 'Daily Academic Assessment — Python Data Structures & Concurrency',
    subject: 'Python',
    difficulty: 'Intermediate',
    type: 'Daily Assessment',
    department: 'All',
    semester: 5,
    durationMinutes: 15,
    marksPerQuestion: 1,
    negativeMarking: 0,
    totalMarks: pyQuestions.length,
    scheduledDate: daysOffsetDateKey(0),
    status: 'Active',
    createdBy: 'fac-3',
    createdByName: 'Prof. Sneha Nair',
    instructions:
      'Covers slicing, reference semantics, generators, closures, and GIL concurrency. Complete all 12 MCQs in 15 minutes.',
    questions: pyQuestions,
    createdAt: daysOffsetIso(0, 6, 20)
  },
  {
    id: 'asm-today-aiml',
    title: 'Daily Academic Assessment — AIML Search, Logic & Attention',
    subject: 'AIML',
    difficulty: 'Intermediate',
    type: 'Daily Assessment',
    department: 'AIML',
    semester: 5,
    durationMinutes: 20,
    marksPerQuestion: 1,
    negativeMarking: 0,
    totalMarks: aimlQuestions.length,
    scheduledDate: daysOffsetDateKey(0),
    status: 'Active',
    createdBy: 'fac-2',
    createdByName: 'Prof. Rohan Verma',
    instructions:
      'Covers BFS/A* heuristics, Alpha-Beta pruning, CSPs, Bayesian networks, and scaled dot-product attention.',
    questions: aimlQuestions,
    createdAt: daysOffsetIso(0, 6, 25)
  },
  {
    id: 'asm-today-math',
    title: 'Daily Academic Assessment — Discrete Mathematics & Probability',
    subject: 'Mathematics',
    difficulty: 'Basic',
    type: 'Daily Assessment',
    department: 'All',
    semester: 3,
    durationMinutes: 15,
    marksPerQuestion: 1,
    negativeMarking: 0,
    totalMarks: mathQuestions.length,
    scheduledDate: daysOffsetDateKey(0),
    status: 'Active',
    createdBy: 'fac-1',
    createdByName: 'Dr. Ananya Deshmukh',
    instructions:
      'Covers relations, combinatorics, logic, planar graphs, number theory, and recurrence bounds.',
    questions: mathQuestions,
    createdAt: daysOffsetIso(0, 6, 30)
  },
  {
    id: 'asm-today-emath',
    title: 'Daily Academic Assessment — Engineering Mathematics & Transforms',
    subject: 'Engineering Mathematics',
    difficulty: 'Intermediate',
    type: 'Daily Assessment',
    department: 'All',
    semester: 3,
    durationMinutes: 20,
    marksPerQuestion: 1,
    negativeMarking: 0,
    totalMarks: emathQuestions.length,
    scheduledDate: daysOffsetDateKey(0),
    status: 'Active',
    createdBy: 'fac-1',
    createdByName: 'Dr. Ananya Deshmukh',
    instructions:
      'Covers eigenvalues, vector gradients, ODEs, Laplace transforms, Newton-Raphson, and SVD.',
    questions: emathQuestions,
    createdAt: daysOffsetIso(0, 6, 35)
  },
  {
    id: 'asm-today-apt',
    title: 'Daily Academic Assessment — Quantitative Aptitude & Reasoning',
    subject: 'Aptitude',
    difficulty: 'Basic',
    type: 'Daily Assessment',
    department: 'All',
    semester: 5,
    durationMinutes: 20,
    marksPerQuestion: 1,
    negativeMarking: 0,
    totalMarks: aptQuestions.length,
    scheduledDate: daysOffsetDateKey(0),
    status: 'Active',
    createdBy: 'fac-3',
    createdByName: 'Prof. Sneha Nair',
    instructions:
      'Timed 15-question campus placement screening set covering time-work, probability, ratios, and logical deduction.',
    questions: aptQuestions,
    createdAt: daysOffsetIso(0, 6, 40)
  },
  {
    id: 'asm-up-aiml',
    title: 'Scheduled Assessment — AIML Search & Probabilistic Reasoning',
    subject: 'AIML',
    difficulty: 'Advanced',
    type: 'Scheduled Evaluation',
    department: 'CSE',
    semester: 5,
    durationMinutes: 25,
    marksPerQuestion: 2,
    negativeMarking: 0,
    totalMarks: aimlQuestions.length * 2,
    scheduledDate: daysOffsetDateKey(1),
    status: 'Scheduled',
    createdBy: 'fac-2',
    createdByName: 'Prof. Rohan Verma',
    instructions:
      'Covers heuristic admissibility, Alpha-Beta pruning complexity, MDPs, and attention scaling.',
    questions: aimlQuestions.map((item) => ({ ...item, marks: 2 })),
    createdAt: daysOffsetIso(-1, 14, 0)
  },
  {
    id: 'asm-up-emath',
    title: 'Scheduled Assessment — Engineering Mathematics (ODE & Linear Algebra)',
    subject: 'Engineering Mathematics',
    difficulty: 'Intermediate',
    type: 'Scheduled Evaluation',
    department: 'All',
    semester: 5,
    durationMinutes: 20,
    marksPerQuestion: 1,
    negativeMarking: 0,
    totalMarks: emathQuestions.length,
    scheduledDate: daysOffsetDateKey(2),
    status: 'Scheduled',
    createdBy: 'fac-1',
    createdByName: 'Dr. Ananya Deshmukh',
    instructions: 'Standard engineering mathematics evaluation covering eigenvalues, Laplace transforms, and vector calculus.',
    questions: emathQuestions,
    createdAt: daysOffsetIso(-1, 15, 0)
  },
  {
    id: 'asm-past-py',
    title: 'Daily Academic Assessment — Python Internals & Concurrency',
    subject: 'Python',
    difficulty: 'Intermediate',
    type: 'Daily Assessment',
    department: 'CSE',
    semester: 5,
    durationMinutes: 15,
    marksPerQuestion: 1,
    negativeMarking: 0,
    totalMarks: pyQuestions.length,
    scheduledDate: daysOffsetDateKey(-1),
    status: 'Active',
    createdBy: 'fac-3',
    createdByName: 'Prof. Sneha Nair',
    instructions: 'Evaluates Python data model, closures, generators, and GIL concurrency.',
    questions: pyQuestions,
    createdAt: daysOffsetIso(-1, 6, 0)
  },
  {
    id: 'asm-past-math',
    title: 'Daily Academic Assessment — Discrete Mathematics & Graph Theory',
    subject: 'Mathematics',
    difficulty: 'Intermediate',
    type: 'Daily Assessment',
    department: 'CSE',
    semester: 5,
    durationMinutes: 15,
    marksPerQuestion: 1,
    negativeMarking: 0,
    totalMarks: mathQuestions.length,
    scheduledDate: daysOffsetDateKey(-3),
    status: 'Active',
    createdBy: 'fac-1',
    createdByName: 'Dr. Ananya Deshmukh',
    instructions: 'Covers planar graphs, modular arithmetic, combinatorics, and recurrence relations.',
    questions: mathQuestions,
    createdAt: daysOffsetIso(-3, 6, 0)
  },
  {
    id: 'asm-past-emath',
    title: 'Daily Academic Assessment — Engineering Mathematics Diagnostics',
    subject: 'Engineering Mathematics',
    difficulty: 'Advanced',
    type: 'Daily Assessment',
    department: 'All',
    semester: 5,
    durationMinutes: 20,
    marksPerQuestion: 1,
    negativeMarking: 0,
    totalMarks: emathQuestions.length,
    scheduledDate: daysOffsetDateKey(-5),
    status: 'Active',
    createdBy: 'fac-1',
    createdByName: 'Dr. Ananya Deshmukh',
    instructions: 'Diagnostic assessment on calculus, complex residues, and matrix decompositions.',
    questions: emathQuestions,
    createdAt: daysOffsetIso(-5, 6, 0)
  },
  {
    id: 'asm-past-apt',
    title: 'Daily Academic Assessment — Quantitative Aptitude & Reasoning',
    subject: 'Aptitude',
    difficulty: 'Basic',
    type: 'Daily Assessment',
    department: 'All',
    semester: 5,
    durationMinutes: 15,
    marksPerQuestion: 1,
    negativeMarking: 0,
    totalMarks: aptQuestions.length,
    scheduledDate: daysOffsetDateKey(-8),
    status: 'Active',
    createdBy: 'fac-3',
    createdByName: 'Prof. Sneha Nair',
    instructions: 'Campus placement screening speed and accuracy evaluation.',
    questions: aptQuestions,
    createdAt: daysOffsetIso(-8, 6, 0)
  },
  {
    id: 'asm-past-aiml',
    title: 'Daily Academic Assessment — AIML Core Foundations',
    subject: 'AIML',
    difficulty: 'Intermediate',
    type: 'Daily Assessment',
    department: 'CSE',
    semester: 5,
    durationMinutes: 15,
    marksPerQuestion: 1,
    negativeMarking: 0,
    totalMarks: aimlQuestions.length,
    scheduledDate: daysOffsetDateKey(-14),
    status: 'Active',
    createdBy: 'fac-2',
    createdByName: 'Prof. Rohan Verma',
    instructions: 'Search heuristics, CSPs, and Bayesian inference.',
    questions: aimlQuestions,
    createdAt: daysOffsetIso(-14, 6, 0)
  }
];

function buildSeededAnswers(questions, correctCount) {
  const answers = {};
  const questionResults = [];
  questions.forEach((item, idx) => {
    const isCorrect = idx < correctCount;
    const selectedIndex = isCorrect ? item.correctIndex : (item.correctIndex + 1) % 4;
    answers[item.id] = selectedIndex;
    questionResults.push({
      questionId: item.id,
      topic: item.topic,
      selectedIndex,
      correctIndex: item.correctIndex,
      status: isCorrect ? 'correct' : 'incorrect',
      marksAwarded: isCorrect ? item.marks || 1 : 0,
      maxMarks: item.marks || 1
    });
  });
  return { answers, questionResults };
}

function makeAttempt({
  id,
  assessment,
  student,
  correctCount,
  timeSpentSeconds,
  submittedAt
}) {
  const { answers, questionResults } = buildSeededAnswers(assessment.questions, correctCount);
  const totalMarks = assessment.questions.reduce((acc, item) => acc + (item.marks || 1), 0);
  const score = questionResults.reduce((acc, r) => acc + r.marksAwarded, 0);
  const incorrectCount = assessment.questions.length - correctCount;
  const percentage = Number(((score / totalMarks) * 100).toFixed(1));
  const accuracy = Number(((correctCount / assessment.questions.length) * 100).toFixed(1));

  return {
    id,
    assessmentId: assessment.id,
    assessmentTitle: assessment.title,
    subject: assessment.subject,
    difficulty: assessment.difficulty,
    studentId: student.id,
    studentName: student.name,
    rollNo: student.rollNo,
    department: student.department,
    semester: student.semester,
    answers,
    markedForReview: [],
    questionResults,
    score,
    totalMarks,
    percentage,
    accuracy,
    correctCount,
    incorrectCount,
    unattemptedCount: 0,
    totalQuestions: assessment.questions.length,
    timeSpentSeconds,
    submittedAt
  };
}

const stu1 = { id: 'stu-1', name: 'Aarav Sharma', rollNo: 'CSE23041', department: 'CSE', semester: 5 };
const stu2 = { id: 'stu-2', name: 'Priya Patel', rollNo: 'CSE23018', department: 'CSE', semester: 5 };
const stu3 = { id: 'stu-3', name: 'Kabir Deshpande', rollNo: 'IT23009', department: 'IT', semester: 5 };
const stu4 = { id: 'stu-4', name: 'Diya Menon', rollNo: 'ECE23014', department: 'ECE', semester: 5 };

const findAsm = (id) => INITIAL_ASSESSMENTS.find((a) => a.id === id);
const asmTodayMl = findAsm('asm-today-ml');
const asmTodayC = findAsm('asm-today-c');
const asmPastPy = findAsm('asm-past-py');
const asmPastMath = findAsm('asm-past-math');
const asmPastEmath = findAsm('asm-past-emath');
const asmPastApt = findAsm('asm-past-apt');
const asmPastAiml = findAsm('asm-past-aiml');

export const INITIAL_ASSESSMENT_ATTEMPTS = [
  // Today's submissions by peers (leaves Today's ML & C assessments open for Aarav Sharma to attempt!)
  makeAttempt({
    id: 'attm-today-stu2',
    assessment: asmTodayMl,
    student: stu2,
    correctCount: 11,
    timeSpentSeconds: 740,
    submittedAt: daysOffsetIso(0, 6, 45)
  }),
  makeAttempt({
    id: 'attm-today-stu3',
    assessment: asmTodayMl,
    student: stu3,
    correctCount: 9,
    timeSpentSeconds: 890,
    submittedAt: daysOffsetIso(0, 6, 50)
  }),
  makeAttempt({
    id: 'attm-today-stu4',
    assessment: asmTodayC,
    student: stu4,
    correctCount: 8,
    timeSpentSeconds: 610,
    submittedAt: daysOffsetIso(0, 6, 30)
  }),

  // Aarav Sharma (stu-1) chronological assessment history (weekly + monthly)
  makeAttempt({
    id: 'attm-stu1-py',
    assessment: asmPastPy,
    student: stu1,
    correctCount: 9,
    timeSpentSeconds: 620,
    submittedAt: daysOffsetIso(-1, 18, 10)
  }),
  makeAttempt({
    id: 'attm-stu1-math',
    assessment: asmPastMath,
    student: stu1,
    correctCount: 7,
    timeSpentSeconds: 710,
    submittedAt: daysOffsetIso(-3, 17, 45)
  }),
  makeAttempt({
    id: 'attm-stu1-emath',
    assessment: asmPastEmath,
    student: stu1,
    correctCount: 5,
    timeSpentSeconds: 980,
    submittedAt: daysOffsetIso(-5, 19, 20)
  }),
  makeAttempt({
    id: 'attm-stu1-apt',
    assessment: asmPastApt,
    student: stu1,
    correctCount: 5,
    timeSpentSeconds: 790,
    submittedAt: daysOffsetIso(-8, 16, 15)
  }),
  makeAttempt({
    id: 'attm-stu1-aiml',
    assessment: asmPastAiml,
    student: stu1,
    correctCount: 8,
    timeSpentSeconds: 685,
    submittedAt: daysOffsetIso(-14, 15, 30)
  }),

  // Peer weekly attempts for realistic weekly leaderboard & faculty class analytics
  makeAttempt({
    id: 'attm-stu2-py',
    assessment: asmPastPy,
    student: stu2,
    correctCount: 10,
    timeSpentSeconds: 590,
    submittedAt: daysOffsetIso(-1, 17, 30)
  }),
  makeAttempt({
    id: 'attm-stu2-math',
    assessment: asmPastMath,
    student: stu2,
    correctCount: 9,
    timeSpentSeconds: 650,
    submittedAt: daysOffsetIso(-3, 16, 15)
  }),
  makeAttempt({
    id: 'attm-stu3-py',
    assessment: asmPastPy,
    student: stu3,
    correctCount: 8,
    timeSpentSeconds: 710,
    submittedAt: daysOffsetIso(-1, 19, 5)
  }),
  makeAttempt({
    id: 'attm-stu3-emath',
    assessment: asmPastEmath,
    student: stu3,
    correctCount: 7,
    timeSpentSeconds: 830,
    submittedAt: daysOffsetIso(-5, 18, 10)
  }),
  makeAttempt({
    id: 'attm-stu4-math',
    assessment: asmPastMath,
    student: stu4,
    correctCount: 7,
    timeSpentSeconds: 760,
    submittedAt: daysOffsetIso(-3, 18, 40)
  }),
  makeAttempt({
    id: 'attm-stu4-emath',
    assessment: asmPastEmath,
    student: stu4,
    correctCount: 6,
    timeSpentSeconds: 910,
    submittedAt: daysOffsetIso(-5, 20, 5)
  })
];
