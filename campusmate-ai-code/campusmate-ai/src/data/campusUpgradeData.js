import { daysOffsetDateKey, daysOffsetIso } from '../utils/assessmentUtils';

export const INITIAL_TIMETABLE = [
  { id: 'tt-1', department: 'CSE', semester: 5, dayOfWeek: 'Monday', startTime: '09:00', endTime: '10:00', subjectCode: 'CS501', subjectName: 'Data Structures & Algorithms', facultyId: 'fac-1', facultyName: 'Dr. Ananya Deshmukh', room: 'LH-301', type: 'Lecture' },
  { id: 'tt-2', department: 'CSE', semester: 5, dayOfWeek: 'Monday', startTime: '10:15', endTime: '11:15', subjectCode: 'CS502', subjectName: 'Database Management Systems', facultyId: 'fac-2', facultyName: 'Prof. Rohan Verma', room: 'LH-301', type: 'Lecture' },
  { id: 'tt-3', department: 'CSE', semester: 5, dayOfWeek: 'Monday', startTime: '11:30', endTime: '13:30', subjectCode: 'CS505L', subjectName: 'AI & ML Computing Lab', facultyId: 'fac-2', facultyName: 'Prof. Rohan Verma', room: 'Lab-202', type: 'Lab' },
  { id: 'tt-4', department: 'CSE', semester: 5, dayOfWeek: 'Tuesday', startTime: '09:00', endTime: '10:00', subjectCode: 'CS503', subjectName: 'Operating Systems', facultyId: 'fac-1', facultyName: 'Dr. Ananya Deshmukh', room: 'LH-302', type: 'Lecture' },
  { id: 'tt-5', department: 'CSE', semester: 5, dayOfWeek: 'Tuesday', startTime: '10:15', endTime: '11:15', subjectCode: 'CS504', subjectName: 'Computer Networks', facultyId: 'fac-3', facultyName: 'Prof. Sneha Nair', room: 'LH-302', type: 'Lecture' },
  { id: 'tt-6', department: 'CSE', semester: 5, dayOfWeek: 'Tuesday', startTime: '14:00', endTime: '15:00', subjectCode: 'CS505', subjectName: 'Artificial Intelligence', facultyId: 'fac-2', facultyName: 'Prof. Rohan Verma', room: 'LH-301', type: 'Tutorial' },
  { id: 'tt-7', department: 'CSE', semester: 5, dayOfWeek: 'Wednesday', startTime: '09:00', endTime: '10:00', subjectCode: 'CS501', subjectName: 'Data Structures & Algorithms', facultyId: 'fac-1', facultyName: 'Dr. Ananya Deshmukh', room: 'LH-301', type: 'Lecture' },
  { id: 'tt-8', department: 'CSE', semester: 5, dayOfWeek: 'Wednesday', startTime: '11:00', endTime: '13:00', subjectCode: 'CS503L', subjectName: 'Operating Systems Lab', facultyId: 'fac-1', facultyName: 'Dr. Ananya Deshmukh', room: 'Lab-104', type: 'Lab' },
  { id: 'tt-9', department: 'CSE', semester: 5, dayOfWeek: 'Thursday', startTime: '09:30', endTime: '10:30', subjectCode: 'CS502', subjectName: 'Database Management Systems', facultyId: 'fac-2', facultyName: 'Prof. Rohan Verma', room: 'LH-304', type: 'Lecture' },
  { id: 'tt-10', department: 'CSE', semester: 5, dayOfWeek: 'Thursday', startTime: '10:45', endTime: '11:45', subjectCode: 'CS504', subjectName: 'Computer Networks', facultyId: 'fac-3', facultyName: 'Prof. Sneha Nair', room: 'LH-304', type: 'Lecture' },
  { id: 'tt-11', department: 'CSE', semester: 5, dayOfWeek: 'Friday', startTime: '09:00', endTime: '10:00', subjectCode: 'CS505', subjectName: 'Artificial Intelligence', facultyId: 'fac-2', facultyName: 'Prof. Rohan Verma', room: 'LH-301', type: 'Lecture' },
  { id: 'tt-12', department: 'CSE', semester: 5, dayOfWeek: 'Friday', startTime: '10:15', endTime: '12:15', subjectCode: 'CS501L', subjectName: 'Algorithms & Problem Solving Lab', facultyId: 'fac-1', facultyName: 'Dr. Ananya Deshmukh', room: 'Lab-201', type: 'Lab' },
  { id: 'tt-13', department: 'CSE', semester: 5, dayOfWeek: 'Saturday', startTime: '09:30', endTime: '11:00', subjectCode: 'TP501', subjectName: 'Technical Aptitude & Coding Seminar', facultyId: 'fac-3', facultyName: 'Prof. Sneha Nair', room: 'Auditorium-B', type: 'Tutorial' },
  { id: 'tt-14', department: 'AIDS', semester: 5, dayOfWeek: 'Tuesday', startTime: '09:00', endTime: '10:00', subjectCode: '317521', subjectName: 'Data Science & Warehousing', facultyId: 'fac-2', facultyName: 'Prof. Rohan Verma', room: 'AI-Block 201', type: 'Lecture' },
  { id: 'tt-15', department: 'AIML', semester: 5, dayOfWeek: 'Tuesday', startTime: '10:15', endTime: '11:15', subjectCode: '318531', subjectName: 'AI & Heuristic Search', facultyId: 'fac-2', facultyName: 'Prof. Rohan Verma', room: 'AI-Block 203', type: 'Lecture' }
];

export const INITIAL_ASSIGNMENTS = [
  {
    id: 'asgn-1',
    title: 'Lab 4: AVL Tree Rotations & Dijkstra Priority Queue',
    subject: 'Data Structures & Algorithms',
    department: 'CSE',
    semester: 5,
    facultyId: 'fac-1',
    facultyName: 'Dr. Ananya Deshmukh',
    dueDate: daysOffsetDateKey(3),
    maxMarks: 25,
    instructions: 'Implement AVL insertion with LL/RR/LR/RL rotations and Dijkstra shortest path in C++/Python. Attach complexity notes.',
    status: 'Open',
    createdAt: daysOffsetIso(-2, 10, 0)
  },
  {
    id: 'asgn-2',
    title: 'BCNF Normalization & Precedence Graph Serialization',
    subject: 'Database Management Systems',
    department: 'CSE',
    semester: 5,
    facultyId: 'fac-2',
    facultyName: 'Prof. Rohan Verma',
    dueDate: daysOffsetDateKey(5),
    maxMarks: 20,
    instructions: 'Decompose the given 6-attribute relation into lossless BCNF tables and verify conflict serializability for Schedules S1 and S2.',
    status: 'Open',
    createdAt: daysOffsetIso(-1, 14, 30)
  },
  {
    id: 'asgn-3',
    title: 'Banker Deadlock Safety & Page Replacement Simulation',
    subject: 'Operating Systems',
    department: 'CSE',
    semester: 5,
    facultyId: 'fac-1',
    facultyName: 'Dr. Ananya Deshmukh',
    dueDate: daysOffsetDateKey(-2),
    maxMarks: 20,
    instructions: 'Simulate FIFO, LRU, and Optimal page replacement for a 15-page reference string and compare page fault counts.',
    status: 'Open',
    createdAt: daysOffsetIso(-9, 11, 0)
  }
];

export const INITIAL_ASSIGNMENT_SUBMISSIONS = [
  {
    id: 'subm-1',
    assignmentId: 'asgn-3',
    assignmentTitle: 'Banker Deadlock Safety & Page Replacement Simulation',
    subject: 'Operating Systems',
    studentId: 'stu-1',
    studentName: 'Aarav Sharma',
    rollNo: 'CSE23041',
    submissionText: 'Implemented Banker safety sequence verifier and LRU/Optimal simulator in C. Optimal yielded 6 faults vs 9 in FIFO.',
    attachmentName: 'os_lab3_cse23041.pdf',
    marksObtained: 18,
    feedback: 'Clean trace and accurate TLB effective access time derivation.',
    status: 'Evaluated',
    submittedAt: daysOffsetIso(-3, 19, 15)
  },
  {
    id: 'subm-2',
    assignmentId: 'asgn-1',
    assignmentTitle: 'Lab 4: AVL Tree Rotations & Dijkstra Priority Queue',
    subject: 'Data Structures & Algorithms',
    studentId: 'stu-2',
    studentName: 'Priya Patel',
    rollNo: 'CSE23018',
    submissionText: 'Submitted complete AVL rotation visualizer and min-heap Dijkstra benchmark across 10k edges.',
    attachmentName: 'dsa_lab4_priya.zip',
    marksObtained: null,
    feedback: '',
    status: 'Submitted',
    submittedAt: daysOffsetIso(0, 8, 30)
  }
];

export const INITIAL_ANNOUNCEMENTS = [
  {
    id: 'ann-1',
    title: 'End-Semester Examination Timetable & Hall Ticket Schedule',
    category: 'Examination',
    targetRole: 'all',
    department: 'All',
    priority: 'Urgent',
    content: 'End-semester theory examinations commence next month. Students must maintain minimum 75% attendance and clear all internal assessment submissions.',
    postedBy: 'adm-1',
    postedByName: 'Dr. Siddharth Rao (Dean Academics)',
    createdAt: daysOffsetIso(0, 8, 0)
  },
  {
    id: 'ann-2',
    title: 'SPPU AIDS & AIML 10-Year PYQ Archive Published',
    category: 'Academic',
    targetRole: 'student',
    department: 'All',
    priority: 'Important',
    content: 'Savitribai Phule Pune University (2016–2025) question papers for AI&DS and AI&ML branches are now available under Question Papers.',
    postedBy: 'adm-1',
    postedByName: 'Examination Cell',
    createdAt: daysOffsetIso(-1, 11, 30)
  },
  {
    id: 'ann-3',
    title: 'Google & Microsoft Summer Internship Pre-Placement Talk',
    category: 'Placement',
    targetRole: 'student',
    department: 'All',
    priority: 'Important',
    content: 'Training & Placement Cell is hosting a mandatory technical screening briefing for Sem 5 & Sem 7 students on Friday at 3:00 PM in Auditorium A.',
    postedBy: 'adm-1',
    postedByName: 'Training & Placement Cell',
    createdAt: daysOffsetIso(-2, 15, 0)
  }
];

export const INITIAL_APPOINTMENTS = [
  {
    id: 'aptm-1',
    studentId: 'stu-1',
    studentName: 'Aarav Sharma',
    studentRollNo: 'CSE23041',
    facultyId: 'fac-1',
    facultyName: 'Dr. Ananya Deshmukh',
    date: daysOffsetDateKey(1),
    timeSlot: '02:30 PM – 03:00 PM',
    purpose: 'Review dynamic programming optimization strategies & semester mini-project architecture.',
    status: 'Approved',
    meetingNote: 'Confirmed for Room 304. Bring your complexity analysis notes.',
    createdAt: daysOffsetIso(-1, 12, 0)
  },
  {
    id: 'aptm-2',
    studentId: 'stu-1',
    studentName: 'Aarav Sharma',
    studentRollNo: 'CSE23041',
    facultyId: 'fac-2',
    facultyName: 'Prof. Rohan Verma',
    date: daysOffsetDateKey(2),
    timeSlot: '11:30 AM – 12:00 PM',
    purpose: 'Discuss BCNF decomposition edge cases and ML feature selection lab.',
    status: 'Pending',
    meetingNote: '',
    createdAt: daysOffsetIso(0, 7, 45)
  }
];

export const INITIAL_TEACHER_FEEDBACK = [
  {
    id: 'tfb-1',
    facultyId: 'fac-1',
    facultyName: 'Dr. Ananya Deshmukh',
    subject: 'Data Structures & Algorithms',
    rating: 5,
    clarityRating: 5,
    responsivenessRating: 5,
    comment: 'Clear step-by-step dry runs for AVL rotations and graph proofs during lectures.',
    isAnonymous: true,
    studentId: 'stu-1',
    createdAt: daysOffsetIso(-4, 16, 0)
  }
];

export const INITIAL_VIDEO_LECTURES = [
  {
    id: 'vid-1',
    title: 'AVL Trees, Red-Black Balancing & Amortized Analysis',
    subject: 'Data Structures & Algorithms',
    department: 'CSE',
    semester: 5,
    instructor: 'Dr. Ananya Deshmukh',
    duration: '42:15',
    level: 'Intermediate',
    topic: 'Balanced Search Trees',
    description: 'Complete visual derivation of single and double tree rotations with O(log n) height proof.',
    keyTakeaways: ['Balance factor invariants (-1, 0, +1)', 'LL, RR, LR, RL rotation patterns', 'Amortized restructuring bounds'],
    videoUrl: 'https://www.youtube.com/watch?v=jDM6_TnYIqE',
    createdAt: daysOffsetIso(-10, 10, 0)
  },
  {
    id: 'vid-2',
    title: 'Gradient Descent, Regularization & Bias-Variance Tradeoff',
    subject: 'Machine Learning',
    department: 'AIML',
    semester: 5,
    instructor: 'Prof. Rohan Verma',
    duration: '38:40',
    level: 'Intermediate',
    topic: 'Optimization & Generalization',
    description: 'Mathematical intuition behind L1/L2 penalties, learning rate scheduling, and preventing overfitting.',
    keyTakeaways: ['Bias^2 + Variance decomposition', 'Lasso sparsity geometry vs Ridge', 'Cross-validation pipeline hygiene'],
    videoUrl: 'https://www.youtube.com/watch?v=EuBBz3bI-aA',
    createdAt: daysOffsetIso(-7, 14, 0)
  },
  {
    id: 'vid-3',
    title: 'Scaled Dot-Product Self-Attention & Transformer Architecture',
    subject: 'AIML',
    department: 'AIDS',
    semester: 6,
    instructor: 'Prof. Rohan Verma',
    duration: '48:10',
    level: 'Advanced',
    topic: 'Deep Learning & NLP',
    description: 'From RNN bottlenecks to Multi-Head Attention, Positional Encoding, and Causal Masking.',
    keyTakeaways: ['Why divide QK^T by sqrt(d_k)', 'Multi-head subspace projections', 'Encoder vs Decoder masking'],
    videoUrl: 'https://www.youtube.com/watch?v=kCc8FmEb1nY',
    createdAt: daysOffsetIso(-5, 11, 0)
  },
  {
    id: 'vid-4',
    title: 'CPU Scheduling, Banker Algorithm & Page Replacement Numericals',
    subject: 'Operating Systems',
    department: 'CSE',
    semester: 5,
    instructor: 'Dr. Ananya Deshmukh',
    duration: '35:50',
    level: 'Basic',
    topic: 'Process & Memory Management',
    description: 'Exam-focused numerical walkthroughs for SRTF, Round Robin, Banker safety sequence, and Belady anomaly.',
    keyTakeaways: ['Gantt chart turnaround calculations', 'Need = Max - Allocation', 'TLB effective access time formula'],
    videoUrl: 'https://www.youtube.com/watch?v=4rLW7illo2Q',
    createdAt: daysOffsetIso(-3, 9, 30)
  }
];

export const INITIAL_STUDY_PLANS = [
  {
    id: 'plan-1',
    studentId: 'stu-1',
    title: 'Revise Laplace Shifting Theorem & Residue Integrals',
    subject: 'Engineering Mathematics',
    targetDate: daysOffsetDateKey(1),
    durationMinutes: 60,
    priority: 'High',
    completed: false,
    createdAt: daysOffsetIso(-1, 18, 0)
  },
  {
    id: 'plan-2',
    studentId: 'stu-1',
    title: 'Complete AVL Rotation Implementation for DSA Lab 4',
    subject: 'Data Structures & Algorithms',
    targetDate: daysOffsetDateKey(2),
    durationMinutes: 90,
    priority: 'High',
    completed: true,
    createdAt: daysOffsetIso(-2, 16, 0)
  },
  {
    id: 'plan-3',
    studentId: 'stu-1',
    title: 'Practice 15 Quantitative Aptitude Ratio & Probability MCQs',
    subject: 'Aptitude',
    targetDate: daysOffsetDateKey(0),
    durationMinutes: 30,
    priority: 'Medium',
    completed: true,
    createdAt: daysOffsetIso(-1, 20, 0)
  }
];

export const INITIAL_OPPORTUNITIES = [
  {
    id: 'opp-1',
    type: 'Internship',
    company: 'Microsoft India',
    role: 'Software Engineering Intern (Summer 2027)',
    location: 'Hyderabad / Bengaluru',
    stipendOrCtc: '₹1,25,000 / month',
    department: 'CSE, IT, AIML, AIDS',
    deadline: daysOffsetDateKey(12),
    eligibility: 'CGPA >= 7.5, Strong DSA, C++/Python/Java, Zero active backlogs',
    description: 'Work with Azure & Developer Division engineering teams on distributed systems and cloud telemetry.',
    postedBy: 'adm-1',
    createdAt: daysOffsetIso(-3, 10, 0)
  },
  {
    id: 'opp-2',
    type: 'Internship',
    company: 'Nvidia Graphics',
    role: 'Deep Learning & AI Systems Intern',
    location: 'Pune',
    stipendOrCtc: '₹95,000 / month',
    department: 'AIML, AIDS, CSE',
    deadline: daysOffsetDateKey(18),
    eligibility: 'CGPA >= 8.0, Python, PyTorch, Linear Algebra, CUDA fundamentals',
    description: 'Optimize transformer inference kernels and computer vision benchmarks.',
    postedBy: 'adm-1',
    createdAt: daysOffsetIso(-2, 15, 0)
  },
  {
    id: 'opp-3',
    type: 'Placement Drive',
    company: 'Infosys SP & DSE',
    role: 'Specialist Programmer (Full-Time)',
    location: 'Pune / Bengaluru',
    stipendOrCtc: '9.5 LPA',
    department: 'All Engineering Branches',
    deadline: daysOffsetDateKey(20),
    eligibility: 'CGPA >= 6.8, Coding assessment + Technical interview',
    description: 'Full-stack and cloud-native engineering track for graduating students.',
    postedBy: 'adm-1',
    createdAt: daysOffsetIso(-1, 9, 0)
  }
];

export const INITIAL_JOB_APPLICATIONS = [
  {
    id: 'app-1',
    opportunityId: 'opp-1',
    company: 'Microsoft India',
    role: 'Software Engineering Intern (Summer 2027)',
    type: 'Internship',
    studentId: 'stu-1',
    studentName: 'Aarav Sharma',
    rollNo: 'CSE23041',
    resumeTitle: 'Aarav Sharma — CSE Sem 5 Technical Resume',
    status: 'Shortlisted',
    notes: 'Cleared initial resume screening; online coding round scheduled next week.',
    appliedAt: daysOffsetIso(-2, 17, 0)
  }
];

export const INITIAL_RESUMES = [
  {
    id: 'res-profile-stu1',
    studentId: 'stu-1',
    fullName: 'Aarav Sharma',
    email: 'student@campusmate.edu',
    phone: '+91 98765 43210',
    department: 'CSE',
    rollNo: 'CSE23041',
    summary: 'B.E. Computer Science undergraduate (CGPA 8.42) focused on distributed systems, machine learning optimization, and full-stack web architecture.',
    skills: 'C, C++, Python, Java, React, SQL, Data Structures, Machine Learning, Git, Linux',
    education: 'B.E. Computer Science & Engineering — CampusMate Institute of Technology (2023–2027) | CGPA: 8.42',
    projects: '1. Campus Assessment Analytics Engine (React, Firebase, SVG Charts)\n2. Traffic Anomaly Classifier using Random Forest & OpenCV (Python, scikit-learn)',
    experience: 'Undergraduate Research Assistant — Systems Lab (Summer 2026): Built automated SQL query benchmark suite.',
    achievements: 'Top 5% in Departmental Algorithms Lab; Finalist at Smart India Hackathon Internal Qualifier.',
    updatedAt: daysOffsetIso(-2, 14, 0)
  }
];

export const INITIAL_FORUM_POSTS = [
  {
    id: 'post-1',
    category: 'Find Teammates',
    title: 'Looking for 2 ML / Backend Teammates for Smart Campus RAG Hackathon',
    body: 'Building an academic PDF + PYQ retrieval assistant using FastAPI and vector search. Need 1 Python/NLP teammate and 1 React frontend contributor.',
    tags: ['AIML', 'Python', 'React', 'Hackathon'],
    authorId: 'stu-1',
    authorName: 'Aarav Sharma',
    authorRole: 'student',
    department: 'CSE',
    maxMembers: 4,
    members: ['Aarav Sharma', 'Priya Patel'],
    upvotes: ['stu-1', 'stu-2', 'stu-3'],
    replies: [
      {
        id: 'rep-1',
        authorName: 'Priya Patel',
        authorRole: 'student',
        text: 'I can handle the BM25 + FAISS hybrid indexing pipeline in Python!',
        createdAt: daysOffsetIso(-1, 16, 20)
      }
    ],
    createdAt: daysOffsetIso(-1, 15, 0)
  },
  {
    id: 'post-2',
    category: 'Project Showcase',
    title: 'Real-Time Operating System CPU Scheduler Visualizer (C++ & WebAssembly)',
    body: 'Built an interactive Gantt chart simulator comparing FCFS, SRTF, Round Robin, and MLFQ with turnaround & waiting time metrics.',
    tags: ['Operating Systems', 'C++', 'Algorithms'],
    authorId: 'stu-2',
    authorName: 'Priya Patel',
    authorRole: 'student',
    department: 'CSE',
    upvotes: ['stu-1', 'stu-2', 'stu-4'],
    replies: [],
    createdAt: daysOffsetIso(-3, 12, 0)
  },
  {
    id: 'post-3',
    category: 'Study Group',
    title: 'SPPU Engineering Mathematics III & Gate Discrete Math Peer Group',
    body: 'Meeting Tuesdays and Thursdays at 5:00 PM in Central Library Study Room 2 to solve 2016–2025 SPPU past papers.',
    tags: ['SPPU', 'Mathematics', 'PYQs'],
    authorId: 'stu-3',
    authorName: 'Kabir Deshpande',
    authorRole: 'student',
    department: 'IT',
    members: ['Kabir Deshpande', 'Diya Menon'],
    upvotes: ['stu-3', 'stu-4'],
    replies: [],
    createdAt: daysOffsetIso(-2, 18, 30)
  },
  {
    id: 'post-4',
    category: 'Club Update',
    title: 'ACM & AI Society: Workshop on Transformer Fine-Tuning & LoRA',
    body: 'Hands-on technical workshop hosted by AI Society this Saturday at 10:30 AM in Seminar Hall 1. Bring laptops with Python 3.11+.',
    tags: ['AI Club', 'Workshop', 'LLM'],
    authorId: 'fac-2',
    authorName: 'Prof. Rohan Verma',
    authorRole: 'faculty',
    department: 'AIML',
    upvotes: ['stu-1', 'stu-2', 'stu-3', 'stu-4'],
    replies: [],
    createdAt: daysOffsetIso(0, 7, 30)
  },
  {
    id: 'post-5',
    category: 'Achievement',
    title: 'Priya Patel & Team Win First Place at Inter-Collegiate IEEE Coding Symposium',
    body: 'Congratulations to CSE Sem 5 team for securing 1st Rank among 64 engineering colleges with their fault-tolerant distributed cache design.',
    tags: ['Achievement', 'IEEE', 'CSE'],
    authorId: 'adm-1',
    authorName: 'Dr. Siddharth Rao',
    authorRole: 'admin',
    department: 'CSE',
    upvotes: ['stu-1', 'stu-2', 'stu-3', 'stu-4'],
    replies: [],
    createdAt: daysOffsetIso(-4, 14, 0)
  }
];

export const INITIAL_LEAVE_REQUESTS = [
  {
    id: 'lv-1',
    studentId: 'stu-1',
    studentName: 'Aarav Sharma',
    rollNo: 'CSE23041',
    department: 'CSE',
    leaveType: 'Academic Event',
    fromDate: daysOffsetDateKey(4),
    toDate: daysOffsetDateKey(5),
    reason: 'Representing CampusMate Institute at Regional IEEE Inter-Collegiate Hackathon.',
    status: 'Approved',
    reviewedBy: 'Dr. Ananya Deshmukh',
    reviewNote: 'Approved for academic representation. Submit participation certificate upon return.',
    createdAt: daysOffsetIso(-2, 11, 0)
  }
];

export const INITIAL_LOST_FOUND = [
  {
    id: 'lf-1',
    type: 'Found',
    itemName: 'Casio fx-991EX Scientific Calculator',
    location: 'Academic Block LH-301 (Front Desk)',
    date: daysOffsetDateKey(-1),
    description: 'Black scientific calculator found after DBMS morning lecture. Submit roll no verification at Room 304.',
    contactInfo: 'Room 304 / Lab 202',
    reportedBy: 'fac-2',
    reportedByName: 'Prof. Rohan Verma',
    status: 'Open',
    createdAt: daysOffsetIso(-1, 12, 30)
  },
  {
    id: 'lf-2',
    type: 'Lost',
    itemName: 'Navy Laptop Sleeve & SanDisk 64GB Drive',
    location: 'Central Library Reading Hall 2',
    date: daysOffsetDateKey(0),
    description: 'Misplaced near second-floor reference section around 9:15 AM.',
    contactInfo: 'CSE23041 (student@campusmate.edu)',
    reportedBy: 'stu-1',
    reportedByName: 'Aarav Sharma',
    status: 'Open',
    createdAt: daysOffsetIso(0, 9, 25)
  }
];

export const INITIAL_CAMPUS_EVENTS = [
  {
    id: 'evt-1',
    title: 'Annual TechSymposium & AI Research Conclave',
    category: 'Technical',
    date: daysOffsetDateKey(6),
    time: '10:00 AM – 04:30 PM',
    venue: 'Main Auditorium & Innovation Block',
    organizer: 'CSE & AI Societies',
    description: 'Keynote sessions on Agentic Systems, paper presentations, and live engineering project expo.',
    rsvpUserIds: ['stu-1', 'stu-2'],
    createdAt: daysOffsetIso(-5, 9, 0)
  },
  {
    id: 'evt-2',
    title: 'Competitive Programming & ICPC Mock Contest',
    category: 'Workshop',
    date: daysOffsetDateKey(9),
    time: '02:00 PM – 05:00 PM',
    venue: 'Computing Lab Complex (Labs 201–204)',
    organizer: 'ACM Student Chapter',
    description: '3-hour algorithmic coding contest supporting C, C++, Python, and Java.',
    rsvpUserIds: ['stu-1'],
    createdAt: daysOffsetIso(-3, 14, 0)
  }
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    userId: 'stu-1',
    title: 'Faculty Reply Received',
    message: 'Dr. Ananya Deshmukh replied to your doubt: "Dijkstra vs Bellman-Ford negative edge handling".',
    type: 'reply',
    link: '/student/teachers',
    readBy: [],
    createdAt: daysOffsetIso(-1, 14, 40)
  },
  {
    id: 'notif-2',
    userId: 'stu-1',
    title: 'Appointment Confirmed',
    message: 'Your 1-on-1 office hour booking with Dr. Ananya Deshmukh is approved for tomorrow at 02:30 PM.',
    type: 'appointment',
    link: '/student/teachers',
    readBy: [],
    createdAt: daysOffsetIso(0, 7, 15)
  },
  {
    id: 'notif-3',
    userId: 'all',
    title: 'End-Semester Examination Schedule Notice',
    message: 'Verify attendance (>=75%) and pending lab assignments prior to hall ticket issuance.',
    type: 'announcement',
    link: '/student/utilities',
    readBy: [],
    createdAt: daysOffsetIso(0, 8, 0)
  },
  {
    id: 'notif-4',
    userId: 'stu-1',
    title: 'Pending Assignment Reminder',
    message: 'Lab 4: AVL Tree Rotations & Dijkstra Priority Queue is due in 3 days.',
    type: 'assignment',
    link: '/student/assignments',
    readBy: [],
    createdAt: daysOffsetIso(0, 8, 30)
  }
];

export const INITIAL_PORTAL_FEEDBACK = [
  {
    id: 'pfb-1',
    userId: 'stu-1',
    userName: 'Aarav Sharma',
    userRole: 'student',
    category: 'Academics',
    subject: 'SPPU AIDS & AIML Past Papers Integration',
    rating: 5,
    message: 'Having 10 years of SPPU papers directly searchable by pattern and subject code is extremely helpful.',
    status: 'Implemented',
    adminResponse: 'All 2016–2025 SPPU papers for AI&DS and AI&ML have been published.',
    createdAt: daysOffsetIso(-1, 13, 0)
  }
];
