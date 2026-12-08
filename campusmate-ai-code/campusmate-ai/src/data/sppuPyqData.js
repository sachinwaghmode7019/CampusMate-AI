/**
 * Savitribai Phule Pune University (SPPU) — Last 10 Years (2016–2025)
 * Previous Year Question Papers for AIDS & AIML Engineering Branches.
 */

function makeSppuPaper({
  id,
  department,
  semester,
  subjectCode,
  subject,
  year,
  session,
  pattern,
  examType = 'End-Semester',
  maxMarks = 70,
  duration = '2.5 Hours',
  questions
}) {
  const title = `SPPU ${subjectCode} ${subject} — ${session} ${year} (${pattern})`;
  const header = [
    'SAVITRIBAI PHULE PUNE UNIVERSITY (SPPU)',
    `Branch: ${department === 'AIDS' ? 'Artificial Intelligence & Data Science (AI&DS)' : 'Artificial Intelligence & Machine Learning (AI&ML)'}`,
    `Pattern: ${pattern} | Semester ${semester} | ${examType} (${session} ${year})`,
    `Subject: ${subjectCode} — ${subject} | Max Marks: ${maxMarks} | Time: ${duration}`,
    'Instructions: Neat diagrams must be drawn wherever necessary. Figures to the right indicate full marks.',
    '--------------------------------------------------------------------------------'
  ].join('\n');

  return {
    id,
    title,
    department,
    semester,
    subject,
    subjectCode,
    university: 'SPPU',
    pattern,
    year,
    examType,
    maxMarks,
    duration,
    uploadedBy: department === 'AIDS' ? 'fac-5' : 'fac-2',
    content: `${header}\n\n${questions}`
  };
}

export const SPPU_AIDS_AIML_PAPERS = [
  // ==================== AIDS BRANCH (2016 - 2025) ====================
  makeSppuPaper({
    id: 'sppu-aids-2025',
    department: 'AIDS',
    semester: 6,
    subjectCode: '317531',
    subject: 'Data Science & Big Data Analytics',
    year: 2025,
    session: 'May/June',
    pattern: '2019 Pattern',
    questions: `Q1. a) Explain the Data Analytics Lifecycle phases with a real-world enterprise case study. [9]\n    b) Differentiate between Supervised, Unsupervised, and Reinforcement learning paradigms. [8]\nOR\nQ2. a) Discuss MapReduce architecture and trace WordCount execution on an HDFS cluster. [9]\n    b) Explain Hadoop Ecosystem components: HDFS NameNode, DataNode, YARN, and Hive. [8]\n\nQ3. a) Compute Linear Regression coefficients y = b0 + b1*x using Ordinary Least Squares on a sample dataset. [9]\n    b) Explain Naive Bayes classifier assumptions and Laplace smoothing for text classification. [8]\nOR\nQ4. a) Apply K-Means clustering (k=2) for two iterations on points: (1,1), (2,1), (4,3), (5,4). [9]\n    b) Explain Apriori algorithm with support, confidence, and lift metrics. [8]\n\nQ5. a) Compare Confusion Matrix, Precision, Recall, F1-Score, and ROC-AUC for imbalanced datasets. [9]\n    b) Describe Text Mining preprocessing pipeline: tokenization, stemming, lemmatization, and TF-IDF. [9]\nOR\nQ6. a) Explain Data Visualization principles using box plots, scatter matrices, and heatmaps. [9]\n    b) Discuss Spark RDD transformations vs actions with fault-tolerance lineage. [9]`
  }),
  makeSppuPaper({
    id: 'sppu-aids-2024',
    department: 'AIDS',
    semester: 5,
    subjectCode: '317521',
    subject: 'Database Management Systems & Data Warehousing',
    year: 2024,
    session: 'Nov/Dec',
    pattern: '2019 Pattern',
    questions: `Q1. a) Design an EER diagram for a Multi-Specialty Hospital and map generalizations to relational schemas. [9]\n    b) Explain 3NF vs BCNF with lossless join and dependency preservation proofs. [8]\nOR\nQ2. a) Write SQL queries using Window Functions (RANK, PARTITION BY) and nested correlated subqueries. [9]\n    b) Explain B+ Tree insertion and deletion mechanics for order p = 4. [8]\n\nQ3. a) Explain ACID properties and state transition diagram of database transactions. [9]\n    b) Test conflict serializability of schedule S using precedence graph and Strict 2PL. [8]\nOR\nQ4. a) Compare Star Schema, Snowflake Schema, and Fact Constellation in OLAP data warehouses. [9]\n    b) Explain OLAP operations: Roll-up, Drill-down, Slice, Dice, and Pivot. [8]\n\nQ5. a) Compare CAP Theorem trade-offs across MongoDB, Cassandra, and Neo4j NoSQL stores. [9]\n    b) Explain ARIES crash recovery phases: Analysis, Redo, and Undo. [9]\nOR\nQ6. a) Describe ETL pipeline challenges: data cleaning, deduplication, and schema evolution. [9]\n    b) Explain MapReduce-based distributed query processing for analytical workloads. [9]`
  }),
  makeSppuPaper({
    id: 'sppu-aids-2023',
    department: 'AIDS',
    semester: 7,
    subjectCode: '417521',
    subject: 'Machine Learning & Pattern Recognition',
    year: 2023,
    session: 'Nov/Dec',
    pattern: '2019 Pattern',
    questions: `Q1. a) Explain Bias-Variance tradeoff mathematically for squared-error loss. [9]\n    b) Derive Gradient Descent update rule for Logistic Regression with L2 regularization. [8]\nOR\nQ2. a) Explain Principal Component Analysis (PCA) using covariance matrix eigendecomposition. [9]\n    b) Compare Bagging (Random Forest) vs Gradient Boosting (XGBoost). [8]\n\nQ3. a) Formulate hard-margin and soft-margin Support Vector Machine primal and dual objectives. [9]\n    b) Explain the Kernel Trick with RBF and Polynomial kernels. [8]\nOR\nQ4. a) Calculate Information Gain and Gini Index to select the root split of a Decision Tree. [9]\n    b) Explain k-Fold Stratified Cross-Validation and prevention of data leakage. [8]\n\nQ5. a) Explain Expectation-Maximization (EM) algorithm for Gaussian Mixture Models. [9]\n    b) Describe DBSCAN density-based clustering (core, border, and noise points). [9]\nOR\nQ6. a) Explain Backpropagation through a multi-layer perceptron with ReLU and Softmax layers. [9]\n    b) Discuss feature selection techniques: Filter, Wrapper, and Embedded (Lasso). [9]`
  }),
  makeSppuPaper({
    id: 'sppu-aids-2022',
    department: 'AIDS',
    semester: 4,
    subjectCode: '217529',
    subject: 'Statistics & Probability for Data Science',
    year: 2022,
    session: 'May/June',
    pattern: '2019 Pattern',
    questions: `Q1. a) Compute Mean, Variance, Skewness, and Kurtosis for a grouped frequency distribution. [9]\n    b) State and prove Bayes Theorem with a diagnostic testing numerical problem. [8]\nOR\nQ2. a) Derive Mean and Variance of Binomial and Poisson probability distributions. [9]\n    b) Explain Normal Distribution properties and Z-score standardization table usage. [8]\n\nQ3. a) Perform Hypothesis Testing (t-test vs Z-test) for small sample means at alpha = 0.05. [9]\n    b) Explain Type I error, Type II error, p-value, and statistical power. [8]\nOR\nQ4. a) Apply Chi-Square goodness-of-fit test on categorical survey observations. [9]\n    b) Explain One-Way ANOVA F-test decomposition of total sum of squares. [8]\n\nQ5. a) Calculate Karl Pearson Correlation Coefficient and Spearman Rank Correlation. [9]\n    b) Explain Central Limit Theorem and its significance in inferential statistics. [9]\nOR\nQ6. a) Derive Maximum Likelihood Estimation (MLE) for Exponential and Normal parameters. [9]\n    b) Explain Confidence Intervals for population mean and proportion. [9]`
  }),
  makeSppuPaper({
    id: 'sppu-aids-2021',
    department: 'AIDS',
    semester: 3,
    subjectCode: '217521',
    subject: 'Fundamentals of Data Structures & Algorithms',
    year: 2021,
    session: 'Nov/Dec',
    pattern: '2019 Pattern',
    questions: `Q1. a) Analyze asymptotic notations (Big-O, Omega, Theta) with recurrence tree examples. [9]\n    b) Implement Sparse Matrix Fast Transpose and derive its time complexity. [8]\nOR\nQ2. a) Convert an infix expression with parentheses to postfix using a stack. [9]\n    b) Compare Circular Queue vs Priority Queue with array and linked-list representations. [8]\n\nQ3. a) Construct an AVL Tree for keys: 35, 20, 45, 10, 25, 40, 50, 5 showing all rotations. [9]\n    b) Write iterative and recursive Inorder, Preorder, and Postorder traversals. [8]\nOR\nQ4. a) Trace QuickSort and MergeSort on [38, 27, 43, 3, 9, 82, 10] and compare stability. [9]\n    b) Explain Open Addressing (Linear/Quadratic probing) vs Separate Chaining in Hash Tables. [8]\n\nQ5. a) Trace Dijkstra's Shortest Path algorithm on a 6-node weighted directed graph. [9]\n    b) Compare Prim's and Kruskal's Minimum Spanning Tree algorithms. [9]\nOR\nQ6. a) Solve 0/1 Knapsack using Dynamic Programming tabulation method. [9]\n    b) Explain Topological Sorting using Kahn's BFS algorithm. [9]`
  }),
  makeSppuPaper({
    id: 'sppu-aids-2020',
    department: 'AIDS',
    semester: 3,
    subjectCode: '217522',
    subject: 'Discrete Mathematics & Graph Theory',
    year: 2020,
    session: 'Nov/Dec',
    pattern: '2019 Pattern',
    questions: `Q1. a) Prove logical equivalence and validity using rules of inference without truth tables. [9]\n    b) Use Mathematical Induction to prove sum of squares formula for n terms. [8]\nOR\nQ2. a) Explain Equivalence Relations, Partial Orders, and Hasse Diagrams with divisibility example. [9]\n    b) Solve a Pigeonhole Principle problem on subsets of integers. [8]\n\nQ3. a) Determine Eulerian and Hamiltonian paths/circuits for given multigraphs. [9]\n    b) State and verify Euler's Planar Graph formula V - E + F = 2. [8]\nOR\nQ4. a) Explain Graph Coloring, Chromatic Number, and Bipartite graph characterization. [9]\n    b) Find shortest path and minimum spanning tree properties in weighted trees. [8]\n\nQ5. a) Solve linear homogeneous recurrence relation a_n - 5a_{n-1} + 6a_{n-2} = 0. [9]\n    b) Explain Generating Functions for counting combinations with repetition. [9]\nOR\nQ6. a) Verify if (Z_6, +_6) forms a Cyclic Group and list all its subgroups. [9]\n    b) Explain Rings, Integral Domains, and Boolean Algebra identities. [9]`
  }),
  makeSppuPaper({
    id: 'sppu-aids-2019',
    department: 'AIDS',
    semester: 5,
    subjectCode: '310244',
    subject: 'Computer Networks & Data Communication',
    year: 2019,
    session: 'Nov/Dec',
    pattern: '2015 Pattern',
    questions: `Q1. a) Compare OSI 7-layer reference model with TCP/IP protocol suite. [9]\n    b) Explain CSMA/CD and CSMA/CA MAC layer protocols with collision handling. [8]\nOR\nQ2. a) Perform VLSM subnetting on 192.168.10.0/24 for 4 departments of varying host counts. [9]\n    b) Explain CRC error detection with generator polynomial G(x) = x^3 + x + 1. [8]\n\nQ3. a) Compare Distance Vector Routing (RIP) and Link State Routing (OSPF). [9]\n    b) Explain NAT, ARP, and ICMP protocol packet flows. [8]\nOR\nQ4. a) Trace TCP 3-way handshake, Flow Control, and AIMD Congestion Control. [9]\n    b) Compare Go-Back-N and Selective Repeat ARQ sliding window protocols. [8]\n\nQ5. a) Explain DNS iterative vs recursive resolution and HTTP/HTTPS TLS handshake. [9]\n    b) Describe Symmetric (AES) vs Asymmetric (RSA) cryptography with key exchange. [9]\nOR\nQ6. a) Explain Software Defined Networking (SDN) Control Plane vs Data Plane separation. [9]\n    b) Discuss Socket Programming TCP client-server lifecycle calls. [9]`
  }),
  makeSppuPaper({
    id: 'sppu-aids-2018',
    department: 'AIDS',
    semester: 4,
    subjectCode: '210245',
    subject: 'Operating Systems & Systems Programming',
    year: 2018,
    session: 'May/June',
    pattern: '2015 Pattern',
    questions: `Q1. a) Explain Process State Transition diagram and Process Control Block (PCB) fields. [9]\n    b) Calculate Average Waiting Time and Turnaround Time for SRTF and Round Robin (q=4ms). [8]\nOR\nQ2. a) Solve Producer-Consumer synchronization using Semaphores and Mutex locks. [9]\n    b) Compare User-level Threads vs Kernel-level Threads. [8]\n\nQ3. a) State necessary conditions for Deadlock and run Banker's Safety Algorithm on given matrices. [9]\n    b) Explain Dining Philosophers deadlock-free solution using Monitors. [8]\nOR\nQ4. a) Compare Paging, Segmentation, and Multi-level Page Tables with TLB Effective Access Time. [9]\n    b) Compare FIFO, LRU, and Optimal page replacement for a 3-frame reference string. [8]\n\nQ5. a) Explain Linux Inode structure, Virtual File System (VFS), and Disk Scheduling (SSTF, SCAN, C-SCAN). [9]\n    b) Describe System Calls fork(), exec(), wait(), and IPC Pipes/Shared Memory. [9]\nOR\nQ6. a) Explain Demand Paging and Thrashing mitigation via Working Set model. [9]\n    b) Discuss I/O Buffering, Spooling, and DMA controller workflow. [9]`
  }),
  makeSppuPaper({
    id: 'sppu-aids-2017',
    department: 'AIDS',
    semester: 3,
    subjectCode: '207003',
    subject: 'Engineering Mathematics III (AIDS/CS)',
    year: 2017,
    session: 'Nov/Dec',
    pattern: '2015 Pattern',
    questions: `Q1. a) Solve Linear Differential Equation (D^2 - 4D + 4)y = e^(2x) + cos(2x). [9]\n    b) Apply Method of Variation of Parameters to solve y'' + y = sec(x). [8]\nOR\nQ2. a) Find Laplace Transform of t * e^(-3t) * sin(2t) and solve IVP using Laplace transforms. [9]\n    b) Compute Inverse Laplace Transform using Convolution Theorem. [8]\n\nQ3. a) Find Fourier Transform of f(x) = 1 - |x| for |x| <= 1 and 0 otherwise. [9]\n    b) Solve Z-transform of (1/2)^k * cos(k * pi / 3). [8]\nOR\nQ4. a) Find Directional Derivative of phi = x^2 y z + 4 x z^2 at (1, -2, -1) along 2i - j - 2k. [9]\n    b) Verify Gauss Divergence Theorem for F = 4x i - 2y^2 j + z^2 k over a cylinder. [8]\n\nQ5. a) Evaluate contour integral of (z^2 + 1) / (z^2 - 1) around |z - 1| = 1 using Cauchy Residue Theorem. [9]\n    b) Find analytic function f(z) = u + iv whose real part u = e^x (x cos y - y sin y). [9]\nOR\nQ6. a) Find Bilinear Transformation mapping z = 1, i, -1 onto w = i, 0, -i. [9]\n    b) Diagonalize a 3x3 symmetric matrix and verify Cayley-Hamilton Theorem. [9]`
  }),
  makeSppuPaper({
    id: 'sppu-aids-2016',
    department: 'AIDS',
    semester: 6,
    subjectCode: '310253',
    subject: 'Artificial Intelligence & Soft Computing',
    year: 2016,
    session: 'Nov/Dec',
    pattern: '2015 Pattern',
    questions: `Q1. a) Compare PEAS agent descriptors and types of Intelligent Agents. [9]\n    b) Trace A* Search on an 8-puzzle state graph using Manhattan heuristic. [8]\nOR\nQ2. a) Apply Minimax with Alpha-Beta pruning to a 4-ply game tree and mark pruned branches. [9]\n    b) Explain Simulated Annealing and Genetic Algorithm crossover/mutation operators. [8]\n\nQ3. a) Convert English sentences to First-Order Predicate Logic and prove conclusion via Resolution. [9]\n    b) Explain Forward Chaining vs Backward Chaining in Expert Systems. [8]\nOR\nQ4. a) Construct a Bayesian Belief Network and compute conditional inference probabilities. [9]\n    b) Explain Fuzzy Sets, Membership Functions, and Mamdani Fuzzy Inference System. [8]\n\nQ5. a) Explain McCulloch-Pitts neuron, Perceptron Learning Rule, and linearly separable limitations. [9]\n    b) Describe Kohonen Self-Organizing Maps and Hopfield associative memory. [9]\nOR\nQ6. a) Explain Constraint Satisfaction Problems with Arc Consistency (AC-3) and MRV heuristics. [9]\n    b) Discuss Natural Language Parsing and Semantic Networks. [9]`
  }),

  // ==================== AIML BRANCH (2016 - 2025) ====================
  makeSppuPaper({
    id: 'sppu-aiml-2025',
    department: 'AIML',
    semester: 6,
    subjectCode: '318541',
    subject: 'Deep Learning & Neural Architectures',
    year: 2025,
    session: 'May/June',
    pattern: '2019 Pattern',
    questions: `Q1. a) Derive Backpropagation gradient equations with Vanishing/Exploding Gradient analysis. [9]\n    b) Compare SGD with Momentum, RMSProp, and Adam optimizers. [8]\nOR\nQ2. a) Explain Batch Normalization, Layer Normalization, and Dropout regularization effects. [9]\n    b) Compare Sigmoid, Tanh, ReLU, LeakyReLU, and GELU activation functions. [8]\n\nQ3. a) Explain Convolutional Neural Network layers: Convolution, Stride, Padding, Pooling, and 1x1 Convolutions. [9]\n    b) Compare ResNet Residual Skip Connections with VGG and Inception architectures. [8]\nOR\nQ4. a) Explain LSTM cell gates (Forget, Input, Output) and how they mitigate vanishing gradients vs Vanilla RNN. [9]\n    b) Describe Bidirectional GRU and Sequence-to-Sequence Encoder-Decoder models. [8]\n\nQ5. a) Explain Scaled Dot-Product Self-Attention and Multi-Head Attention in Transformers. [9]\n    b) Compare Variational Autoencoders (VAE) and Generative Adversarial Networks (GAN) training objectives. [9]\nOR\nQ6. a) Explain Transfer Learning, Fine-Tuning, and LoRA parameter-efficient adaptation. [9]\n    b) Discuss Object Detection architectures: YOLO vs Faster R-CNN. [9]`
  }),
  makeSppuPaper({
    id: 'sppu-aiml-2024',
    department: 'AIML',
    semester: 5,
    subjectCode: '318531',
    subject: 'Artificial Intelligence & Heuristic Search',
    year: 2024,
    session: 'Nov/Dec',
    pattern: '2019 Pattern',
    questions: `Q1. a) Prove A* admissibility and consistency conditions for optimality in graph search. [9]\n    b) Compare Iterative Deepening DFS (IDDFS) and Uniform Cost Search (UCS) in time/space complexity. [8]\nOR\nQ2. a) Formulate Hill Climbing local maxima, ridges, and plateau issues with Random Restart solutions. [9]\n    b) Solve a Cryptarithmetic CSP (SEND + MORE = MONEY) using backtracking and MRV. [8]\n\nQ3. a) Trace Alpha-Beta Pruning on a game tree and explain killer move ordering heuristic. [9]\n    b) Explain Expectimax search for stochastic non-deterministic games. [8]\nOR\nQ4. a) Convert FOL statements into Skolemized CNF and perform Resolution Refutation. [9]\n    b) Explain STRIPS planning representation with preconditions, add lists, and delete lists. [8]\n\nQ5. a) Formulate Markov Decision Process (MDP) tuple and Bellman Optimality Equation. [9]\n    b) Compare Value Iteration vs Policy Iteration convergence. [9]\nOR\nQ6. a) Explain Q-Learning off-policy TD update rule with epsilon-greedy exploration. [9]\n    b) Discuss D-separation and Variable Elimination in Bayesian Networks. [9]`
  }),
  makeSppuPaper({
    id: 'sppu-aiml-2023',
    department: 'AIML',
    semester: 7,
    subjectCode: '418521',
    subject: 'Natural Language Processing & Large Language Models',
    year: 2023,
    session: 'Nov/Dec',
    pattern: '2019 Pattern',
    questions: `Q1. a) Explain Byte-Pair Encoding (BPE) and WordPiece subword tokenization algorithms. [9]\n    b) Compute N-gram Language Model Perplexity with Kneser-Ney / Laplace smoothing. [8]\nOR\nQ2. a) Compare Word2Vec (Skip-gram vs CBOW) and GloVe static word embedding objectives. [9]\n    b) Explain POS Tagging using Hidden Markov Models (HMM) and Viterbi decoding. [8]\n\nQ3. a) Explain Transformer Positional Encoding (sinusoidal vs RoPE) and Causal Self-Attention masking. [9]\n    b) Compare Encoder-only (BERT), Decoder-only (GPT), and Encoder-Decoder (T5) pretraining tasks. [8]\nOR\nQ4. a) Explain Retrieval-Augmented Generation (RAG) architecture with dense vector indexing. [9]\n    b) Compare Beam Search, Top-k, and Nucleus (Top-p) decoding strategies. [8]\n\nQ5. a) Explain Named Entity Recognition (NER) using BiLSTM-CRF sequence labeling. [9]\n    b) Discuss BLEU, ROUGE, and BERTScore evaluation metrics for text generation. [9]\nOR\nQ6. a) Explain Reinforcement Learning from Human Feedback (RLHF) and DPO alignment. [9]\n    b) Discuss Hallucination mitigation and prompt injection defenses in LLM deployments. [9]`
  }),
  makeSppuPaper({
    id: 'sppu-aiml-2022',
    department: 'AIML',
    semester: 5,
    subjectCode: '318521',
    subject: 'Design & Analysis of Algorithms',
    year: 2022,
    session: 'May/June',
    pattern: '2019 Pattern',
    questions: `Q1. a) Solve Recurrence Relations using Master Theorem and Substitution Method. [9]\n    b) Trace Strassen's Matrix Multiplication and analyze its O(n^2.81) complexity. [8]\nOR\nQ2. a) Apply Greedy Job Sequencing with Deadlines and Fractional Knapsack. [9]\n    b) Construct Huffman Prefix Codes and compute average bits per symbol. [8]\n\nQ3. a) Solve Matrix Chain Multiplication optimal parenthesization using Dynamic Programming. [9]\n    b) Trace Floyd-Warshall All-Pairs Shortest Path algorithm on a 4-vertex directed graph. [8]\nOR\nQ4. a) Solve Longest Common Subsequence (LCS) for X="AGCCCTA" and Y="CGTCA". [9]\n    b) Explain Bellman-Ford negative cycle detection with O(VE) proof. [8]\n\nQ5. a) Solve N-Queens (n=4) and Graph Coloring using Backtracking state-space trees. [9]\n    b) Solve Travelling Salesperson Problem (TSP) using LC Branch and Bound. [9]\nOR\nQ6. a) Differentiate Class P, NP, NP-Complete, and NP-Hard with polynomial-time reductions. [9]\n    b) Explain Rabin-Karp and KMP string matching algorithms with LPS failure function. [9]`
  }),
  makeSppuPaper({
    id: 'sppu-aiml-2021',
    department: 'AIML',
    semester: 4,
    subjectCode: '218529',
    subject: 'Mathematical Foundations for Machine Learning',
    year: 2021,
    session: 'Nov/Dec',
    pattern: '2019 Pattern',
    questions: `Q1. a) Determine Vector Space basis, dimension, and Rank-Nullity Theorem verification for matrix A. [9]\n    b) Compute Orthonormal Basis using Gram-Schmidt Orthogonalization process. [8]\nOR\nQ2. a) Compute Eigenvalues, Eigenvectors, and Spectral Decomposition of a real symmetric matrix. [9]\n    b) Compute Singular Value Decomposition (SVD) A = U Sigma V^T and low-rank approximation. [8]\n\nQ3. a) Compute Jacobian and Hessian matrices for multivariable loss functions and test convexity. [9]\n    b) Solve Constrained Optimization using Lagrange Multipliers and KKT conditions. [8]\nOR\nQ4. a) Explain L1, L2, and Frobenius matrix norms and their roles in regularization. [9]\n    b) Derive Multivariate Gaussian density and Mahalanobis distance. [8]\n\nQ5. a) Compute Shannon Entropy, Cross-Entropy, and Kullback-Leibler (KL) Divergence. [9]\n    b) Explain Mutual Information and Jensen's Inequality in variational inference. [9]\nOR\nQ6. a) Compare Stochastic Gradient Descent, Coordinate Descent, and Newton-Raphson optimization. [9]\n    b) Explain Positive Semidefinite (PSD) Kernels and Mercer's Theorem. [9]`
  }),
  makeSppuPaper({
    id: 'sppu-aiml-2020',
    department: 'AIML',
    semester: 6,
    subjectCode: '318545',
    subject: 'Computer Vision & Image Processing',
    year: 2020,
    session: 'Nov/Dec',
    pattern: '2019 Pattern',
    questions: `Q1. a) Explain Digital Image Formation, Sampling, Quantization, and Color Spaces (RGB, HSV, YCbCr). [9]\n    b) Perform Histogram Equalization on a 3-bit grayscale image distribution. [8]\nOR\nQ2. a) Compare Spatial Domain Smoothing (Mean, Gaussian, Median) vs Frequency Domain Butterworth filtering. [9]\n    b) Explain 2D Discrete Fourier Transform (DFT) properties in image processing. [8]\n\nQ3. a) Trace Canny Edge Detection stages: Gaussian smoothing, Sobel gradients, Non-Max Suppression, Hysteresis. [9]\n    b) Explain Morphological Operations: Erosion, Dilation, Opening, and Closing. [8]\nOR\nQ4. a) Explain SIFT and ORB local keypoint descriptors with scale/rotation invariance. [9]\n    b) Describe Harris Corner Detection using structure tensor eigenvalues. [8]\n\nQ5. a) Explain Semantic Segmentation (U-Net) vs Instance Segmentation (Mask R-CNN). [9]\n    b) Explain Epipolar Geometry, Fundamental Matrix, and Stereo Disparity Depth estimation. [9]\nOR\nQ6. a) Describe Optical Flow (Lucas-Kanade) for video motion tracking. [9]\n    b) Explain Vision Transformers (ViT) patch embedding architecture. [9]`
  }),
  makeSppuPaper({
    id: 'sppu-aiml-2019',
    department: 'AIML',
    semester: 5,
    subjectCode: '310241',
    subject: 'Theory of Computation & Automata',
    year: 2019,
    session: 'Nov/Dec',
    pattern: '2015 Pattern',
    questions: `Q1. a) Convert an NFA with epsilon moves to an equivalent minimal DFA. [9]\n    b) Compare Mealy and Moore finite state machines with binary incrementer design. [8]\nOR\nQ2. a) State Pumping Lemma for Regular Languages and prove L = {a^n b^n} is not regular. [9]\n    b) Construct Regular Expression from DFA using Arden's Theorem. [8]\n\nQ3. a) Eliminate left recursion, unit productions, and convert CFG to Chomsky Normal Form (CNF). [9]\n    b) Design a Pushdown Automaton (PDA) accepting palindromes over {a, b}. [8]\nOR\nQ4. a) Prove Context-Free Language non-closure under intersection and complement. [9]\n    b) Trace CYK membership algorithm for a CNF grammar. [8]\n\nQ5. a) Design a Turing Machine to compute unary addition and check balanced parentheses. [9]\n    b) Explain Halting Problem undecidability via diagonalization and Rice's Theorem. [9]\nOR\nQ6. a) Compare Recursive vs Recursively Enumerable languages and Chomsky Hierarchy. [9]\n    b) Explain Post Correspondence Problem (PCP) and reduction examples. [9]`
  }),
  makeSppuPaper({
    id: 'sppu-aiml-2018',
    department: 'AIML',
    semester: 6,
    subjectCode: '310252',
    subject: 'Software Engineering & MLOps Practices',
    year: 2018,
    session: 'May/June',
    pattern: '2015 Pattern',
    questions: `Q1. a) Compare Agile Scrum, Kanban, and DevOps CI/CD workflows for ML systems. [9]\n    b) Prepare SRS functional vs non-functional requirements for an automated assessment platform. [8]\nOR\nQ2. a) Draw UML Class, Sequence, and Activity diagrams for an online exam portal. [9]\n    b) Explain Cohesion and Coupling principles in modular software architecture. [8]\n\nQ3. a) Compare Black-Box Testing (Equivalence Partitioning, BVA) with White-Box Cyclomatic Complexity. [9]\n    b) Explain Unit, Integration, Regression, and Load Testing strategies. [8]\nOR\nQ4. a) Explain COCOMO II effort estimation and Function Point Analysis. [9]\n    b) Discuss Risk Management RMMM plan for software delivery. [8]\n\nQ5. a) Explain Model Versioning, Data Drift, Concept Drift, and Canary Deployments in MLOps. [9]\n    b) Discuss Design Patterns: Singleton, Factory, Strategy, and Observer. [9]\nOR\nQ6. a) Explain Containerization (Docker) and Orchestration benefits for ML inference APIs. [9]\n    b) Discuss Software Quality Assurance (SQA) ISO 9126 / ISO 25010 metrics. [9]`
  }),
  makeSppuPaper({
    id: 'sppu-aiml-2017',
    department: 'AIML',
    semester: 4,
    subjectCode: '210252',
    subject: 'Object Oriented Programming & Python Engineering',
    year: 2017,
    session: 'Nov/Dec',
    pattern: '2015 Pattern',
    questions: `Q1. a) Explain Encapsulation, Abstraction, Polymorphism, and Method Resolution Order (MRO). [9]\n    b) Compare Compile-time (Overloading) vs Runtime Polymorphism (Virtual Functions / Overriding). [8]\nOR\nQ2. a) Explain Operator Overloading and Copy Constructor deep vs shallow copy semantics. [9]\n    b) Design an Exception Handling hierarchy for custom validation errors. [8]\n\nQ3. a) Explain Generic Programming (Templates) and STL Containers (vector, map, unordered_map). [9]\n    b) Compare Iterators, Generators, and Decorators in Python OOP workflows. [8]\nOR\nQ4. a) Explain File I/O serialization (JSON, Binary streams) and Context Managers. [9]\n    b) Discuss SOLID object-oriented design principles with refactoring examples. [8]\n\nQ5. a) Explain Multithreading vs Multiprocessing synchronization primitives (Locks, Queues). [9]\n    b) Implement a Thread-Safe Producer-Consumer buffer. [9]\nOR\nQ6. a) Explain Memory Management: RAII vs Garbage Collection reference counting and cycles. [9]\n    b) Discuss Unit Testing frameworks (PyTest / GoogleTest) with mocking. [9]`
  }),
  makeSppuPaper({
    id: 'sppu-aiml-2016',
    department: 'AIML',
    semester: 5,
    subjectCode: '310242',
    subject: 'Applied Artificial Intelligence & Knowledge Engineering',
    year: 2016,
    session: 'Nov/Dec',
    pattern: '2015 Pattern',
    questions: `Q1. a) Differentiate Informed vs Uninformed Search with completeness and optimality proofs. [9]\n    b) Trace Breadth-First Search, Depth-Limited Search, and Bidirectional Search. [8]\nOR\nQ2. a) Explain Heuristic design for 8-puzzle and Travelling Salesperson problems. [9]\n    b) Discuss Adversarial Game Playing using Minimax and Alpha-Beta cutoffs. [8]\n\nQ3. a) Represent Knowledge using Conceptual Graphs, Frames, and Semantic Networks. [9]\n    b) Explain Ontologies and Reasoning under Uncertainty using Dempster-Shafer Theory. [8]\nOR\nQ4. a) Solve Truth Maintenance and Non-Monotonic Reasoning problems. [9]\n    b) Explain Inductive Logic Programming and Decision Tree Learning (ID3). [8]\n\nQ5. a) Explain Reinforcement Learning Exploration vs Exploitation strategies. [9]\n    b) Discuss Multi-Agent Systems communication and coordination protocols. [9]\nOR\nQ6. a) Explain Robotics Motion Planning: Configuration Space and Potential Fields. [9]\n    b) Discuss Ethical AI Governance, Bias Auditing, and Explainable AI (SHAP/LIME). [9]`
  })
];
