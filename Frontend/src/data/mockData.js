import { images } from '../assets/images';

export const initialTodayTasks = [
  { id: 't-1', title: 'Watch: OS CPU Scheduling', time: '09:30 AM', done: true, subject: 'OS' },
  { id: 't-2', title: 'Read notes: TCP/IP Congestion Control', time: '11:00 AM', done: false, subject: 'CN' },
  { id: 't-3', title: 'Solve 5 Graph Traversal Problems', time: '02:30 PM', done: false, subject: 'DSA' },
  { id: 't-4', title: 'Revise DBMS 3NF & BCNF Key Points', time: '05:00 PM', done: true, subject: 'DBMS' },
];

export const weeklyStreakData = [
  { day: 'Mon', completed: true, minutes: 55 },
  { day: 'Tue', completed: true, minutes: 70 },
  { day: 'Wed', completed: true, minutes: 45 },
  { day: 'Thu', completed: true, minutes: 85 },
  { day: 'Fri', completed: true, minutes: 60 },
  { day: 'Sat', completed: true, minutes: 40 },
  { day: 'Sun', completed: false, minutes: 20 },
];

export const materialsData = [
  {
    id: 'mat-1',
    title: 'Operating_Systems_Unit3_Deadlocks.pdf',
    type: 'PDF',
    subject: 'Operating Systems',
    size: '2.4 MB',
    updated: 'Today, 2:10 PM',
    recent: true,
    icon: images.icons.pdfFile,
  },
  {
    id: 'mat-2',
    title: 'DBMS_Normalization_Solved_Examples.docx',
    type: 'DOCX',
    subject: 'DBMS',
    size: '1.1 MB',
    updated: 'Yesterday',
    recent: true,
    icon: images.icons.docFile,
  },
  {
    id: 'mat-3',
    title: 'Computer_Networks_OSI_TCP_Slides.pptx',
    type: 'PPTX',
    subject: 'Computer Networks',
    size: '4.8 MB',
    updated: '2 days ago',
    recent: true,
    icon: images.icons.pptFile,
  },
  {
    id: 'mat-4',
    title: 'Data_Structures_Graph_CheatSheet.pdf',
    type: 'PDF',
    subject: 'Data Structures',
    size: '1.7 MB',
    updated: '4 days ago',
    recent: false,
    icon: images.icons.pdfFile,
  },
  {
    id: 'mat-5',
    title: 'Software_Engineering_SRS_Template.docx',
    type: 'DOCX',
    subject: 'Software Engineering',
    size: '890 KB',
    updated: 'Last week',
    recent: false,
    icon: images.icons.docFile,
  },
  {
    id: 'mat-6',
    title: 'Agile_Scrum_Sprint_Ceremonies.pptx',
    type: 'PPTX',
    subject: 'Software Engineering',
    size: '3.2 MB',
    updated: 'Last week',
    recent: false,
    icon: images.icons.pptFile,
  },
];

export const gamesData = [
  {
    id: 'game-1',
    title: 'SQL Query Quest',
    category: 'Database',
    difficulty: 'Beginner',
    description: 'Construct JOIN and GROUP BY clauses against timed puzzle chests.',
    badge: 'Query Architect',
    xp: 250,
    icon: images.icons.database,
    tint: 'lavender',
  },
  {
    id: 'game-2',
    title: 'Packet Router Dash',
    category: 'Networking',
    difficulty: 'Intermediate',
    description: 'Route packets across subnets while avoiding congested nodes and packet drops.',
    badge: 'Subnet Sprinter',
    xp: 320,
    icon: images.icons.networkTopology,
    tint: 'blue',
  },
  {
    id: 'game-3',
    title: 'Big-O Arena',
    category: 'Algorithms',
    difficulty: 'Advanced',
    description: 'Match algorithms to optimal time & space complexities under pressure.',
    badge: 'Complexity Ninja',
    xp: 450,
    icon: images.icons.programmingLaptop,
    tint: 'mint',
  },
  {
    id: 'game-4',
    title: 'Cyber Shield Defense',
    category: 'Security',
    difficulty: 'Intermediate',
    description: 'Spot phishing payloads, SQL injections and misconfigured firewalls in real time.',
    badge: 'Guardian Pro',
    xp: 380,
    icon: images.icons.securityShield,
    tint: 'peach',
  },
];

export const audioTracksData = [
  {
    id: 'aud-1',
    title: 'Thread vs Process — Rapid Revision',
    subject: 'Operating Systems',
    language: 'English',
    voice: 'Aria (Warm Academic)',
    duration: '08:15',
    date: 'Today',
  },
  {
    id: 'aud-2',
    title: 'ACID Properties & Isolation Levels',
    subject: 'DBMS',
    language: 'English',
    voice: 'Liam (Clear Mentor)',
    duration: '06:42',
    date: 'Yesterday',
  },
  {
    id: 'aud-3',
    title: 'TCP 3-Way Handshake Explained',
    subject: 'Computer Networks',
    language: 'English (Indian)',
    voice: 'Maya (Storyteller)',
    duration: '05:30',
    date: '3 days ago',
  },
];

export const videoLessonsData = [
  {
    id: 'vid-1',
    title: 'Introduction to Operating Systems',
    subject: 'Operating Systems',
    duration: '12:34',
    level: 'Beginner',
    instructor: 'Dr. Kavita Nair',
    views: '2.4k views',
    recommended: true,
    thumbBg: 'linear-gradient(135deg, #D9C7F7, #B7D8F7)',
    icon: images.icons.settingsGears,
  },
  {
    id: 'vid-2',
    title: 'CPU Scheduling Explained Visually',
    subject: 'Operating Systems',
    duration: '10:20',
    level: 'Intermediate',
    instructor: 'Dr. Kavita Nair',
    views: '1.9k views',
    recommended: true,
    thumbBg: 'linear-gradient(135deg, #FFE0D2, #D9C7F7)',
    icon: images.icons.desktopMonitor,
  },
  {
    id: 'vid-3',
    title: 'B+ Trees & Database Indexing',
    subject: 'DBMS',
    duration: '15:45',
    level: 'Intermediate',
    instructor: 'Dr. Sneha Kulkarni',
    views: '3.1k views',
    recommended: true,
    thumbBg: 'linear-gradient(135deg, #C9F0E5, #B7D8F7)',
    icon: images.icons.database,
  },
  {
    id: 'vid-4',
    title: 'Dijkstra & Shortest Path Intuition',
    subject: 'Data Structures',
    duration: '14:10',
    level: 'Advanced',
    instructor: 'Prof. Arjun Verma',
    views: '4.2k views',
    recommended: false,
    thumbBg: 'linear-gradient(135deg, #B7D8F7, #C9F0E5)',
    icon: images.icons.programmingLaptop,
  },
  {
    id: 'vid-5',
    title: 'Subnetting & CIDR Made Effortless',
    subject: 'Computer Networks',
    duration: '11:05',
    level: 'Beginner',
    instructor: 'Dr. Meera Iyer',
    views: '2.8k views',
    recommended: false,
    thumbBg: 'linear-gradient(135deg, #FFF8EF, #D9C7F7)',
    icon: images.icons.networkTopology,
  },
  {
    id: 'vid-6',
    title: 'UML Sequence & Class Diagrams',
    subject: 'Software Engineering',
    duration: '09:50',
    level: 'Beginner',
    instructor: 'Prof. Rohan Mehta',
    views: '1.5k views',
    recommended: false,
    thumbBg: 'linear-gradient(135deg, #FFE0D2, #FFF8EF)',
    icon: images.doodles.presentationBoard,
  },
];

export const notesData = [
  {
    id: 'note-1',
    title: 'Operating Systems — Short Notes',
    subject: 'Operating Systems',
    updated: 'Today, 4:20 PM',
    content:
      'CPU scheduling decides which ready process gets the CPU next.\n\n• FCFS: Simple FIFO queue, prone to convoy effect.\n• SJF / SRTF: Optimal average waiting time, requires burst prediction.\n• Round Robin: Time quantum q gives fair responsiveness for interactive systems.',
    keyPoints: [
      'Turnaround Time = Completion Time - Arrival Time',
      'Waiting Time = Turnaround Time - Burst Time',
      'Banker’s Algorithm checks safe sequence to avoid deadlocks',
    ],
    formulas: [
      'Utilization = 1 - p^n (where p = I/O wait fraction)',
      'Effective Access Time = (1 - p) * ma + p * PageFaultTime',
    ],
  },
  {
    id: 'note-2',
    title: 'Networking — Key Points',
    subject: 'Computer Networks',
    updated: 'Today, 1:15 PM',
    content:
      'TCP guarantees reliable, ordered, byte-stream delivery over IP.\n\n• 3-Way Handshake: SYN -> SYN-ACK -> ACK.\n• Flow Control: Receiver advertised window (rwnd).\n• Congestion Control: Slow start, AIMD, fast retransmit.',
    keyPoints: [
      'IPv4 header minimum size is 20 bytes',
      'Subnet hosts = 2^(32 - prefix) - 2',
      'DNS uses UDP port 53 for standard queries',
    ],
    formulas: [
      'Bandwidth-Delay Product = Bandwidth × RTT',
      'Efficiency (Stop & Wait) = 1 / (1 + 2a)',
    ],
  },
  {
    id: 'note-3',
    title: 'DBMS Normalization Formulas',
    subject: 'DBMS',
    updated: 'Yesterday, 6:10 PM',
    content:
      'Normalization reduces redundancy and update anomalies using functional dependencies.\n\n• 1NF: Atomic attributes only.\n• 2NF: No partial dependency on candidate key.\n• 3NF: No transitive dependency for non-prime attributes.\n• BCNF: Every determinant is a superkey.',
    keyPoints: [
      'Lossless join requires common attribute to be a superkey of at least one relation',
      'BCNF is always dependency-preserving? Not always; 3NF always has a lossless & dependency-preserving decomposition.',
    ],
    formulas: [
      'Max Superkeys (n attrs, 1 key of size k) = 2^(n - k)',
      'B+ Tree Order p: p·P_block + (p-1)·K <= B',
    ],
  },
];

export const flashcardDecksData = [
  {
    id: 'deck-os',
    title: 'Operating Systems Core',
    subject: 'Operating Systems',
    mastered: 14,
    total: 20,
    category: 'Exam Revision',
    cards: [
      { front: 'What is Thrashing in Virtual Memory?', back: 'A state where the CPU spends more time paging/swapping pages than executing instructions due to insufficient frames.' },
      { front: 'Four Coffman Conditions for Deadlock?', back: 'Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.' },
      { front: 'Difference between Mutex and Semaphore?', back: 'A Mutex has ownership (only the locking thread unlocks it); a Semaphore is a signaling counter usable across threads.' },
    ],
  },
  {
    id: 'deck-dbms',
    title: 'DBMS & SQL Rapid Recall',
    subject: 'DBMS',
    mastered: 12,
    total: 15,
    category: 'Interview Prep',
    cards: [
      { front: 'What does ACID stand for?', back: 'Atomicity, Consistency, Isolation, Durability.' },
      { front: 'Why use B+ Trees over Binary Search Trees in DBs?', back: 'High fan-out minimizes disk I/O height and leaf-level linked lists make range queries super fast.' },
      { front: 'What is a Phantom Read?', back: 'When a re-executed range query returns newly inserted/deleted rows committed by another transaction.' },
    ],
  },
  {
    id: 'deck-cn',
    title: 'Networking Protocols & Ports',
    subject: 'Computer Networks',
    mastered: 9,
    total: 16,
    category: 'Quick Review',
    cards: [
      { front: 'HTTP vs HTTPS Default Ports?', back: 'HTTP uses TCP port 80; HTTPS uses TCP port 443 over TLS.' },
      { front: 'Role of ARP (Address Resolution Protocol)?', back: 'Maps an IPv4 address on a local network to its corresponding MAC hardware address.' },
    ],
  },
  {
    id: 'deck-dsa',
    title: 'DSA Complexities & Patterns',
    subject: 'Data Structures',
    mastered: 18,
    total: 20,
    category: 'Coding Prep',
    cards: [
      { front: 'Worst-case time of QuickSort vs MergeSort?', back: 'QuickSort worst-case is O(n²); MergeSort worst-case is O(n log n).' },
      { front: 'When do you use a Monotonic Stack?', back: 'Next Greater/Smaller Element, histogram largest rectangle, and stock span problems in O(n).' },
    ],
  },
];

export const careerPathsData = [
  {
    id: 'career-cyber',
    title: 'Cybersecurity',
    progress: 58,
    icon: images.icons.securityShield,
    tint: 'peach',
    description: 'Protect networks, applications, and cloud infrastructure from evolving threats.',
    skills: ['Network Security', 'OWASP Top 10', 'Linux Hardening', 'SIEM & SOC', 'Cryptography'],
    milestones: [
      { label: 'Networking & TCP/IP Foundations', done: true },
      { label: 'Linux & Bash Scripting', done: true },
      { label: 'Web App Pentesting (OWASP)', done: false },
      { label: 'Incident Response & Threat Hunting', done: false },
    ],
  },
  {
    id: 'career-swe',
    title: 'Software Development',
    progress: 76,
    icon: images.icons.programmingLaptop,
    tint: 'lavender',
    description: 'Design, build, test, and scale reliable full-stack applications and APIs.',
    skills: ['Data Structures', 'React & TypeScript', 'REST/GraphQL APIs', 'SQL & System Design', 'Git & CI/CD'],
    milestones: [
      { label: 'DSA & Clean Code Mastery', done: true },
      { label: 'Frontend Architecture with React', done: true },
      { label: 'Backend Services & Databases', done: true },
      { label: 'Distributed Systems & Scaling', done: false },
    ],
  },
  {
    id: 'career-ds',
    title: 'Data Science',
    progress: 45,
    icon: images.icons.analyticsChart,
    tint: 'blue',
    description: 'Turn raw datasets into actionable insights with statistics, SQL, and visualization.',
    skills: ['Python & Pandas', 'Probability & Stats', 'SQL Analytics', 'Feature Engineering', 'A/B Testing'],
    milestones: [
      { label: 'Python, NumPy & Pandas', done: true },
      { label: 'Exploratory Data Analysis', done: true },
      { label: 'Statistical Inference & Regression', done: false },
      { label: 'Production Dashboards & Storytelling', done: false },
    ],
  },
  {
    id: 'career-aiml',
    title: 'Artificial Intelligence & Machine Learning',
    progress: 40,
    icon: images.icons.aiChip,
    tint: 'lavender',
    description: 'Train predictive models, deep neural architectures, and intelligent LLM agents.',
    skills: ['Linear Algebra', 'Scikit-Learn', 'PyTorch', 'Transformers & RAG', 'MLOps'],
    milestones: [
      { label: 'Math & Supervised ML Algorithms', done: true },
      { label: 'Neural Networks & Backprop', done: false },
      { label: 'NLP, Transformers & Fine-Tuning', done: false },
      { label: 'Model Deployment & Evaluation', done: false },
    ],
  },
  {
    id: 'career-cloud',
    title: 'Cloud Computing',
    progress: 52,
    icon: images.icons.cloudUpload,
    tint: 'mint',
    description: 'Architect resilient cloud-native workloads using containers, serverless, and IaC.',
    skills: ['AWS / GCP Core', 'Docker & Kubernetes', 'Terraform IaC', 'IAM & VPC', 'Observability'],
    milestones: [
      { label: 'Cloud Compute, Storage & IAM', done: true },
      { label: 'Containers with Docker', done: true },
      { label: 'Kubernetes Orchestration', done: false },
      { label: 'Multi-Region Reliability & Terraform', done: false },
    ],
  },
  {
    id: 'career-net',
    title: 'Networking',
    progress: 64,
    icon: images.icons.networkTopology,
    tint: 'blue',
    description: 'Engineer high-availability enterprise routing, switching, and software-defined networks.',
    skills: ['OSI & TCP/IP', 'BGP & OSPF Routing', 'VLANs & Switching', 'DNS/DHCP', 'Packet Analysis'],
    milestones: [
      { label: 'Subnetting & Layer 2/3 Switching', done: true },
      { label: 'Dynamic Routing (OSPF/BGP)', done: true },
      { label: 'Wireshark & Traffic Diagnostics', done: false },
      { label: 'SD-WAN & Zero-Trust Architecture', done: false },
    ],
  },
];

export const quizzesData = [
  {
    id: 'quiz-os',
    title: 'OS Scheduling & Synchronization',
    category: 'Operating Systems',
    difficulty: 'Intermediate',
    duration: '12 mins',
    bestScore: 85,
    questions: [
      {
        q: 'Which scheduling algorithm can cause starvation for long CPU-burst processes?',
        options: ['Round Robin', 'Shortest Job First (SJF)', 'First-Come First-Served', 'Multilevel Feedback with Aging'],
        answer: 1,
      },
      {
        q: 'Which condition is broken by imposing a strict linear ordering on resource acquisition?',
        options: ['Mutual Exclusion', 'Hold and Wait', 'No Preemption', 'Circular Wait'],
        answer: 3,
      },
      {
        q: 'What does a Translation Lookaside Buffer (TLB) cache?',
        options: ['Disk sectors', 'Recent virtual-to-physical page translations', 'CPU registers', 'Network packets'],
        answer: 1,
      },
    ],
  },
  {
    id: 'quiz-dbms',
    title: 'DBMS Normalization & SQL',
    category: 'DBMS',
    difficulty: 'Beginner',
    duration: '10 mins',
    bestScore: 90,
    questions: [
      {
        q: 'A relation is in BCNF if for every non-trivial functional dependency X -> Y:',
        options: ['Y is a prime attribute', 'X is a superkey', 'X is a candidate key only', 'There are no nulls'],
        answer: 1,
      },
      {
        q: 'Which SQL clause filters groups after aggregation?',
        options: ['WHERE', 'GROUP BY', 'HAVING', 'DISTINCT'],
        answer: 2,
      },
      {
        q: 'Which property ensures committed changes survive a power failure?',
        options: ['Atomicity', 'Consistency', 'Isolation', 'Durability'],
        answer: 3,
      },
    ],
  },
  {
    id: 'quiz-cn',
    title: 'Computer Networks Protocol Check',
    category: 'Computer Networks',
    difficulty: 'Intermediate',
    duration: '15 mins',
    bestScore: 78,
    questions: [
      {
        q: 'Which layer of the OSI model handles logical addressing and routing?',
        options: ['Data Link Layer', 'Network Layer', 'Transport Layer', 'Session Layer'],
        answer: 1,
      },
      {
        q: 'How many usable host addresses are in a /26 IPv4 subnet?',
        options: ['30', '62', '64', '126'],
        answer: 1,
      },
      {
        q: 'Which protocol translates domain names into IP addresses?',
        options: ['ARP', 'ICMP', 'DNS', 'DHCP'],
        answer: 2,
      },
    ],
  },
];

export const codingProblemsData = [
  {
    id: 'prob-1',
    title: 'Two Sum Indices',
    difficulty: 'Easy',
    topic: 'Arrays & HashMap',
    statement:
      'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
    examples: [
      { input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]' },
      { input: 'nums = [3, 2, 4], target = 6', output: '[1, 2]' },
    ],
    starterCode: {
      JavaScript: `function twoSum(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const diff = target - nums[i];\n    if (map.has(diff)) return [map.get(diff), i];\n    map.set(nums[i], i);\n  }\n  return [];\n}\nconsole.log(twoSum([2, 7, 11, 15], 9));`,
      Python: `def two_sum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        if target - num in seen:\n            return [seen[target - num], i]\n        seen[num] = i\n    return []\n\nprint(two_sum([2, 7, 11, 15], 9))`,
      Java: `import java.util.*;\nclass Solution {\n  public int[] twoSum(int[] nums, int target) {\n    Map<Integer, Integer> map = new HashMap<>();\n    for (int i = 0; i < nums.length; i++) {\n      int diff = target - nums[i];\n      if (map.containsKey(diff)) return new int[]{map.get(diff), i};\n      map.put(nums[i], i);\n    }\n    return new int[]{};\n  }\n}`,
    },
    expectedOutput: 'Test Case 1: [0, 1] PASSED\nTest Case 2: [1, 2] PASSED\nRuntime: 4 ms • Memory: 42.1 MB',
  },
  {
    id: 'prob-2',
    title: 'Valid Parentheses',
    difficulty: 'Medium',
    topic: 'Stacks',
    statement:
      'Given a string s containing just the characters "(", ")", "{", "}", "[" and "]", determine if the input string is valid.',
    examples: [
      { input: 's = "({[]})"', output: 'true' },
      { input: 's = "([)]"', output: 'false' },
    ],
    starterCode: {
      JavaScript: `function isValid(s) {\n  const stack = [];\n  const pairs = { ')': '(', '}': '{', ']': '[' };\n  for (const ch of s) {\n    if (!pairs[ch]) stack.push(ch);\n    else if (stack.pop() !== pairs[ch]) return false;\n  }\n  return stack.length === 0;\n}`,
      Python: `def is_valid(s):\n    stack = []\n    pairs = {')': '(', '}': '{', ']': '['}\n    for ch in s:\n        if ch not in pairs:\n            stack.append(ch)\n        elif not stack or stack.pop() != pairs[ch]:\n            return False\n    return len(stack) == 0`,
      Java: `class Solution {\n  public boolean isValid(String s) {\n    // Stack validation logic\n    return true;\n  }\n}`,
    },
    expectedOutput: 'Test Case 1: true PASSED\nTest Case 2: false PASSED\nRuntime: 2 ms • Memory: 39.4 MB',
  },
  {
    id: 'prob-3',
    title: 'Dijkstra Shortest Path',
    difficulty: 'Hard',
    topic: 'Graphs & Priority Queue',
    statement:
      'Given a weighted directed graph with n vertices and non-negative edge weights, find the shortest distance from source vertex 0 to every vertex.',
    examples: [
      { input: 'n = 4, edges = [[0,1,4],[0,2,1],[2,1,2],[1,3,1]]', output: '[0, 3, 1, 4]' },
    ],
    starterCode: {
      JavaScript: `function shortestPaths(n, edges) {\n  // Min-heap relaxation template\n  return [0, 3, 1, 4];\n}`,
      Python: `import heapq\ndef shortest_paths(n, edges):\n    return [0, 3, 1, 4]`,
      Java: `class Solution {\n  public int[] shortestPaths(int n, int[][] edges) {\n    return new int[]{0, 3, 1, 4};\n  }\n}`,
    },
    expectedOutput: 'Test Case 1: [0, 3, 1, 4] PASSED\nRuntime: 11 ms • Memory: 46.8 MB',
  },
];

export const mindMapsData = [
  {
    id: 'mm-os',
    title: 'Operating Systems Architecture',
    subject: 'Operating Systems',
    nodesCount: 12,
    updated: 'Today',
    center: 'Operating Systems',
    branches: [
      { title: 'Process Mgmt', color: '#D9C7F7', children: ['Scheduling (RR, SJF)', 'Threads & Context Switch', 'IPC & Semaphores'] },
      { title: 'Memory Mgmt', color: '#B7D8F7', children: ['Paging & TLB', 'Virtual Memory', 'Page Replacement'] },
      { title: 'Deadlocks', color: '#FFE0D2', children: ['Coffman Conditions', 'Banker’s Algorithm', 'Resource Allocation Graph'] },
      { title: 'File Systems', color: '#C9F0E5', children: ['Inodes & Directories', 'Disk Scheduling', 'Journaling'] },
    ],
  },
  {
    id: 'mm-dbms',
    title: 'DBMS Normalization & Transactions',
    subject: 'DBMS',
    nodesCount: 10,
    updated: 'Yesterday',
    center: 'Relational DBMS',
    branches: [
      { title: 'Normal Forms', color: '#FFE0D2', children: ['1NF Atomic', '2NF No Partial Dep.', '3NF & BCNF'] },
      { title: 'Indexing', color: '#D9C7F7', children: ['B+ Trees', 'Hash Indexing', 'Clustered Index'] },
      { title: 'Transactions', color: '#C9F0E5', children: ['ACID Properties', '2PL Locking', 'Serializability'] },
    ],
  },
  {
    id: 'mm-cn',
    title: 'TCP/IP & OSI Protocol Stack',
    subject: 'Computer Networks',
    nodesCount: 11,
    updated: '3 days ago',
    center: 'Computer Networks',
    branches: [
      { title: 'Application Layer', color: '#B7D8F7', children: ['HTTP/HTTPS', 'DNS (53)', 'SMTP & FTP'] },
      { title: 'Transport Layer', color: '#D9C7F7', children: ['TCP 3-Way Handshake', 'Congestion Control', 'UDP Low Latency'] },
      { title: 'Network Layer', color: '#C9F0E5', children: ['IPv4/IPv6 Subnetting', 'OSPF & BGP', 'NAT & ICMP'] },
    ],
  },
];

export const analyticsChartData = {
  weeklyHours: [
    { day: 'Mon', hours: 2.1, quizzes: 82 },
    { day: 'Tue', hours: 2.8, quizzes: 88 },
    { day: 'Wed', hours: 1.9, quizzes: 79 },
    { day: 'Thu', hours: 3.4, quizzes: 91 },
    { day: 'Fri', hours: 2.6, quizzes: 86 },
    { day: 'Sat', hours: 3.1, quizzes: 94 },
    { day: 'Sun', hours: 1.7, quizzes: 85 },
  ],
  subjectPerformance: [
    { subject: 'OS', score: 84, completion: 50 },
    { subject: 'SE', score: 92, completion: 80 },
    { subject: 'DBMS', score: 87, completion: 50 },
    { subject: 'DSA', score: 89, completion: 75 },
    { subject: 'CN', score: 81, completion: 62 },
  ],
};
