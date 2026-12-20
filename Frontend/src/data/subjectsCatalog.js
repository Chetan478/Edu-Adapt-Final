import { images } from '../assets/images';

export const coreSubjectSlugs = ['java', 'dbms', 'computer-networks', 'software-engineering'];
export const extraCurriculumSlugs = ['python', 'aws', 'git'];

export const subjectsCatalog = [
  {
    slug: 'java',
    name: 'Java',
    shortName: 'JAVA',
    group: 'core',
    currentTopic: 'Collections, Streams & Multithreading',
    lessonsCompleted: 8,
    totalLessons: 14,
    progress: 57,
    color: '#FFE0D2',
    accentBg: 'rgba(255, 224, 210, 0.45)',
    icon: images.icons.codeFile,
    doodle: images.icons.programmingLaptop,
    instructor: 'Prof. Arjun Verma',
    hoursLeft: '4.2 hrs left',
    syllabusUnits: [
      {
        unit: 'Unit 1',
        title: 'Java Fundamentals & OOP',
        topics: [
          { id: 'java-1-1', name: 'JVM, JRE & JDK Architecture', done: true },
          { id: 'java-1-2', name: 'Classes, Objects & Constructors', done: true },
          { id: 'java-1-3', name: 'Inheritance, Polymorphism & Abstraction', done: true },
          { id: 'java-1-4', name: 'Interfaces vs Abstract Classes', done: true },
        ],
      },
      {
        unit: 'Unit 2',
        title: 'Exception Handling & Generics',
        topics: [
          { id: 'java-2-1', name: 'Checked vs Unchecked Exceptions', done: true },
          { id: 'java-2-2', name: 'Try-with-Resources & Custom Exceptions', done: true },
          { id: 'java-2-3', name: 'Generic Classes, Methods & Wildcards', done: false },
        ],
      },
      {
        unit: 'Unit 3',
        title: 'Collections Framework & Streams',
        topics: [
          { id: 'java-3-1', name: 'List, Set, Map & Queue Internals', done: true },
          { id: 'java-3-2', name: 'HashMap Collision Handling & equals/hashCode', done: true },
          { id: 'java-3-3', name: 'Lambdas & Functional Interfaces', done: false },
          { id: 'java-3-4', name: 'Stream API: map, filter, reduce, collect', done: false },
        ],
      },
      {
        unit: 'Unit 4',
        title: 'Multithreading & Concurrency',
        topics: [
          { id: 'java-4-1', name: 'Thread Lifecycle & Runnable', done: false },
          { id: 'java-4-2', name: 'Synchronized, Locks & Volatile', done: false },
          { id: 'java-4-3', name: 'ExecutorService & CompletableFuture', done: false },
        ],
      },
    ],
    learnModules: [
      {
        title: 'JVM Memory Model: Heap vs Stack',
        topic: 'JVM, JRE & JDK Architecture',
        level: 'Beginner',
        duration: '20 min',
        summary: 'Understand method stack frames, object heap allocation, garbage collection roots, and the metaspace.',
      },
      {
        title: 'HashMap Internals & Contract',
        topic: 'Collections Framework & Streams',
        level: 'Intermediate',
        duration: '30 min',
        summary: 'Learn bucket hashing, treeification at threshold 8, load factor resizing, and why hashCode must match equals.',
      },
      {
        title: 'Concurrency with ExecutorService',
        topic: 'Multithreading & Concurrency',
        level: 'Advanced',
        duration: '35 min',
        summary: 'Replace manual Thread creation with thread pools, Callable futures, and non-blocking pipelines.',
      },
    ],
    quizzes: [
      {
        id: 'java-oop-basics',
        title: 'Java OOP & JVM Foundations',
        topic: 'Java Fundamentals & OOP',
        difficulty: 'Beginner',
        duration: '8 min',
        questions: [
          { q: 'Which component executes compiled Java bytecode (.class)?', options: ['JDK', 'JVM', 'javac', 'Maven'], answer: 1 },
          { q: 'Which keyword prevents a class from being subclassed?', options: ['static', 'private', 'final', 'abstract'], answer: 2 },
          { q: 'Where are Java objects allocated at runtime?', options: ['Stack', 'Heap', 'CPU Register', 'Program Counter'], answer: 1 },
        ],
      },
      {
        id: 'java-collections-streams',
        title: 'Collections & HashMap Deep Dive',
        topic: 'Collections Framework & Streams',
        difficulty: 'Intermediate',
        duration: '10 min',
        questions: [
          { q: 'If two objects are equal according to equals(), their hashCode() values must be:', options: ['Different', 'Equal', 'Negative', 'Zero'], answer: 1 },
          { q: 'Which Collection guarantees insertion order and unique elements?', options: ['HashSet', 'TreeSet', 'LinkedHashSet', 'ArrayList'], answer: 2 },
          { q: 'What is the default load factor of HashMap in Java?', options: ['0.5', '0.75', '1.0', '0.25'], answer: 1 },
        ],
      },
      {
        id: 'java-concurrency',
        title: 'Threads & Concurrency Control',
        topic: 'Multithreading & Concurrency',
        difficulty: 'Advanced',
        duration: '12 min',
        questions: [
          { q: 'What does the volatile keyword guarantee in Java?', options: ['Atomicity of i++', 'Memory visibility across threads', 'Mutual exclusion lock', 'Zero GC pauses'], answer: 1 },
          { q: 'Which method waits for another thread to finish execution?', options: ['wait()', 'yield()', 'join()', 'sleep()'], answer: 2 },
          { q: 'Which interface returns a result from an asynchronous task?', options: ['Runnable', 'Callable', 'Comparator', 'Serializable'], answer: 1 },
        ],
      },
    ],
    revisionPoints: [
      'Overloading is compile-time polymorphism; overriding is runtime polymorphism (dynamic dispatch).',
      'String is immutable (pooled); StringBuilder is mutable & faster; StringBuffer is synchronized.',
      'Always override hashCode() whenever you override equals().',
      'Use try-with-resources for any AutoCloseable stream, reader, or JDBC connection.',
    ],
    formulas: [
      'HashMap Resize Threshold = Capacity × LoadFactor (16 × 0.75 = 12)',
      'ArrayList lookup: O(1) | HashMap avg lookup: O(1) | TreeMap lookup: O(log n)',
    ],
  },
  {
    slug: 'dbms',
    name: 'DBMS',
    shortName: 'DBMS',
    group: 'core',
    currentTopic: 'Normalization & B+ Trees',
    lessonsCompleted: 7,
    totalLessons: 14,
    progress: 50,
    color: '#D9C7F7',
    accentBg: 'rgba(217, 199, 247, 0.35)',
    icon: images.icons.database,
    doodle: images.icons.database,
    instructor: 'Dr. Sneha Kulkarni',
    hoursLeft: '5.2 hrs left',
    syllabusUnits: [
      {
        unit: 'Unit 1',
        title: 'ER Modeling & Relational Algebra',
        topics: [
          { id: 'dbms-1-1', name: 'ER Diagrams, Weak Entities & Cardinality', done: true },
          { id: 'dbms-1-2', name: 'Keys: Super, Candidate, Primary & Foreign', done: true },
          { id: 'dbms-1-3', name: 'Selection, Projection, Join & Division', done: true },
        ],
      },
      {
        unit: 'Unit 2',
        title: 'SQL & Query Processing',
        topics: [
          { id: 'dbms-2-1', name: 'DDL, DML, DCL & TCL Commands', done: true },
          { id: 'dbms-2-2', name: 'JOINs, Subqueries & GROUP BY / HAVING', done: true },
          { id: 'dbms-2-3', name: 'Views, Triggers & Stored Procedures', done: false },
        ],
      },
      {
        unit: 'Unit 3',
        title: 'Normalization & Indexing',
        topics: [
          { id: 'dbms-3-1', name: 'Functional Dependencies & Closure', done: true },
          { id: 'dbms-3-2', name: '1NF, 2NF, 3NF & BCNF Decomposition', done: true },
          { id: 'dbms-3-3', name: 'B+ Trees & Hash Indexing', done: false },
        ],
      },
      {
        unit: 'Unit 4',
        title: 'Transactions & Concurrency Control',
        topics: [
          { id: 'dbms-4-1', name: 'ACID Properties & Schedules', done: false },
          { id: 'dbms-4-2', name: 'Conflict Serializability & Precedence Graph', done: false },
          { id: 'dbms-4-3', name: 'Two-Phase Locking (2PL) & Recovery Logs', done: false },
        ],
      },
    ],
    learnModules: [
      {
        title: '3NF vs BCNF with Worked Examples',
        topic: 'Normalization & Indexing',
        level: 'Intermediate',
        duration: '28 min',
        summary: 'Spot partial and transitive dependencies, verify lossless joins, and check dependency preservation.',
      },
      {
        title: 'Why B+ Trees Power SQL Indexes',
        topic: 'Normalization & Indexing',
        level: 'Intermediate',
        duration: '25 min',
        summary: 'Understand high fan-out block storage and linked leaf pointers for fast range scans.',
      },
      {
        title: 'ACID & Transaction Isolation Levels',
        topic: 'Transactions & Concurrency Control',
        level: 'Advanced',
        duration: '32 min',
        summary: 'Prevent dirty reads, non-repeatable reads, and phantom reads across concurrent schedules.',
      },
    ],
    quizzes: [
      {
        id: 'dbms-sql-basics',
        title: 'SQL Queries & Aggregation',
        topic: 'SQL & Query Processing',
        difficulty: 'Beginner',
        duration: '8 min',
        questions: [
          { q: 'Which SQL clause filters groups after aggregation?', options: ['WHERE', 'GROUP BY', 'HAVING', 'DISTINCT'], answer: 2 },
          { q: 'Which JOIN returns all rows from the left table and matched rows from the right?', options: ['INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'CROSS JOIN'], answer: 1 },
          { q: 'Which property ensures committed changes survive a crash?', options: ['Atomicity', 'Consistency', 'Isolation', 'Durability'], answer: 3 },
        ],
      },
      {
        id: 'dbms-normalization',
        title: 'Normalization: 1NF to BCNF',
        topic: 'Normalization & Indexing',
        difficulty: 'Intermediate',
        duration: '10 min',
        questions: [
          { q: 'A table is in BCNF if for every non-trivial FD X -> Y:', options: ['Y is a prime attribute', 'X is a superkey', 'X is a single column', 'There are no NULLs'], answer: 1 },
          { q: 'Which normal form removes partial dependencies on a composite key?', options: ['1NF', '2NF', '3NF', '4NF'], answer: 1 },
          { q: 'Which decomposition guarantees lossless join AND dependency preservation?', options: ['Always BCNF', 'Always 3NF', 'Only 2NF', 'None'], answer: 1 },
        ],
      },
      {
        id: 'dbms-transactions',
        title: 'Concurrency & Serializability',
        topic: 'Transactions & Concurrency Control',
        difficulty: 'Advanced',
        duration: '12 min',
        questions: [
          { q: 'A schedule is conflict serializable if its precedence graph is:', options: ['Complete', 'Bipartite', 'Acyclic', 'Disconnected'], answer: 2 },
          { q: 'Which anomaly occurs when a re-run range query sees new rows?', options: ['Dirty Read', 'Lost Update', 'Phantom Read', 'Deadlock'], answer: 2 },
          { q: 'Strict 2PL guarantees schedules are:', options: ['Cascadeless & recoverable', 'Lock-free', 'Unserializable', 'Wait-free'], answer: 0 },
        ],
      },
    ],
    revisionPoints: [
      '1NF: Atomic values; 2NF: No partial FD; 3NF: No transitive FD; BCNF: Every determinant is a superkey.',
      'WHERE filters rows before grouping; HAVING filters groups after aggregation.',
      'B+ Trees keep data pointers only at leaves, linked sequentially for O(log n + k) range queries.',
      'Cycle in a precedence graph means the schedule is NOT conflict serializable.',
    ],
    formulas: [
      'Max Superkeys (n attrs, 1 candidate key of size k) = 2^(n - k)',
      'B+ Tree Order p: p·P_block + (p - 1)·K <= B',
    ],
  },
  {
    slug: 'computer-networks',
    name: 'Computer Networks',
    shortName: 'CN',
    group: 'core',
    currentTopic: 'TCP/IP Congestion Control',
    lessonsCompleted: 5,
    totalLessons: 8,
    progress: 62,
    color: '#B7D8F7',
    accentBg: 'rgba(183, 216, 247, 0.45)',
    icon: images.icons.networkTopology,
    doodle: images.icons.networkTopology,
    instructor: 'Dr. Meera Iyer',
    hoursLeft: '2.1 hrs left',
    syllabusUnits: [
      {
        unit: 'Unit 1',
        title: 'OSI & TCP/IP Reference Models',
        topics: [
          { id: 'cn-1-1', name: 'Layered Architecture & Encapsulation', done: true },
          { id: 'cn-1-2', name: 'MAC Addressing, CSMA/CD & Ethernet', done: true },
        ],
      },
      {
        unit: 'Unit 2',
        title: 'Network Layer & IP Subnetting',
        topics: [
          { id: 'cn-2-1', name: 'IPv4/IPv6 Headers & CIDR Subnetting', done: true },
          { id: 'cn-2-2', name: 'ARP, ICMP, NAT & DHCP', done: true },
          { id: 'cn-2-3', name: 'Routing: OSPF, RIP & BGP', done: false },
        ],
      },
      {
        unit: 'Unit 3',
        title: 'Transport & Application Layers',
        topics: [
          { id: 'cn-3-1', name: 'TCP 3-Way Handshake vs UDP', done: true },
          { id: 'cn-3-2', name: 'Flow & Congestion Control (AIMD)', done: false },
          { id: 'cn-3-3', name: 'HTTP/HTTPS, DNS, SMTP & TLS', done: false },
        ],
      },
    ],
    learnModules: [
      {
        title: 'CIDR Subnetting Step-by-Step',
        topic: 'Network Layer & IP Subnetting',
        level: 'Beginner',
        duration: '22 min',
        summary: 'Compute network ID, broadcast ID, usable host ranges, and VLSM allocations effortlessly.',
      },
      {
        title: 'TCP Handshake, Flow & Congestion Control',
        topic: 'Transport & Application Layers',
        level: 'Intermediate',
        duration: '30 min',
        summary: 'Compare rwnd vs cwnd, slow start exponential growth, and fast retransmit on 3 duplicate ACKs.',
      },
    ],
    quizzes: [
      {
        id: 'cn-osi-ip',
        title: 'OSI Model & Subnetting',
        topic: 'Network Layer & IP Subnetting',
        difficulty: 'Beginner',
        duration: '8 min',
        questions: [
          { q: 'Which OSI layer handles logical addressing and routing?', options: ['Data Link', 'Network', 'Transport', 'Session'], answer: 1 },
          { q: 'How many usable host addresses are in a /26 IPv4 subnet?', options: ['30', '62', '64', '126'], answer: 1 },
          { q: 'Which protocol maps IPv4 addresses to MAC addresses?', options: ['DNS', 'DHCP', 'ARP', 'ICMP'], answer: 2 },
        ],
      },
      {
        id: 'cn-tcp-app',
        title: 'TCP/IP & Application Protocols',
        topic: 'Transport & Application Layers',
        difficulty: 'Intermediate',
        duration: '10 min',
        questions: [
          { q: 'What is the default TCP port for HTTPS?', options: ['80', '53', '443', '22'], answer: 2 },
          { q: 'What triggers TCP Fast Retransmit?', options: ['Timeout only', '3 duplicate ACKs', 'FIN packet', 'SYN flood'], answer: 1 },
          { q: 'Which routing protocol is used between Autonomous Systems?', options: ['RIP', 'OSPF', 'BGP', 'ARP'], answer: 2 },
        ],
      },
    ],
    revisionPoints: [
      'TCP 3-way handshake: SYN → SYN-ACK → ACK. Teardown: FIN/ACK exchange.',
      'Common ports: SSH 22, DNS 53, HTTP 80, HTTPS 443, SMTP 25/587.',
      'OSPF uses link-state (Dijkstra); RIP uses distance vector (Bellman-Ford); BGP uses path vector.',
    ],
    formulas: [
      'Usable IPv4 Hosts = 2^(32 - prefix) - 2',
      'Bandwidth-Delay Product = Bandwidth × RTT',
      'Stop-and-Wait Efficiency = 1 / (1 + 2a)',
    ],
  },
  {
    slug: 'software-engineering',
    name: 'Software Engineering',
    shortName: 'SE',
    group: 'core',
    currentTopic: 'Agile Sprint & UML Modeling',
    lessonsCompleted: 8,
    totalLessons: 10,
    progress: 80,
    color: '#C9F0E5',
    accentBg: 'rgba(201, 240, 229, 0.45)',
    icon: images.icons.desktopMonitor,
    doodle: images.doodles.presentationBoard,
    instructor: 'Prof. Rohan Mehta',
    hoursLeft: '1.8 hrs left',
    syllabusUnits: [
      {
        unit: 'Unit 1',
        title: 'SDLC & Agile Methodologies',
        topics: [
          { id: 'se-1-1', name: 'Waterfall, Incremental, Spiral & V-Model', done: true },
          { id: 'se-1-2', name: 'Scrum Roles, Ceremonies & Artifacts', done: true },
          { id: 'se-1-3', name: 'Kanban WIP Limits & Velocity', done: true },
        ],
      },
      {
        unit: 'Unit 2',
        title: 'Requirements & UML Design',
        topics: [
          { id: 'se-2-1', name: 'Functional vs Non-Functional Requirements & SRS', done: true },
          { id: 'se-2-2', name: 'Use Case, Class & Sequence Diagrams', done: true },
          { id: 'se-2-3', name: 'Cohesion, Coupling & SOLID Principles', done: true },
        ],
      },
      {
        unit: 'Unit 3',
        title: 'Testing, QA & Maintenance',
        topics: [
          { id: 'se-3-1', name: 'Black-Box vs White-Box Testing', done: true },
          { id: 'se-3-2', name: 'Unit, Integration, System & Regression Tests', done: true },
          { id: 'se-3-3', name: 'Cyclomatic Complexity & Code Coverage', done: false },
          { id: 'se-3-4', name: 'CI/CD Pipelines & Technical Debt', done: false },
        ],
      },
    ],
    learnModules: [
      {
        title: 'SOLID Design Principles in Practice',
        topic: 'Requirements & UML Design',
        level: 'Intermediate',
        duration: '24 min',
        summary: 'Apply Single Responsibility, Open/Closed, Liskov, Interface Segregation, and Dependency Inversion.',
      },
      {
        title: 'Black-Box vs White-Box Testing Strategies',
        topic: 'Testing, QA & Maintenance',
        level: 'Beginner',
        duration: '20 min',
        summary: 'Use equivalence partitioning, boundary value analysis, and basis path testing effectively.',
      },
    ],
    quizzes: [
      {
        id: 'se-agile-sdlc',
        title: 'SDLC & Agile Scrum Essentials',
        topic: 'SDLC & Agile Methodologies',
        difficulty: 'Beginner',
        duration: '8 min',
        questions: [
          { q: 'Which SDLC model explicitly centers on iterative risk analysis?', options: ['Waterfall', 'Spiral', 'Big Bang', 'V-Model'], answer: 1 },
          { q: 'Who owns and prioritizes the Product Backlog in Scrum?', options: ['Scrum Master', 'Product Owner', 'QA Lead', 'DevOps Engineer'], answer: 1 },
          { q: 'Ideal software architecture aims for:', options: ['High coupling, low cohesion', 'Low coupling, high cohesion', 'High coupling, high cohesion', 'Zero abstraction'], answer: 1 },
        ],
      },
      {
        id: 'se-testing',
        title: 'Testing & Cyclomatic Complexity',
        topic: 'Testing, QA & Maintenance',
        difficulty: 'Intermediate',
        duration: '10 min',
        questions: [
          { q: 'For a CFG with E=10 edges, N=8 nodes, P=1 component, cyclomatic complexity V(G) is:', options: ['2', '3', '4', '5'], answer: 2 },
          { q: 'Which testing checks behavior without inspecting internal code?', options: ['White-box', 'Black-box', 'Unit mutation', 'Branch coverage'], answer: 1 },
          { q: 'Testing run after code changes to ensure existing features still work:', options: ['Smoke', 'Regression', 'Alpha', 'Stress'], answer: 1 },
        ],
      },
    ],
    revisionPoints: [
      'Always aim for HIGH cohesion and LOW coupling.',
      'Good SRS is complete, unambiguous, verifiable, consistent, and traceable.',
      'V(G) = E - N + 2P gives the minimum number of independent test paths.',
    ],
    formulas: [
      'Cyclomatic Complexity: V(G) = E - N + 2P  or  P_decisions + 1',
      'COCOMO Basic Effort: E = a × (KLOC)^b',
    ],
  },
  // EXTRA-CURRICULUM
  {
    slug: 'python',
    name: 'Python',
    shortName: 'PY',
    group: 'extra',
    currentTopic: 'Generators, Decorators & AsyncIO',
    lessonsCompleted: 5,
    totalLessons: 10,
    progress: 50,
    color: '#B7D8F7',
    accentBg: 'rgba(183, 216, 247, 0.45)',
    icon: images.icons.programmingLaptop,
    doodle: images.icons.codeFile,
    instructor: 'EduAdapt Track',
    hoursLeft: '3.0 hrs left',
    syllabusUnits: [
      {
        unit: 'Unit 1',
        title: 'Core Python & Data Structures',
        topics: [
          { id: 'py-1-1', name: 'Lists, Tuples, Sets & Dictionaries', done: true },
          { id: 'py-1-2', name: 'Comprehensions & Slicing', done: true },
          { id: 'py-1-3', name: 'Functions, *args, **kwargs & Closures', done: true },
        ],
      },
      {
        unit: 'Unit 2',
        title: 'Pythonic Patterns & Async',
        topics: [
          { id: 'py-2-1', name: 'Decorators & Context Managers', done: true },
          { id: 'py-2-2', name: 'Iterators, Generators & yield', done: true },
          { id: 'py-2-3', name: 'Async/Await & Concurrency', done: false },
        ],
      },
    ],
    learnModules: [
      {
        title: 'Generators & Lazy Evaluation',
        topic: 'Pythonic Patterns & Async',
        level: 'Intermediate',
        duration: '20 min',
        summary: 'Process large streams in O(1) memory with yield expressions and generator pipelines.',
      },
    ],
    quizzes: [
      {
        id: 'py-core',
        title: 'Python Data Structures & Idioms',
        topic: 'Core Python & Data Structures',
        difficulty: 'Beginner',
        duration: '8 min',
        questions: [
          { q: 'Which Python built-in type is immutable?', options: ['list', 'dict', 'set', 'tuple'], answer: 3 },
          { q: 'What keyword turns a function into a generator?', options: ['return', 'yield', 'async', 'lambda'], answer: 1 },
        ],
      },
    ],
    revisionPoints: [
      'Lists are mutable; tuples are immutable and hashable (when elements are hashable).',
      'Use `with open(...)` context managers to close resources automatically.',
    ],
    formulas: ['dict / set average lookup: O(1) | list insert(0, x): O(n)'],
  },
  {
    slug: 'aws',
    name: 'AWS',
    shortName: 'AWS',
    group: 'extra',
    currentTopic: 'IAM, EC2, S3 & VPC Basics',
    lessonsCompleted: 4,
    totalLessons: 10,
    progress: 40,
    color: '#FFE0D2',
    accentBg: 'rgba(255, 224, 210, 0.45)',
    icon: images.icons.cloudUpload,
    doodle: images.icons.securityShield,
    instructor: 'EduAdapt Cloud Track',
    hoursLeft: '3.8 hrs left',
    syllabusUnits: [
      {
        unit: 'Unit 1',
        title: 'IAM & Core Compute',
        topics: [
          { id: 'aws-1-1', name: 'IAM Users, Roles, Policies & Least Privilege', done: true },
          { id: 'aws-1-2', name: 'EC2 Instance Types, Security Groups & AMIs', done: true },
          { id: 'aws-1-3', name: 'Serverless with AWS Lambda & API Gateway', done: false },
        ],
      },
      {
        unit: 'Unit 2',
        title: 'Storage, Networking & Databases',
        topics: [
          { id: 'aws-2-1', name: 'S3 Storage Classes & Bucket Policies', done: true },
          { id: 'aws-2-2', name: 'VPC, Subnets, Route Tables & NAT Gateways', done: true },
          { id: 'aws-2-3', name: 'RDS, DynamoDB & CloudFront CDN', done: false },
        ],
      },
    ],
    learnModules: [
      {
        title: 'IAM Least-Privilege & Roles',
        topic: 'IAM & Core Compute',
        level: 'Beginner',
        duration: '22 min',
        summary: 'Attach scoped IAM roles to compute services instead of storing long-lived access keys.',
      },
    ],
    quizzes: [
      {
        id: 'aws-core',
        title: 'AWS Cloud Practitioner Check',
        topic: 'IAM & Core Compute',
        difficulty: 'Beginner',
        duration: '8 min',
        questions: [
          { q: 'Which AWS service provides scalable object storage?', options: ['EBS', 'S3', 'EFS', 'RDS'], answer: 1 },
          { q: 'Security Groups in AWS operate at which level?', options: ['Subnet (stateless)', 'Instance (stateful)', 'Account', 'Region'], answer: 1 },
        ],
      },
    ],
    revisionPoints: [
      'Security Groups are stateful (instance level); NACLs are stateless (subnet level).',
      'Always enable MFA on the root account and use IAM Roles for EC2/Lambda.',
    ],
    formulas: ['S3 Standard Durability: 99.999999999% (11 nines)'],
  },
  {
    slug: 'git',
    name: 'Git',
    shortName: 'GIT',
    group: 'extra',
    currentTopic: 'Branching, Rebasing & Recovery',
    lessonsCompleted: 6,
    totalLessons: 8,
    progress: 75,
    color: '#C9F0E5',
    accentBg: 'rgba(201, 240, 229, 0.45)',
    icon: images.icons.settingsGears,
    doodle: images.icons.codeFile,
    instructor: 'EduAdapt DevOps Track',
    hoursLeft: '1.1 hrs left',
    syllabusUnits: [
      {
        unit: 'Unit 1',
        title: 'Git Fundamentals',
        topics: [
          { id: 'git-1-1', name: 'Working Tree, Staging Area & Repository', done: true },
          { id: 'git-1-2', name: 'Branches, Merging & Conflict Resolution', done: true },
          { id: 'git-1-3', name: 'Remote Workflows: fetch, pull & push', done: true },
        ],
      },
      {
        unit: 'Unit 2',
        title: 'Advanced History & Recovery',
        topics: [
          { id: 'git-2-1', name: 'Rebase vs Merge & Interactive Rebase', done: true },
          { id: 'git-2-2', name: 'Cherry-pick, Stash & Revert vs Reset', done: true },
          { id: 'git-2-3', name: 'Reflog & Recovering Lost Commits', done: false },
        ],
      },
    ],
    learnModules: [
      {
        title: 'Merge vs Rebase Safely',
        topic: 'Advanced History & Recovery',
        level: 'Intermediate',
        duration: '18 min',
        summary: 'Keep feature branches clean without rewriting shared public branch history.',
      },
    ],
    quizzes: [
      {
        id: 'git-workflows',
        title: 'Git Commands & Recovery',
        topic: 'Advanced History & Recovery',
        difficulty: 'Beginner',
        duration: '6 min',
        questions: [
          { q: 'Which command safely undoes a commit on a shared branch by creating a new commit?', options: ['git reset --hard', 'git revert', 'git clean -fd', 'git rebase'], answer: 1 },
          { q: 'Which command helps locate detached or previously reset commits locally?', options: ['git reflog', 'git blame', 'git tag', 'git archive'], answer: 0 },
        ],
      },
    ],
    revisionPoints: [
      'Never rebase commits that have already been pushed to a shared main branch.',
      'Use `git revert` for public history; `git reset` for local unpushed commits.',
    ],
    formulas: ['git fetch = download only | git pull = fetch + merge/rebase'],
  },
];

export const getSubjectBySlug = (slug) =>
  subjectsCatalog.find((s) => s.slug === slug) || null;
