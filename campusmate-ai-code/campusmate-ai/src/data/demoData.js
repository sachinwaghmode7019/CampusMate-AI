import { SPPU_AIDS_AIML_PAPERS } from './sppuPyqData';

/**
 * Initial demo dataset for CampusMate AI.
 * Used out-of-the-box in Demo Mode and for optional one-click Firestore seeding.
 */

export const INITIAL_SETTINGS = {
  id: 'college_config',
  collegeName: 'CampusMate Institute of Technology',
  requiredAttendancePct: 75,
  academicYear: '2025-2026'
};

export const INITIAL_DEPARTMENTS = [
  { id: 'dept-cse', code: 'CSE', name: 'Computer Science & Engineering', head: 'Dr. Ananya Deshmukh' },
  { id: 'dept-it', code: 'IT', name: 'Information Technology', head: 'Prof. Rajesh Kulkarni' },
  { id: 'dept-aids', code: 'AIDS', name: 'Artificial Intelligence & Data Science', head: 'Dr. Kavita Kulkarni' },
  { id: 'dept-aiml', code: 'AIML', name: 'Artificial Intelligence & Machine Learning', head: 'Prof. Rohan Verma' },
  { id: 'dept-ece', code: 'ECE', name: 'Electronics & Communication', head: 'Dr. Meera Iyer' },
  { id: 'dept-mech', code: 'MECH', name: 'Mechanical Engineering', head: 'Prof. Vikram Joshi' }
];

export const INITIAL_SEMESTERS = [
  { id: 'sem-1', number: 1, label: 'Semester 1', active: true },
  { id: 'sem-2', number: 2, label: 'Semester 2', active: true },
  { id: 'sem-3', number: 3, label: 'Semester 3', active: true },
  { id: 'sem-4', number: 4, label: 'Semester 4', active: true },
  { id: 'sem-5', number: 5, label: 'Semester 5', active: true },
  { id: 'sem-6', number: 6, label: 'Semester 6', active: true },
  { id: 'sem-7', number: 7, label: 'Semester 7', active: true },
  { id: 'sem-8', number: 8, label: 'Semester 8', active: true }
];

export const INITIAL_SUBJECTS = [
  { id: 'sub-dsa', code: 'CS501', name: 'Data Structures & Algorithms', department: 'CSE', semester: 5, credits: 4, facultyId: 'fac-1', facultyName: 'Dr. Ananya Deshmukh' },
  { id: 'sub-dbms', code: 'CS502', name: 'Database Management Systems', department: 'CSE', semester: 5, credits: 4, facultyId: 'fac-2', facultyName: 'Prof. Rohan Verma' },
  { id: 'sub-os', code: 'CS503', name: 'Operating Systems', department: 'CSE', semester: 5, credits: 4, facultyId: 'fac-1', facultyName: 'Dr. Ananya Deshmukh' },
  { id: 'sub-cn', code: 'CS504', name: 'Computer Networks', department: 'CSE', semester: 5, credits: 3, facultyId: 'fac-3', facultyName: 'Prof. Sneha Nair' },
  { id: 'sub-ai', code: 'CS505', name: 'Artificial Intelligence', department: 'CSE', semester: 5, credits: 4, facultyId: 'fac-2', facultyName: 'Prof. Rohan Verma' },
  { id: 'sub-web', code: 'IT501', name: 'Full Stack Web Engineering', department: 'IT', semester: 5, credits: 4, facultyId: 'fac-3', facultyName: 'Prof. Sneha Nair' },
  { id: 'sub-vlsi', code: 'EC501', name: 'VLSI Design', department: 'ECE', semester: 5, credits: 4, facultyId: 'fac-4', facultyName: 'Dr. Meera Iyer' }
];

export const INITIAL_USERS = [
  {
    id: 'stu-1',
    uid: 'stu-1',
    name: 'Aarav Sharma',
    email: 'student@campusmate.edu',
    role: 'student',
    department: 'CSE',
    semester: 5,
    rollNo: 'CSE23041',
    phone: '+91 98765 43210',
    status: 'active'
  },
  {
    id: 'stu-2',
    uid: 'stu-2',
    name: 'Priya Patel',
    email: 'priya.patel@campusmate.edu',
    role: 'student',
    department: 'CSE',
    semester: 5,
    rollNo: 'CSE23018',
    phone: '+91 98234 11223',
    status: 'active'
  },
  {
    id: 'stu-3',
    uid: 'stu-3',
    name: 'Kabir Deshpande',
    email: 'kabir.d@campusmate.edu',
    role: 'student',
    department: 'IT',
    semester: 5,
    rollNo: 'IT23009',
    phone: '+91 97654 88776',
    status: 'active'
  },
  {
    id: 'stu-4',
    uid: 'stu-4',
    name: 'Diya Menon',
    email: 'diya.menon@campusmate.edu',
    role: 'student',
    department: 'ECE',
    semester: 5,
    rollNo: 'ECE23014',
    phone: '+91 99123 44556',
    status: 'active'
  },
  {
    id: 'fac-1',
    uid: 'fac-1',
    name: 'Dr. Ananya Deshmukh',
    email: 'faculty@campusmate.edu',
    role: 'faculty',
    department: 'CSE',
    subject: 'Data Structures & Algorithms, Operating Systems',
    designation: 'Associate Professor & HOD',
    phone: '+91 98220 11001',
    officeHours: 'Mon–Fri, 2:00 PM – 4:00 PM (Room 304)',
    status: 'active'
  },
  {
    id: 'fac-2',
    uid: 'fac-2',
    name: 'Prof. Rohan Verma',
    email: 'rohan.verma@campusmate.edu',
    role: 'faculty',
    department: 'CSE',
    subject: 'Database Management Systems, Artificial Intelligence',
    designation: 'Assistant Professor',
    phone: '+91 98220 11002',
    officeHours: 'Tue–Thu, 11:00 AM – 1:00 PM (Lab 202)',
    status: 'active'
  },
  {
    id: 'fac-3',
    uid: 'fac-3',
    name: 'Prof. Sneha Nair',
    email: 'sneha.nair@campusmate.edu',
    role: 'faculty',
    department: 'IT',
    subject: 'Computer Networks, Full Stack Web Engineering',
    designation: 'Assistant Professor',
    phone: '+91 98220 11003',
    officeHours: 'Mon, Wed, Fri, 3:00 PM – 5:00 PM (Room 210)',
    status: 'active'
  },
  {
    id: 'fac-4',
    uid: 'fac-4',
    name: 'Dr. Meera Iyer',
    email: 'meera.iyer@campusmate.edu',
    role: 'faculty',
    department: 'ECE',
    subject: 'VLSI Design, Digital Signal Processing',
    designation: 'Professor',
    phone: '+91 98220 11004',
    officeHours: 'Mon–Thu, 1:30 PM – 3:00 PM (ECE Block 105)',
    status: 'active'
  },
  {
    id: 'adm-1',
    uid: 'adm-1',
    name: 'Dr. Siddharth Rao',
    email: 'admin@campusmate.edu',
    role: 'admin',
    department: 'Administration',
    designation: 'Dean of Academics',
    phone: '+91 98000 00001',
    status: 'active'
  }
];

export const INITIAL_MATERIALS = [
  {
    id: 'mat-1',
    title: 'Trees, Graphs & Dynamic Programming Complete E-Book',
    type: 'E-Book',
    department: 'CSE',
    semester: 5,
    subject: 'Data Structures & Algorithms',
    author: 'Dr. Ananya Deshmukh',
    uploadedBy: 'fac-1',
    fileSize: '2.4 MB',
    createdAt: '2026-08-18T10:00:00Z',
    description: 'Comprehensive module covering AVL Trees, Red-Black Trees, Dijkstra, Bellman-Ford, Floyd-Warshall, and 1D/2D DP patterns with C++/Python implementations.',
    content: `## Unit 1: Balanced Search Trees\nAVL Trees maintain height balance factor (-1, 0, +1) via LL, RR, LR, RL rotations in O(log n) worst-case insertion and deletion.\n\n## Unit 2: Shortest Path Algorithms\n- Dijkstra's Algorithm: O((V + E) log V) using min-heap for non-negative edge weights.\n- Bellman-Ford: O(V * E) handles negative weights and detects negative cycles.\n\n## Unit 3: Dynamic Programming\nIdentify overlapping subproblems and optimal substructure. Classic problems: 0/1 Knapsack, LCS, Matrix Chain Multiplication, Edit Distance.`
  },
  {
    id: 'mat-2',
    title: 'Normalization, Indexing & Transactions Quick Notes',
    type: 'E-Notes',
    department: 'CSE',
    semester: 5,
    subject: 'Database Management Systems',
    author: 'Prof. Rohan Verma',
    uploadedBy: 'fac-2',
    fileSize: '840 KB',
    createdAt: '2026-09-02T14:20:00Z',
    description: 'Exam-focused revision notes on 1NF through BCNF, B+ Tree indexing, ACID properties, Two-Phase Locking, and Deadlock prevention.',
    content: `## Functional Dependencies & Normal Forms\n- 1NF: Atomic attributes only.\n- 2NF: No partial dependency on candidate key.\n- 3NF: No transitive dependency for non-prime attributes.\n- BCNF: For every X -> Y, X must be a superkey.\n\n## ACID Properties\nAtomicity, Consistency, Isolation, Durability.\nStrict 2PL guarantees conflict serializability and cascadeless schedules.`
  },
  {
    id: 'mat-3',
    title: 'CPU Scheduling, Deadlocks & Virtual Memory Handbook',
    type: 'E-Book',
    department: 'CSE',
    semester: 5,
    subject: 'Operating Systems',
    author: 'Dr. Ananya Deshmukh',
    uploadedBy: 'fac-1',
    fileSize: '1.9 MB',
    createdAt: '2026-09-12T09:15:00Z',
    description: 'Detailed guide with solved numericals on FCFS, SJF, Round Robin, Banker Algorithm, Paging, TLB hit ratios, and Page Replacement policies.',
    content: `## CPU Scheduling Numericals\nTurnaround Time (TAT) = Completion Time - Arrival Time.\nWaiting Time (WT) = TAT - Burst Time.\n\n## Deadlock Avoidance (Banker's Algorithm)\nNeed[i] = Max[i] - Allocation[i]. Execute safety sequence check before granting resource requests.\n\n## Virtual Memory\nEffective Access Time (EAT) = h(TLB + Mem) + (1 - h)(TLB + 2*Mem).`
  },
  {
    id: 'mat-4',
    title: 'TCP/IP Protocol Suite & Congestion Control Notes',
    type: 'E-Notes',
    department: 'CSE',
    semester: 5,
    subject: 'Computer Networks',
    author: 'Prof. Sneha Nair',
    uploadedBy: 'fac-3',
    fileSize: '650 KB',
    createdAt: '2026-09-25T11:30:00Z',
    description: 'Concise lecture notes on Subnetting, CIDR, TCP 3-way handshake, AIMD congestion control, DNS, and HTTP/2.',
    content: `## TCP Congestion Control\nSlow Start doubles cwnd per RTT until ssthresh, then Congestion Avoidance increases linearly (+1 MSS per RTT).\n\n## Subnetting Formula\nNumber of subnets = 2^s, Usable hosts per subnet = 2^h - 2.`
  },
  {
    id: 'mat-5',
    title: 'Heuristic Search, A* & First-Order Logic Workbook',
    type: 'E-Book',
    department: 'CSE',
    semester: 5,
    subject: 'Artificial Intelligence',
    author: 'Prof. Rohan Verma',
    uploadedBy: 'fac-2',
    fileSize: '1.5 MB',
    createdAt: '2026-10-03T16:10:00Z',
    description: 'Complete AI foundations covering BFS, DFS, A* admissibility, Alpha-Beta Pruning, Propositional & Predicate Logic, and Bayesian Networks.',
    content: `## Informed Search\nA* evaluates f(n) = g(n) + h(n). A* is optimal if h(n) is admissible (never overestimates true cost) for tree search, and consistent for graph search.\n\n## Game Playing\nMinimax with Alpha-Beta pruning reduces effective branching factor from b to sqrt(b) under optimal move ordering.`
  },
  {
    id: 'mat-6',
    title: 'React Architecture, REST APIs & Auth Patterns',
    type: 'E-Notes',
    department: 'IT',
    semester: 5,
    subject: 'Full Stack Web Engineering',
    author: 'Prof. Sneha Nair',
    uploadedBy: 'fac-3',
    fileSize: '920 KB',
    createdAt: '2026-10-10T12:00:00Z',
    description: 'Modern React hooks, state management, JWT vs Session auth, CORS security, and Tailwind responsive layouts.',
    content: `## Component Design\nKeep state local where possible, lift shared state cleanly, memoize expensive derivations, and enforce role-based route guards.`
  }
];

export const INITIAL_PAPERS = [
  {
    id: 'pyq-1',
    title: 'CS501 Data Structures & Algorithms — End Semester Exam',
    department: 'CSE',
    semester: 5,
    subject: 'Data Structures & Algorithms',
    year: 2025,
    examType: 'End-Semester',
    maxMarks: 100,
    duration: '3 Hours',
    uploadedBy: 'fac-1',
    content: `CAMPUSMATE INSTITUTE OF TECHNOLOGY — END SEMESTER EXAMINATION (NOV 2025)\nSubject: CS501 Data Structures & Algorithms | Max Marks: 100 | Time: 3 Hours\n\nQ1. (a) Prove that the height of an AVL tree with N nodes is O(log N). (10 Marks)\n    (b) Construct an AVL tree by inserting: 40, 20, 10, 25, 30, 22, 50. Show every rotation. (10 Marks)\n\nQ2. (a) Trace Dijkstra's algorithm on a 6-vertex weighted directed graph. (10 Marks)\n    (b) Compare Prim's and Kruskal's MST algorithms with time complexity. (10 Marks)\n\nQ3. Solve the 0/1 Knapsack problem using Dynamic Programming: W = [2, 3, 4, 5], V = [3, 4, 5, 6], Capacity = 5. (20 Marks)\n\nQ4. Explain Topological Sorting using Kahn's BFS algorithm and write pseudocode. (20 Marks)\n\nQ5. Write short notes on: (a) B+ Tree vs B-Tree (b) Rabin-Karp String Matching. (20 Marks)`
  },
  {
    id: 'pyq-2',
    title: 'CS502 Database Management Systems — End Semester Exam',
    department: 'CSE',
    semester: 5,
    subject: 'Database Management Systems',
    year: 2025,
    examType: 'End-Semester',
    maxMarks: 100,
    duration: '3 Hours',
    uploadedBy: 'fac-2',
    content: `CAMPUSMATE INSTITUTE OF TECHNOLOGY — END SEMESTER EXAMINATION (NOV 2025)\nSubject: CS502 Database Management Systems | Max Marks: 100 | Time: 3 Hours\n\nQ1. Draw an ER Diagram for a Smart Hospital Management System and convert it to relational tables. (20 Marks)\nQ2. Given R(A,B,C,D,E) and F = {A->BC, CD->E, B->D, E->A}, find all candidate keys and check BCNF. (20 Marks)\nQ3. Explain Conflict Serializability with Precedence Graph method using an example schedule. (20 Marks)\nQ4. Write SQL queries using Window Functions (RANK, DENSE_RANK, PARTITION BY) for employee salary analysis. (20 Marks)\nQ5. Compare ARIES recovery phases: Analysis, Redo, Undo. (20 Marks)`
  },
  {
    id: 'pyq-3',
    title: 'CS503 Operating Systems — End Semester Exam',
    department: 'CSE',
    semester: 5,
    subject: 'Operating Systems',
    year: 2024,
    examType: 'End-Semester',
    maxMarks: 100,
    duration: '3 Hours',
    uploadedBy: 'fac-1',
    content: `CAMPUSMATE INSTITUTE OF TECHNOLOGY — END SEMESTER EXAMINATION (NOV 2024)\nSubject: CS503 Operating Systems | Max Marks: 100 | Time: 3 Hours\n\nQ1. Calculate Average Waiting Time and Turnaround Time for SRTF and Round Robin (q=3ms). (20 Marks)\nQ2. Solve the Producer-Consumer synchronization problem using Counting & Binary Semaphores. (20 Marks)\nQ3. Given Allocation, Max, and Available matrices, run Banker's Safety Algorithm. (20 Marks)\nQ4. Compare FIFO, LRU, and Optimal page replacement for reference string: 7,0,1,2,0,3,0,4,2,3,0,3,2 with 3 frames. (20 Marks)\nQ5. Explain Linux Inode structure and SSTF vs SCAN disk scheduling. (20 Marks)`
  },
  {
    id: 'pyq-4',
    title: 'CS504 Computer Networks — Mid Semester Exam',
    department: 'CSE',
    semester: 5,
    subject: 'Computer Networks',
    year: 2025,
    examType: 'Mid-Semester',
    maxMarks: 50,
    duration: '1.5 Hours',
    uploadedBy: 'fac-3',
    content: `CAMPUSMATE INSTITUTE OF TECHNOLOGY — MID SEMESTER EXAMINATION (SEP 2025)\nSubject: CS504 Computer Networks | Max Marks: 50 | Time: 1.5 Hours\n\nQ1. Divide network 192.168.10.0/24 into 4 equal subnets. List network ID, broadcast ID, and usable host range. (15 Marks)\nQ2. Explain Sliding Window Protocol: Go-Back-N vs Selective Repeat. (15 Marks)\nQ3. Derive the TCP Throughput formula and explain Fast Retransmit & Fast Recovery. (20 Marks)`
  },
  {
    id: 'pyq-5',
    title: 'CS505 Artificial Intelligence — End Semester Exam',
    department: 'CSE',
    semester: 5,
    subject: 'Artificial Intelligence',
    year: 2024,
    examType: 'End-Semester',
    maxMarks: 100,
    duration: '3 Hours',
    uploadedBy: 'fac-2',
    content: `CAMPUSMATE INSTITUTE OF TECHNOLOGY — END SEMESTER EXAMINATION (NOV 2024)\nSubject: CS505 Artificial Intelligence | Max Marks: 100 | Time: 3 Hours\n\nQ1. Trace A* search on the 8-puzzle problem using Manhattan distance heuristic. (20 Marks)\nQ2. Apply Alpha-Beta pruning to a 4-ply game tree and mark pruned branches. (20 Marks)\nQ3. Convert statements into CNF and prove conclusion using Resolution Refutation. (20 Marks)\nQ4. Construct a Bayesian Belief Network and compute conditional probability inference. (20 Marks)\nQ5. Explain Constraint Satisfaction Problems with Arc Consistency (AC-3). (20 Marks)`
  },
  ...SPPU_AIDS_AIML_PAPERS
];

export const INITIAL_ATTENDANCE = [
  // Aarav Sharma (stu-1) - 11 Present, 4 Absent = 73.3% (triggers < 75% warning banner cleanly)
  { id: 'att-1', studentId: 'stu-1', studentName: 'Aarav Sharma', rollNo: 'CSE23041', department: 'CSE', semester: 5, subjectId: 'sub-dsa', subjectName: 'Data Structures & Algorithms', date: '2026-11-24', status: 'Present', remark: 'Solved graph traversal problem in class', markedBy: 'fac-1' },
  { id: 'att-2', studentId: 'stu-1', studentName: 'Aarav Sharma', rollNo: 'CSE23041', department: 'CSE', semester: 5, subjectId: 'sub-dsa', subjectName: 'Data Structures & Algorithms', date: '2026-11-26', status: 'Present', remark: 'Good lab performance on DP memoization', markedBy: 'fac-1' },
  { id: 'att-3', studentId: 'stu-1', studentName: 'Aarav Sharma', rollNo: 'CSE23041', department: 'CSE', semester: 5, subjectId: 'sub-dsa', subjectName: 'Data Structures & Algorithms', date: '2026-11-28', status: 'Present', remark: 'Consistent participation', markedBy: 'fac-1' },
  { id: 'att-4', studentId: 'stu-1', studentName: 'Aarav Sharma', rollNo: 'CSE23041', department: 'CSE', semester: 5, subjectId: 'sub-dbms', subjectName: 'Database Management Systems', date: '2026-11-25', status: 'Present', remark: 'Submitted SQL normalization assignment on time', markedBy: 'fac-2' },
  { id: 'att-5', studentId: 'stu-1', studentName: 'Aarav Sharma', rollNo: 'CSE23041', department: 'CSE', semester: 5, subjectId: 'sub-dbms', subjectName: 'Database Management Systems', date: '2026-11-27', status: 'Absent', remark: 'Missed morning tutorial — review B+ Trees', markedBy: 'fac-2' },
  { id: 'att-6', studentId: 'stu-1', studentName: 'Aarav Sharma', rollNo: 'CSE23041', department: 'CSE', semester: 5, subjectId: 'sub-dbms', subjectName: 'Database Management Systems', date: '2026-11-29', status: 'Present', remark: 'Active in transaction isolation demo', markedBy: 'fac-2' },
  { id: 'att-7', studentId: 'stu-1', studentName: 'Aarav Sharma', rollNo: 'CSE23041', department: 'CSE', semester: 5, subjectId: 'sub-os', subjectName: 'Operating Systems', date: '2026-11-24', status: 'Absent', remark: 'Absent during Banker algorithm lecture', markedBy: 'fac-1' },
  { id: 'att-8', studentId: 'stu-1', studentName: 'Aarav Sharma', rollNo: 'CSE23041', department: 'CSE', semester: 5, subjectId: 'sub-os', subjectName: 'Operating Systems', date: '2026-11-27', status: 'Present', remark: 'Completed semaphore lab task', markedBy: 'fac-1' },
  { id: 'att-9', studentId: 'stu-1', studentName: 'Aarav Sharma', rollNo: 'CSE23041', department: 'CSE', semester: 5, subjectId: 'sub-os', subjectName: 'Operating Systems', date: '2026-12-01', status: 'Absent', remark: 'Attendance dropping in OS, please attend next lab', markedBy: 'fac-1' },
  { id: 'att-10', studentId: 'stu-1', studentName: 'Aarav Sharma', rollNo: 'CSE23041', department: 'CSE', semester: 5, subjectId: 'sub-cn', subjectName: 'Computer Networks', date: '2026-11-25', status: 'Present', remark: 'Good subnetting accuracy', markedBy: 'fac-3' },
  { id: 'att-11', studentId: 'stu-1', studentName: 'Aarav Sharma', rollNo: 'CSE23041', department: 'CSE', semester: 5, subjectId: 'sub-cn', subjectName: 'Computer Networks', date: '2026-11-28', status: 'Absent', remark: 'Missed Wireshark packet capture lab', markedBy: 'fac-3' },
  { id: 'att-12', studentId: 'stu-1', studentName: 'Aarav Sharma', rollNo: 'CSE23041', department: 'CSE', semester: 5, subjectId: 'sub-cn', subjectName: 'Computer Networks', date: '2026-12-02', status: 'Present', remark: 'Caught up on TCP congestion control', markedBy: 'fac-3' },
  { id: 'att-13', studentId: 'stu-1', studentName: 'Aarav Sharma', rollNo: 'CSE23041', department: 'CSE', semester: 5, subjectId: 'sub-ai', subjectName: 'Artificial Intelligence', date: '2026-11-26', status: 'Present', remark: 'Implemented A* heuristic cleanly', markedBy: 'fac-2' },
  { id: 'att-14', studentId: 'stu-1', studentName: 'Aarav Sharma', rollNo: 'CSE23041', department: 'CSE', semester: 5, subjectId: 'sub-ai', subjectName: 'Artificial Intelligence', date: '2026-11-30', status: 'Present', remark: 'Strong quiz score (9/10)', markedBy: 'fac-2' },
  { id: 'att-15', studentId: 'stu-1', studentName: 'Aarav Sharma', rollNo: 'CSE23041', department: 'CSE', semester: 5, subjectId: 'sub-ai', subjectName: 'Artificial Intelligence', date: '2026-12-03', status: 'Present', remark: 'Excellent presentation on Alpha-Beta pruning', markedBy: 'fac-2' },

  // Priya Patel (stu-2)
  { id: 'att-16', studentId: 'stu-2', studentName: 'Priya Patel', rollNo: 'CSE23018', department: 'CSE', semester: 5, subjectId: 'sub-dsa', subjectName: 'Data Structures & Algorithms', date: '2026-11-24', status: 'Present', remark: 'Top score in lab evaluation', markedBy: 'fac-1' },
  { id: 'att-17', studentId: 'stu-2', studentName: 'Priya Patel', rollNo: 'CSE23018', department: 'CSE', semester: 5, subjectId: 'sub-dsa', subjectName: 'Data Structures & Algorithms', date: '2026-11-26', status: 'Present', remark: 'Regular & attentive', markedBy: 'fac-1' },
  { id: 'att-18', studentId: 'stu-2', studentName: 'Priya Patel', rollNo: 'CSE23018', department: 'CSE', semester: 5, subjectId: 'sub-dbms', subjectName: 'Database Management Systems', date: '2026-11-25', status: 'Present', remark: 'Great ER modeling work', markedBy: 'fac-2' },
  { id: 'att-19', studentId: 'stu-2', studentName: 'Priya Patel', rollNo: 'CSE23018', department: 'CSE', semester: 5, subjectId: 'sub-os', subjectName: 'Operating Systems', date: '2026-11-24', status: 'Present', remark: 'Present', markedBy: 'fac-1' }
];

export const INITIAL_PLACEMENTS = [
  { id: 'plc-1', company: 'Google India', year: 2025, role: 'Software Engineer (SWE)', packageLpa: 32.5, studentsPlaced: 4, department: 'CSE', criteria: 'CGPA >= 8.0, Strong DSA & System Design', location: 'Bengaluru / Hyderabad' },
  { id: 'plc-2', company: 'Microsoft', year: 2025, role: 'SDE-1', packageLpa: 28.0, studentsPlaced: 6, department: 'CSE', criteria: 'CGPA >= 7.5, Problem Solving & CS Core', location: 'Hyderabad' },
  { id: 'plc-3', company: 'Amazon', year: 2025, role: 'Software Development Engineer', packageLpa: 24.5, studentsPlaced: 9, department: 'IT', criteria: 'CGPA >= 7.0, Leadership Principles & DSA', location: 'Bengaluru' },
  { id: 'plc-4', company: 'Atlassian', year: 2024, role: 'Graduate Software Engineer', packageLpa: 36.0, studentsPlaced: 2, department: 'CSE', criteria: 'CGPA >= 8.0, Low-Level Design & Coding', location: 'Bengaluru' },
  { id: 'plc-5', company: 'TCS Digital', year: 2025, role: 'Systems Engineer (Digital)', packageLpa: 7.5, studentsPlaced: 42, department: 'All', criteria: 'CGPA >= 6.5, No active backlogs', location: 'Pune / Mumbai' },
  { id: 'plc-6', company: 'Infosys SP', year: 2024, role: 'Specialist Programmer', packageLpa: 9.5, studentsPlaced: 25, department: 'CSE', criteria: 'CGPA >= 6.8, Competitive Programming', location: 'Pune / Mysuru' },
  { id: 'plc-7', company: 'Qualcomm', year: 2025, role: 'Associate Hardware/VLSI Engineer', packageLpa: 18.0, studentsPlaced: 7, department: 'ECE', criteria: 'CGPA >= 7.5, Verilog & Digital Design', location: 'Hyderabad' },
  { id: 'plc-8', company: 'Nvidia', year: 2024, role: 'System Software Engineer', packageLpa: 29.0, studentsPlaced: 3, department: 'CSE', criteria: 'CGPA >= 8.0, OS, C/C++, Computer Architecture', location: 'Pune' },
  { id: 'plc-9', company: 'Deloitte USI', year: 2023, role: 'Analyst — Tech Consulting', packageLpa: 8.2, studentsPlaced: 30, department: 'IT', criteria: 'CGPA >= 6.5, Communication & SQL', location: 'Mumbai / Hyderabad' }
];

export const INITIAL_INTERVIEW_PREP = [
  {
    id: 'prep-1',
    title: 'Blind 75 & Striver Pattern Sheet — DSA Roadmap',
    category: 'Data Structures & Algorithms',
    difficulty: 'Intermediate to Hard',
    summary: 'Master Sliding Window, Two Pointers, Monotonic Stack, Binary Search on Answer, Trees, Graphs, and 2D DP in 8 weeks.',
    keyTopics: ['Arrays & Hashing', 'Graphs (BFS/DFS/Dijkstra)', 'Dynamic Programming', 'Tries & Heaps']
  },
  {
    id: 'prep-2',
    title: 'CS Core Rapid Revision (OS, DBMS, CN, OOPs)',
    category: 'Core CS Subjects',
    difficulty: 'All Levels',
    summary: 'Most frequently asked technical interview questions on ACID, Indexing, Deadlocks, Virtual Memory, TCP vs UDP, and SOLID principles.',
    keyTopics: ['SQL Joins & Indexing', 'Threads vs Processes', 'HTTP/HTTPS & DNS', 'Design Patterns']
  },
  {
    id: 'prep-3',
    title: 'STAR Method Behavioral & HR Interview Playbook',
    category: 'HR & Behavioral',
    difficulty: 'Essential',
    summary: 'Structured templates for "Tell me about yourself", conflict resolution, hackathon leadership stories, and salary negotiation.',
    keyTopics: ['Situation-Task-Action-Result', 'Project Deep-Dive', 'Why This Company?', 'Smart Questions to Ask']
  },
  {
    id: 'prep-4',
    title: 'Quantitative Aptitude & Online Assessment Guide',
    category: 'Aptitude & OA',
    difficulty: 'Beginner to Intermediate',
    summary: 'Timed practice formulas for Permutations, Probability, Time & Work, Ratios, and Logical Puzzles for Day-1 campus tests.',
    keyTopics: ['Probability & PnC', 'Speed-Time-Distance', 'Data Interpretation', 'Puzzles']
  }
];

export const INITIAL_MESSAGES = [
  {
    id: 'msg-1',
    studentId: 'stu-1',
    studentName: 'Aarav Sharma',
    studentRollNo: 'CSE23041',
    facultyId: 'fac-1',
    facultyName: 'Dr. Ananya Deshmukh',
    subject: 'Data Structures & Algorithms',
    topic: 'Doubt in Dijkstra vs Bellman-Ford negative edge handling',
    message: 'Ma\'am, why does Dijkstra fail when there is a negative edge even if there is no negative weight cycle?',
    reply: 'Great question, Aarav! Dijkstra greedily locks in the shortest distance when popping a vertex from the min-heap, assuming future paths can only add non-negative weights. With a negative edge later in the graph, an already-finalized node might actually have a shorter path via that negative edge. Bellman-Ford relaxes all edges V-1 times so it handles this safely.',
    status: 'Replied',
    createdAt: '2026-11-28T10:15:00Z',
    repliedAt: '2026-11-28T14:40:00Z'
  },
  {
    id: 'msg-2',
    studentId: 'stu-1',
    studentName: 'Aarav Sharma',
    studentRollNo: 'CSE23041',
    facultyId: 'fac-2',
    facultyName: 'Prof. Rohan Verma',
    subject: 'Database Management Systems',
    topic: 'Request for BCNF decomposition example before lab test',
    message: 'Sir, could you verify if lossless join and dependency preservation can always be achieved together in BCNF?',
    reply: '',
    status: 'Pending',
    createdAt: '2026-12-04T09:20:00Z',
    repliedAt: ''
  }
];

export const INITIAL_COMPLAINTS = [
  {
    id: 'cmp-1',
    studentId: 'stu-1',
    studentName: 'Aarav Sharma',
    department: 'CSE',
    facultyName: 'Prof. Sneha Nair',
    category: 'Scheduling & Lab Access',
    subject: 'Lab computers lacking updated Node.js/Docker tools for CN assignment',
    description: 'During Tuesday afternoon lab session in Room 210, 12 workstations could not run the packet analysis tool due to outdated permissions.',
    attachmentName: 'lab-station-screenshot.png',
    status: 'Under Review',
    adminNote: 'Forwarded to Systems Admin team to update Lab 210 image by Friday.',
    createdAt: '2026-11-29T16:00:00Z',
    updatedAt: '2026-12-01T11:20:00Z'
  },
  {
    id: 'cmp-2',
    studentId: 'stu-2',
    studentName: 'Priya Patel',
    department: 'CSE',
    facultyName: 'General Faculty Feedback',
    category: 'Assessment Transparency',
    subject: 'Mid-semester internal evaluation rubric clarity',
    description: 'Requesting standardized rubric breakdown to be shared along with mid-semester answer sheets.',
    attachmentName: '',
    status: 'Resolved',
    adminNote: 'Dean Academics issued circular requiring rubric distribution for all internal assessments.',
    createdAt: '2026-11-15T10:30:00Z',
    updatedAt: '2026-11-20T15:45:00Z'
  }
];

export const INITIAL_RESULTS = [
  {
    id: 'res-stu1-sem5',
    studentId: 'stu-1',
    studentName: 'Aarav Sharma',
    rollNo: 'CSE23041',
    department: 'CSE',
    semester: 5,
    examSession: 'Nov 2025 (Current)',
    sgpa: 8.63,
    subjects: [
      { code: 'CS501', name: 'Data Structures & Algorithms', internal: 26, external: 61, maxMarks: 100, credits: 4 },
      { code: 'CS502', name: 'Database Management Systems', internal: 24, external: 55, maxMarks: 100, credits: 4 },
      { code: 'CS503', name: 'Operating Systems', internal: 22, external: 51, maxMarks: 100, credits: 4 },
      { code: 'CS504', name: 'Computer Networks', internal: 25, external: 58, maxMarks: 100, credits: 3 },
      { code: 'CS505', name: 'Artificial Intelligence', internal: 28, external: 64, maxMarks: 100, credits: 4 }
    ]
  },
  {
    id: 'res-stu1-sem4',
    studentId: 'stu-1',
    studentName: 'Aarav Sharma',
    rollNo: 'CSE23041',
    department: 'CSE',
    semester: 4,
    examSession: 'May 2025',
    sgpa: 8.44,
    subjects: [
      { code: 'CS401', name: 'Design & Analysis of Algorithms', internal: 25, external: 58, maxMarks: 100, credits: 4 },
      { code: 'CS402', name: 'Computer Organization & Architecture', internal: 23, external: 53, maxMarks: 100, credits: 4 },
      { code: 'CS403', name: 'Software Engineering', internal: 27, external: 60, maxMarks: 100, credits: 4 },
      { code: 'MA401', name: 'Probability & Statistics', internal: 24, external: 54, maxMarks: 100, credits: 4 }
    ]
  },
  {
    id: 'res-stu1-sem3',
    studentId: 'stu-1',
    studentName: 'Aarav Sharma',
    rollNo: 'CSE23041',
    department: 'CSE',
    semester: 3,
    examSession: 'Nov 2024',
    sgpa: 8.19,
    subjects: [
      { code: 'CS301', name: 'Discrete Mathematics', internal: 24, external: 52, maxMarks: 100, credits: 4 },
      { code: 'CS302', name: 'Object Oriented Programming', internal: 27, external: 61, maxMarks: 100, credits: 4 },
      { code: 'CS303', name: 'Digital Logic Design', internal: 22, external: 49, maxMarks: 100, credits: 4 },
      { code: 'HS301', name: 'Engineering Economics', internal: 26, external: 56, maxMarks: 100, credits: 4 }
    ]
  },
  {
    id: 'res-stu2-sem5',
    studentId: 'stu-2',
    studentName: 'Priya Patel',
    rollNo: 'CSE23018',
    department: 'CSE',
    semester: 5,
    examSession: 'Nov 2025 (Current)',
    sgpa: 9.21,
    subjects: [
      { code: 'CS501', name: 'Data Structures & Algorithms', internal: 29, external: 66, maxMarks: 100, credits: 4 },
      { code: 'CS502', name: 'Database Management Systems', internal: 28, external: 62, maxMarks: 100, credits: 4 },
      { code: 'CS503', name: 'Operating Systems', internal: 27, external: 59, maxMarks: 100, credits: 4 },
      { code: 'CS504', name: 'Computer Networks', internal: 26, external: 60, maxMarks: 100, credits: 3 },
      { code: 'CS505', name: 'Artificial Intelligence', internal: 29, external: 65, maxMarks: 100, credits: 4 }
    ]
  }
];
