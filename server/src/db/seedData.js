export const initialSiteSettings = {
  company: {
    name: 'Ayush Technologies',
    tagline: 'Innovate. Integrate. Elevate.',
    heroEyebrow: 'Baramunda, Bhubaneswar • IT Training & Internship',
    heroTitleLine1: 'Build Real Engineering',
    heroTitleLine2: 'Skills That Scale.',
    heroSubtitle:
      'Structured classroom and hybrid training in Full Stack, Java, Python, DSA, AI/ML, DBMS, and Android — paired with hands-on internship tracks and a personal student learning workspace.',
    aboutSummary:
      'Founded in 2022 in Baramunda, Bhubaneswar, Ayush Technologies is a software development, IT training, and technology solutions company. Our programs bridge academic fundamentals with modern engineering workflows through mentor-led labs, structured curriculum, and dedicated learning progress tracking.',
    mission:
      'Deliver practical, industry-aligned software education and structured internship mentorship where every learner builds strong technical fundamentals.',
    vision:
      'Make enterprise-grade technical training, modern tooling, and structured learning workspaces accessible to ambitious students across Odisha and beyond.',
    address: 'BDA Market Complex, Block-A, Baramunda, Bhubaneswar, Odisha 751003',
    phone: '+91 99389 14282',
    whatsapp: '919938914282',
    email: 'hr@ayushtechnologies.in',
    hours: 'Mon – Sat, 10:00 AM – 7:00 PM',
    mapsUrl: 'https://maps.app.goo.gl/nV2UCb6P7jcDq5yS7?g_st=ac',
    website: 'https://ayushtechnologies.in/',
    linkedinUrl: 'https://www.linkedin.com/company/ayush-technologies/',
    instagramUrl: 'https://www.instagram.com/ayush_technologies/',
    youtubeUrl: '',
    facebookUrl: '',
  },
  stats: [
    { label: 'Students Trained', value: '500+', note: 'Across training & internship cohorts' },
    { label: 'Founded', value: '2022', note: 'Software & IT Training in Bhubaneswar' },
    { label: 'Tech Experts & Mentors', value: '15+', note: 'Practicing engineers & trainers' },
    { label: 'Core Training Tracks', value: '7+', note: 'Structured, syllabus-driven modules' },
  ],
  trainers: [
    {
      name: 'Ayush Mallick',
      role: 'Founder & Technical Lead',
      experience: '8+ Years Experience',
      focus: 'Software Architecture, System Design & Product Engineering',
    },
    {
      name: 'Dr. B.N. Biswal',
      role: 'Chief Executive Officer',
      experience: '15+ Years Experience',
      focus: 'Academic Strategy, Research Guidance & Technical Mentoring',
    },
    {
      name: 'Jitendra Nial',
      role: 'Software Developer & Trainer',
      experience: '3+ Years Experience',
      focus: 'Full Stack Web Development, Node.js, React & Cloud Workflows',
    },
    {
      name: 'Jamana Rahul',
      role: 'Data Scientist & Mentor',
      experience: '3+ Years Experience',
      focus: 'Python, Data Analytics, Machine Learning & Applied AI',
    },
    {
      name: 'Bhagyabrata Gantayat',
      role: 'Full Stack Developer & Trainer',
      experience: '3+ Years Experience',
      focus: 'MERN Stack, Databases, REST APIs & Frontend Engineering',
    },
  ],
  infrastructure: [
    {
      title: 'Structured Practical Labs',
      description: 'Focused desktop & laptop workstations designed for guided coding sessions, debugging walkthroughs, and live API testing.',
    },
    {
      title: 'Interactive Mentor Sessions',
      description: 'Small-batch classroom and hybrid sessions ensuring individual code reviews, doubt clearing, and conceptual clarity.',
    },
    {
      title: 'Integrated Digital LMS',
      description: 'Every enrolled learner gets personal portal access with subject-wise modules, daily targets, assignments, and progress charts.',
    },
    {
      title: 'Central Baramunda Campus',
      description: 'Conveniently located at BDA Market Complex, Block-A, Baramunda, Bhubaneswar — accessible for students across the city.',
    },
  ],
};

export const initialCourses = [
  {
    slug: 'full-stack-web-development',
    title: 'Full Stack Web Development (MERN)',
    category: 'Full Stack Web Development',
    mode: 'hybrid',
    short_description:
      'Master HTML, CSS, JavaScript, React.js, Node.js, Express.js, and MongoDB/SQL through structured engineering modules.',
    full_description:
      'A comprehensive end-to-end engineering track designed to take you from clean semantic HTML/CSS layouts to full-stack REST APIs, authentication, state management, and database modeling. Includes guided lab sessions, weekly coding tasks, and full LMS access.',
    duration: '16 Weeks',
    level: 'Beginner to Advanced',
    fee_display: 'Contact for Fee Structure',
    highlights: [
      'Responsive UI with React & Tailwind CSS',
      'REST API design with Node.js & Express.js',
      'Database design (MongoDB & Relational SQL)',
      'JWT authentication, validation & deployment',
    ],
    syllabus: [
      { module: 'HTML5 & Modern CSS3', topics: ['Semantic markup', 'Flexbox & CSS Grid', 'Responsive layouts', 'Accessibility basics'] },
      { module: 'JavaScript (ES6+)', topics: ['Scope & closures', 'Promises & async/await', 'DOM & fetch APIs', 'Array methods & modules'] },
      { module: 'React.js Engineering', topics: ['Components & hooks', 'Routing & state architecture', 'Forms & API integration', 'Performance patterns'] },
      { module: 'Node.js & Express.js', topics: ['RESTful API design', 'Middleware & validation', 'Error handling', 'Authentication with JWT'] },
      { module: 'Databases & Deployment', topics: ['MongoDB collections & queries', 'MySQL fundamentals', 'Environment config', 'Production build & hosting'] },
    ],
    is_featured: true,
    is_active: true,
    sort_order: 1,
  },
  {
    slug: 'java-programming',
    title: 'Core & Advanced Java Programming',
    category: 'Java Programming',
    mode: 'offline',
    short_description:
      'Build rock-solid object-oriented programming skills from core Java syntax and collections to JDBC and Spring Boot foundations.',
    full_description:
      'Designed for computer science and engineering students who want deep fluency in Java. You will master OOP principles, exception handling, multithreading, collections, JDBC database connectivity, and clean layered backend design.',
    duration: '12 Weeks',
    level: 'Beginner to Intermediate',
    fee_display: 'Contact for Fee Structure',
    highlights: [
      'Deep OOP & SOLID fundamentals',
      'Collections Framework & Streams API',
      'Exception handling & multithreading',
      'JDBC & backend service architecture',
    ],
    syllabus: [
      { module: 'Java Foundations', topics: ['JVM architecture', 'Data types & control flow', 'Methods & arrays', 'String handling'] },
      { module: 'Object-Oriented Design', topics: ['Classes & constructors', 'Inheritance & polymorphism', 'Interfaces & abstract classes', 'Encapsulation'] },
      { module: 'Collections & Exceptions', topics: ['List, Set, Map internals', 'Generics', 'Checked vs unchecked exceptions', 'Java 8+ lambdas & Streams'] },
      { module: 'Concurrency & I/O', topics: ['Threads & lifecycle', 'Synchronization basics', 'File I/O & serialization'] },
      { module: 'Database & Web Intro', topics: ['JDBC & prepared statements', 'Maven & Git basics', 'Intro to Spring Boot APIs'] },
    ],
    is_featured: true,
    is_active: true,
    sort_order: 2,
  },
  {
    slug: 'python-programming',
    title: 'Python Programming & Automation',
    category: 'Python Programming',
    mode: 'hybrid',
    short_description:
      'Learn clean Python programming, data structures, scripting, OOP, file automation, and API integration from scratch.',
    full_description:
      'Start from core Python fundamentals and progress quickly into practical scripting, data manipulation with NumPy and Pandas, object-oriented architecture, and consuming/building REST APIs.',
    duration: '10 Weeks',
    level: 'Beginner Friendly',
    fee_display: 'Contact for Fee Structure',
    highlights: [
      'Clean Pythonic syntax & problem solving',
      'OOP, modules, virtual environments',
      'File handling, CSV/JSON & automation scripts',
      'Intro to NumPy, Pandas & Flask/FastAPI',
    ],
    syllabus: [
      { module: 'Python Core', topics: ['Variables & data types', 'Loops & conditionals', 'Functions & comprehensions', 'Debugging workflows'] },
      { module: 'Data Structures & OOP', topics: ['Lists, tuples, dicts, sets', 'Classes & inheritance', 'Iterators & generators', 'Error handling'] },
      { module: 'Working with Data & Files', topics: ['Text/CSV/JSON I/O', 'Regular expressions', 'Requests & API parsing', 'Automation scripts'] },
      { module: 'Data Libraries & Web Intro', topics: ['NumPy arrays', 'Pandas DataFrames', 'SQLite/MySQL connector', 'REST API basics'] },
    ],
    is_featured: true,
    is_active: true,
    sort_order: 3,
  },
  {
    slug: 'data-structures-algorithms',
    title: 'Data Structures & Algorithms',
    category: 'Data Structures & Algorithms',
    mode: 'online',
    short_description:
      'Structured problem-solving covering arrays, linked lists, trees, graphs, recursion, and dynamic programming.',
    full_description:
      'Develop strong analytical thinking and algorithmic intuition with a topic-by-topic curriculum. Learn time/space complexity, core linear and non-linear data structures, and systematic pattern recognition through regular practice sheets.',
    duration: '12 Weeks',
    level: 'Intermediate',
    fee_display: 'Contact for Fee Structure',
    highlights: [
      'Big-O time & space complexity mastery',
      'Linear & hierarchical data structures',
      'Graph traversal & shortest path patterns',
      'Recursion, backtracking & dynamic programming',
    ],
    syllabus: [
      { module: 'Complexity & Arrays', topics: ['Big-O analysis', 'Two pointers & sliding window', 'Prefix sums', 'Binary search'] },
      { module: 'Strings, Hashing & Recursion', topics: ['Hash maps & sets', 'Frequency patterns', 'Recursion trees', 'Backtracking intro'] },
      { module: 'Linked Lists, Stacks & Queues', topics: ['Singly & doubly linked lists', 'Fast/slow pointers', 'Monotonic stack', 'Circular queue'] },
      { module: 'Trees & Heaps', topics: ['Binary trees & BST', 'DFS/BFS traversals', 'Priority queues & heaps', 'Tries overview'] },
      { module: 'Graphs & Dynamic Programming', topics: ['Adjacency representations', 'BFS/DFS & topological sort', 'Memoization vs tabulation', 'Classic DP patterns'] },
    ],
    is_featured: true,
    is_active: true,
    sort_order: 4,
  },
  {
    slug: 'artificial-intelligence-machine-learning',
    title: 'Artificial Intelligence & Machine Learning',
    category: 'Artificial Intelligence & Machine Learning',
    mode: 'hybrid',
    short_description:
      'Foundations of data preprocessing, supervised and unsupervised learning, model evaluation, and applied AI concepts.',
    full_description:
      'A practical introduction to modern data science and machine learning. Understand mathematical intuition, feature engineering, scikit-learn pipelines, evaluation metrics, and an introduction to deep learning and generative AI workflows.',
    duration: '14 Weeks',
    level: 'Intermediate',
    fee_display: 'Contact for Fee Structure',
    highlights: [
      'Data cleaning, EDA & visualization',
      'Regression, classification & clustering',
      'Cross-validation & metric tuning',
      'Neural network & GenAI fundamentals',
    ],
    syllabus: [
      { module: 'Python & Math for ML', topics: ['NumPy & Pandas mastery', 'Matplotlib visualization', 'Probability & linear algebra basics'] },
      { module: 'Supervised Learning', topics: ['Linear & logistic regression', 'Decision trees & random forests', 'SVM & KNN', 'Train/test split & overfitting'] },
      { module: 'Unsupervised & Evaluation', topics: ['K-Means clustering', 'PCA dimensionality reduction', 'Precision, recall, ROC-AUC', 'Hyperparameter tuning'] },
      { module: 'Applied Deep Learning & AI', topics: ['Neural network fundamentals', 'Intro to NLP', 'Prompt engineering & LLM APIs', 'Responsible AI basics'] },
    ],
    is_featured: false,
    is_active: true,
    sort_order: 5,
  },
  {
    slug: 'database-management-sql',
    title: 'Database Management & SQL Mastery',
    category: 'Database Management',
    mode: 'offline',
    short_description:
      'Master relational database design, SQL querying, complex joins, normalization, indexing, and ACID transactions.',
    full_description:
      'Every scalable application relies on clean data architecture. This course covers DBMS theory alongside hands-on MySQL query writing, schema design, normalization up to BCNF, indexing strategies, and transaction management.',
    duration: '8 Weeks',
    level: 'Beginner to Intermediate',
    fee_display: 'Contact for Fee Structure',
    highlights: [
      'ER modeling & relational schema design',
      'DDL, DML, subqueries & window functions',
      'Normalization (1NF, 2NF, 3NF, BCNF)',
      'ACID properties, locks & indexing',
    ],
    syllabus: [
      { module: 'DBMS Fundamentals', topics: ['Database architecture', 'ER diagrams', 'Keys & constraints', 'Relational algebra basics'] },
      { module: 'SQL Core & Joins', topics: ['SELECT, WHERE, GROUP BY', 'INNER/LEFT/RIGHT/SELF joins', 'Subqueries & CTEs', 'Aggregate functions'] },
      { module: 'Normalization & Schema Design', topics: ['Functional dependencies', '1NF to BCNF', 'Foreign keys & referential integrity'] },
      { module: 'Transactions & Performance', topics: ['ACID properties', 'Isolation levels', 'Indexes & EXPLAIN plans', 'Stored procedures intro'] },
    ],
    is_featured: false,
    is_active: true,
    sort_order: 6,
  },
  {
    slug: 'android-development',
    title: 'Android App Development',
    category: 'Android Development',
    mode: 'offline',
    short_description:
      'Build modern Android applications with Kotlin, responsive Material UI layouts, local storage, and REST API integration.',
    full_description:
      'Learn the complete Android application lifecycle from UI composition and navigation to consuming backend APIs, local persistence with Room, background tasks, and clean MVVM architecture.',
    duration: '12 Weeks',
    level: 'Beginner to Intermediate',
    fee_display: 'Contact for Fee Structure',
    highlights: [
      'Kotlin language fundamentals',
      'Modern Android UI & navigation patterns',
      'REST APIs with Retrofit & coroutines',
      'Local database persistence & MVVM',
    ],
    syllabus: [
      { module: 'Kotlin Essentials', topics: ['Null safety', 'Data classes & extensions', 'Coroutines basics', 'Collections'] },
      { module: 'Android UI & Navigation', topics: ['Activities & lifecycle', 'Layouts / Compose intro', 'Lists & state management', 'Material components'] },
      { module: 'Data & Networking', topics: ['Retrofit & JSON parsing', 'Room local database', 'SharedPreferences/DataStore'] },
      { module: 'Architecture & Release', topics: ['MVVM & ViewModel', 'Permissions & notifications', 'APK/AAB build & debugging'] },
    ],
    is_featured: false,
    is_active: true,
    sort_order: 7,
  },
];

export const initialInternships = [
  {
    slug: 'mern-stack-internship',
    title: 'MERN Stack Development Internship',
    domain: 'Web Development',
    description:
      'Hands-on internship focused on modern frontend interfaces with React.js, Node.js/Express REST APIs, database modeling, Git workflows, and structured engineering reviews.',
    duration: '4 – 8 Weeks',
    eligibility: 'B.Tech / BCA / MCA / B.Sc (CS/IT) students & recent graduates',
    skills: ['HTML5 & CSS3', 'JavaScript (ES6+)', 'React.js', 'Node.js & Express', 'MongoDB / MySQL', 'Git & REST APIs'],
    mode: 'On-site (Baramunda) / Hybrid',
    note: 'Mentor-guided curriculum & internship certificate',
    is_active: true,
    sort_order: 1,
  },
  {
    slug: 'python-programming-internship',
    title: 'Python Programming Internship',
    domain: 'Python Programming',
    description:
      'Develop practical Python scripting, automation, object-oriented programming, and API-handling skills with mentor feedback and structured weekly exercises.',
    duration: '4 – 6 Weeks',
    eligibility: 'Students from any engineering or science stream with basic logic skills',
    skills: ['Python Core', 'OOP', 'File & CSV/JSON Handling', 'SQL Integration', 'API Requests', 'Debugging'],
    mode: 'On-site (Baramunda) / Hybrid',
    note: 'Structured daily tasks & completion certificate',
    is_active: true,
    sort_order: 2,
  },
  {
    slug: 'data-analytics-internship',
    title: 'Data Analytics Internship',
    domain: 'Data Analytics',
    description:
      'Learn structured data cleaning, exploratory data analysis, SQL querying, spreadsheet modeling, and clean visual reporting for real business datasets.',
    duration: '4 – 8 Weeks',
    eligibility: 'B.Tech / BCA / MCA / BBA / B.Sc students interested in data analysis',
    skills: ['SQL', 'Excel Analytics', 'Python (Pandas)', 'Data Cleaning', 'EDA', 'Dashboard Reporting'],
    mode: 'On-site (Baramunda) / Hybrid',
    note: 'Guided dataset exercises & evaluation report',
    is_active: true,
    sort_order: 3,
  },
  {
    slug: 'artificial-intelligence-internship',
    title: 'Artificial Intelligence & ML Internship',
    domain: 'Artificial Intelligence',
    description:
      'Gain applied exposure to machine learning workflows, data preprocessing, model evaluation, classification/regression tasks, and modern AI tooling.',
    duration: '6 – 8 Weeks',
    eligibility: 'CSE / IT / Data Science / MCA students with basic Python knowledge',
    skills: ['NumPy & Pandas', 'Scikit-Learn', 'Supervised Learning', 'Model Evaluation', 'NLP Basics', 'AI APIs'],
    mode: 'On-site (Baramunda) / Hybrid',
    note: 'Mentor reviews & completion certificate',
    is_active: true,
    sort_order: 4,
  },
  {
    slug: 'advance-drone-manufacturing-internship',
    title: 'Advance Drone Technology Internship',
    domain: 'Drone Engineering & R&D',
    description:
      'Explore Ayush Technologies’ drone R&D initiative covering UAV assembly basics, flight controllers, telemetry, sensor calibration, and autonomous mapping fundamentals.',
    duration: '4 – 6 Weeks',
    eligibility: 'ECE / EEE / Mechanical / CSE / Diploma engineering students',
    skills: ['UAV Fundamentals', 'Flight Controllers', 'Calibration & Safety', 'Telemetry Basics', 'Sensor Integration', 'Mapping Overview'],
    mode: 'On-site (Baramunda Campus)',
    note: 'Lab-supervised hardware & programming sessions',
    is_active: true,
    sort_order: 5,
  },
];

export const initialSubjects = [
  {
    slug: 'web-development',
    title: 'Web Development',
    courseSlug: 'full-stack-web-development',
    description: 'HTML, CSS, JavaScript, React.js, Node.js, Express.js, and MongoDB structured step by step.',
    icon_name: 'Globe',
    sort_order: 1,
    modules: [
      {
        title: 'HTML',
        description: 'Semantic document structure, accessible forms, and clean markup foundations.',
        lessons: [
          {
            title: 'Semantic HTML5 & Page Architecture',
            lesson_type: 'reading',
            duration_minutes: 25,
            difficulty: 'Beginner',
            content_markdown:
              'Semantic elements (`header`, `nav`, `main`, `section`, `article`, `footer`) communicate structure to both browsers and assistive technologies.\n\nKey principles:\n- Use one clear `<h1>` per page to establish hierarchy.\n- Group related navigation links inside `<nav>` with accessible labels.\n- Prefer native `<button>` and `<label>` elements over clickable `<div>` containers.',
            code_example:
              '<main>\n  <section aria-labelledby="courses-heading">\n    <h2 id="courses-heading">Training Programs</h2>\n    <article>\n      <h3>Full Stack Web Development</h3>\n      <button type="button">Select Course</button>\n    </article>\n  </section>\n</main>',
            practice_prompt: 'Build a semantic course card outline using <article>, <h3>, <p>, <dl> for duration/mode, and a keyboard-focusable <button>.',
          },
          {
            title: 'Accessible Forms & Validation Attributes',
            lesson_type: 'practice',
            duration_minutes: 30,
            difficulty: 'Beginner',
            content_markdown:
              'Enquiry and login forms should pair every input with an explicit `<label for="...">`, clear input types (`email`, `tel`), and descriptive validation hints.\n\nAlways validate on both client and server — client validation improves UX, while server validation protects data integrity.',
            code_example:
              '<form>\n  <label for="student-email">Email Address</label>\n  <input id="student-email" name="email" type="email" required autocomplete="email" />\n  <button type="submit">Submit Enquiry</button>\n</form>',
            practice_prompt: 'Create a registration form markup with Name, Email, Mobile, College, and Semester fields using proper HTML5 input types.',
          },
        ],
      },
      {
        title: 'CSS',
        description: 'Modern layouts with Flexbox, CSS Grid, responsive breakpoints, and spacing systems.',
        lessons: [
          {
            title: 'Flexbox & CSS Grid Layout Patterns',
            lesson_type: 'code',
            duration_minutes: 35,
            difficulty: 'Beginner',
            content_markdown:
              'Use **Flexbox** for one-dimensional alignment (navbars, button rows, toolbars) and **CSS Grid** for two-dimensional structures (course grids, dashboard layouts, split sections).\n\nConsistent spacing scales (`4px`, `8px`, `16px`, `24px`, `32px`, `64px`) make interfaces feel cohesive and balanced.',
            code_example:
              '.course-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));\n  gap: 1.5rem;\n}',
            practice_prompt: 'Convert a stacked list of 6 cards into a responsive 1/2/3-column CSS Grid without media-query overflow.',
          },
        ],
      },
      {
        title: 'JavaScript',
        description: 'ES6+ fundamentals, closures, asynchronous programming, and DOM APIs.',
        lessons: [
          {
            title: 'Async/Await & Fetch API Error Handling',
            lesson_type: 'code',
            duration_minutes: 40,
            difficulty: 'Intermediate',
            content_markdown:
              'Remember that `fetch()` only rejects on network failures — HTTP 4xx/5xx responses still resolve! Always inspect `response.ok` before parsing data.\n\nUse `try/catch` and return meaningful error messages to display inside your UI.',
            code_example:
              'async function loadCourses() {\n  const res = await fetch("/api/courses");\n  if (!res.ok) throw new Error(`HTTP ${res.status}`);\n  return res.json();\n}',
            practice_prompt: 'Write an async helper that posts JSON data to an API endpoint and handles timeout, network error, and 400 validation errors cleanly.',
          },
        ],
      },
      {
        title: 'React.js',
        description: 'Component design, hooks, routing, and maintainable client state.',
        lessons: [
          {
            title: 'State Architecture with useState & useEffect',
            lesson_type: 'reading',
            duration_minutes: 45,
            difficulty: 'Intermediate',
            content_markdown:
              'Keep state minimal and derive computed values during render rather than duplicating them inside effects.\n\nWhen fetching data inside `useEffect`, use an `AbortController` or cancellation flag to prevent stale responses from overwriting newer state.',
            code_example:
              'const filtered = courses.filter((c) =>\n  category === "All" ? true : c.category === category\n);',
            practice_prompt: 'Build a category-filtered course list with a live search box where filtered items are derived cleanly without redundant state.',
          },
        ],
      },
      {
        title: 'Node.js',
        description: 'Event loop fundamentals, modules, file handling, and server runtime.',
        lessons: [
          {
            title: 'Understanding the Node.js Event Loop',
            lesson_type: 'reading',
            duration_minutes: 30,
            difficulty: 'Intermediate',
            content_markdown:
              'Node.js runs JavaScript on a single main thread while offloading I/O operations (database queries, file reads, SMTP sockets) asynchronously.\n\nAvoid synchronous blocking calls like `fs.readFileSync` inside request handlers in production APIs.',
            code_example:
              'import { readFile } from "node:fs/promises";\nconst content = await readFile("./config.json", "utf8");',
            practice_prompt: 'Refactor a synchronous file reader into an async handler using fs/promises and try/catch error forwarding.',
          },
        ],
      },
      {
        title: 'Express.js',
        description: 'Routing, middleware pipelines, validation, authentication, and error handling.',
        lessons: [
          {
            title: 'Middleware & Centralized Error Handling',
            lesson_type: 'code',
            duration_minutes: 40,
            difficulty: 'Intermediate',
            content_markdown:
              'Structure Express apps with focused routers, reusable validation middleware, and one centralized 4-argument error handler `(err, req, res, next)`.\n\nWrap async route handlers so rejected promises always flow into the error middleware instead of hanging requests.',
            code_example:
              'export const asyncHandler = (fn) => (req, res, next) =>\n  Promise.resolve(fn(req, res, next)).catch(next);',
            practice_prompt: 'Create a protected Express route that verifies a JWT, validates body input, and returns clean JSON errors on invalid input.',
          },
        ],
      },
      {
        title: 'MongoDB',
        description: 'Document modeling, CRUD queries, indexing, and aggregation pipelines.',
        lessons: [
          {
            title: 'Document Modeling vs Relational Schemas',
            lesson_type: 'reading',
            duration_minutes: 30,
            difficulty: 'Intermediate',
            content_markdown:
              'Embed tightly coupled small sub-documents (like syllabus modules inside a course) when they are always read together, and reference separate collections (like users and progress logs) when records grow unbounded or are queried independently.',
            code_example:
              'db.courses.find({ isActive: true, mode: "hybrid" }).sort({ sortOrder: 1 });',
            practice_prompt: 'Decide whether student lesson progress should be embedded inside a user document or stored in its own collection — explain why.',
          },
        ],
      },
    ],
    assignments: [
      {
        title: 'Responsive Course Catalog Interface',
        description: 'Build a responsive course card grid with category tabs and an accessible enquiry modal using semantic HTML, Tailwind/CSS, and React.',
        due_date: '2027-01-15',
        max_score: 100,
      },
      {
        title: 'REST API with Validation & Error Handling',
        description: 'Create Express endpoints for listing and creating student enquiries with Zod validation and proper HTTP status codes.',
        due_date: '2027-01-25',
        max_score: 100,
      },
    ],
    resources: [
      { title: 'HTML & CSS Layout Reference Guide', description: 'Concise cheat sheet covering semantic tags, Flexbox, and Grid.', resource_type: 'notes', external_url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout' },
      { title: 'React Hooks Official Documentation', description: 'Interactive guide to state, effects, and reusable hooks.', resource_type: 'link', external_url: 'https://react.dev/learn' },
    ],
  },
  {
    slug: 'data-structures-algorithms',
    title: 'Data Structures & Algorithms',
    courseSlug: 'data-structures-algorithms',
    description: 'Arrays, Strings, Linked Lists, Stacks, Queues, Trees, Graphs, and Dynamic Programming.',
    icon_name: 'Cpu',
    sort_order: 2,
    modules: [
      {
        title: 'Arrays',
        description: 'Traversal, prefix sums, two pointers, sliding window, and binary search.',
        lessons: [
          {
            title: 'Two Pointers & Sliding Window Patterns',
            lesson_type: 'practice',
            duration_minutes: 40,
            difficulty: 'Beginner',
            content_markdown:
              'Two pointers reduce nested O(n²) scans to linear O(n) passes on sorted arrays or contiguous subarrays.\n\nChecklist:\n- Fixed window size `k` → expand right, drop left when width exceeds `k`.\n- Variable window → expand right until condition breaks, shrink left while invalid.',
            code_example:
              'function maxSubarraySum(nums, k) {\n  let sum = 0, best = -Infinity;\n  for (let i = 0; i < nums.length; i++) {\n    sum += nums[i];\n    if (i >= k) sum -= nums[i - k];\n    if (i >= k - 1) best = Math.max(best, sum);\n  }\n  return best;\n}',
            practice_prompt: 'Given an array of positive integers and target S, find the minimal length contiguous subarray whose sum is >= S in O(n) time.',
          },
        ],
      },
      {
        title: 'Strings',
        description: 'Frequency maps, palindromes, anagrams, and substring matching.',
        lessons: [
          {
            title: 'Character Frequency Maps & Anagram Checks',
            lesson_type: 'code',
            duration_minutes: 30,
            difficulty: 'Beginner',
            content_markdown:
              'Instead of sorting strings in O(n log n), use a frequency map or fixed 26-slot array to solve anagram and sliding-window character problems in O(n) time.',
            code_example:
              'function isAnagram(a, b) {\n  if (a.length !== b.length) return false;\n  const counts = new Map();\n  for (const ch of a) counts.set(ch, (counts.get(ch) || 0) + 1);\n  for (const ch of b) {\n    if (!counts.get(ch)) return false;\n    counts.set(ch, counts.get(ch) - 1);\n  }\n  return true;\n}',
            practice_prompt: 'Group an array of strings into anagram buckets using a canonical frequency signature.',
          },
        ],
      },
      {
        title: 'Linked Lists',
        description: 'Pointer manipulation, reversal, cycle detection, and merge operations.',
        lessons: [
          {
            title: 'In-Place Reversal & Fast/Slow Pointers',
            lesson_type: 'practice',
            duration_minutes: 35,
            difficulty: 'Intermediate',
            content_markdown:
              'Track `prev`, `curr`, and `next` carefully before rewiring pointers so you never lose access to the remaining list. Floyd’s tortoise-and-hare technique detects cycles in O(1) extra space.',
            code_example:
              'function reverseList(head) {\n  let prev = null, curr = head;\n  while (curr) {\n    const next = curr.next;\n    curr.next = prev;\n    prev = curr;\n    curr = next;\n  }\n  return prev;\n}',
            practice_prompt: 'Find the middle node of a singly linked list in one traversal using slow and fast pointers.',
          },
        ],
      },
      {
        title: 'Stacks',
        description: 'LIFO operations, balanced parentheses, and monotonic stack patterns.',
        lessons: [
          {
            title: 'Monotonic Stack for Next Greater Element',
            lesson_type: 'code',
            duration_minutes: 40,
            difficulty: 'Intermediate',
            content_markdown:
              'A monotonic decreasing stack keeps candidate indices unresolved until a larger value arrives, solving Next Greater Element in amortized O(n) time.',
            code_example:
              'function nextGreater(nums) {\n  const res = Array(nums.length).fill(-1);\n  const stack = [];\n  for (let i = 0; i < nums.length; i++) {\n    while (stack.length && nums[i] > nums[stack.at(-1)]) {\n      res[stack.pop()] = nums[i];\n    }\n    stack.push(i);\n  }\n  return res;\n}',
            practice_prompt: 'Solve Daily Temperatures: return how many days until a warmer temperature for each index.',
          },
        ],
      },
      {
        title: 'Queues',
        description: 'FIFO buffers, circular queues, deques, and BFS scheduling.',
        lessons: [
          {
            title: 'Queue & Deque Applications in BFS',
            lesson_type: 'reading',
            duration_minutes: 25,
            difficulty: 'Beginner',
            content_markdown:
              'Queues guarantee level-order exploration. Always mark nodes visited when enqueueing (not when dequeueing) to prevent duplicate entries in graph BFS.',
            code_example:
              'const queue = [start];\nconst visited = new Set([start]);\nwhile (queue.length) {\n  const node = queue.shift();\n  // process neighbors\n}',
            practice_prompt: 'Trace BFS order on a 6-node undirected graph and verify shortest edge distance from source.',
          },
        ],
      },
      {
        title: 'Trees',
        description: 'Binary trees, BST invariants, DFS/BFS traversals, and recursion.',
        lessons: [
          {
            title: 'Tree Traversals (Inorder, Preorder, Level Order)',
            lesson_type: 'code',
            duration_minutes: 45,
            difficulty: 'Intermediate',
            content_markdown:
              'Inorder traversal of a valid Binary Search Tree produces values in sorted ascending order. Combine recursion cleanly by returning height, validity bounds, or accumulated state upward.',
            code_example:
              'function maxDepth(root) {\n  if (!root) return 0;\n  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));\n}',
            practice_prompt: 'Write a function to validate whether a binary tree satisfies BST ordering bounds (-Infinity, +Infinity).',
          },
        ],
      },
      {
        title: 'Graphs',
        description: 'Adjacency lists, DFS/BFS, topological sort, and shortest paths.',
        lessons: [
          {
            title: 'Topological Sorting with Kahn’s Algorithm',
            lesson_type: 'practice',
            duration_minutes: 50,
            difficulty: 'Advanced',
            content_markdown:
              'Directed Acyclic Graphs (DAGs) model task dependencies and course prerequisites. Compute in-degrees, push all zero-in-degree nodes into a queue, and peel edges iteratively. If fewer than V nodes are processed, a cycle exists.',
            code_example:
              '// Maintain indegree[v] and push every node with indegree === 0 into queue.',
            practice_prompt: 'Determine whether a list of prerequisite course pairs can be completed without cyclic dependency.',
          },
        ],
      },
      {
        title: 'Dynamic Programming',
        description: 'Overlapping subproblems, memoization, tabulation, and state transitions.',
        lessons: [
          {
            title: 'From Recursion to Memoization & Tabulation',
            lesson_type: 'practice',
            duration_minutes: 55,
            difficulty: 'Advanced',
            content_markdown:
              'Follow a 3-step DP framework: (1) define the state clearly, (2) write the recurrence relation and base cases, (3) optimize top-down memoization into bottom-up tabulation (and reduce space when possible).',
            code_example:
              'function climbStairs(n) {\n  let a = 1, b = 1;\n  for (let i = 2; i <= n; i++) [a, b] = [b, a + b];\n  return b;\n}',
            practice_prompt: 'Solve House Robber using O(1) extra space by rolling two state variables.',
          },
        ],
      },
    ],
    assignments: [
      {
        title: 'Array & Sliding Window Practice Set',
        description: 'Submit solutions with time and space complexity notes for 5 sliding-window & two-pointer problems.',
        due_date: '2027-01-18',
        max_score: 100,
      },
      {
        title: 'Trees & Graph Traversal Sheet',
        description: 'Implement BST validation, level-order traversal, and Kahn’s topological sort in your preferred language.',
        due_date: '2027-02-02',
        max_score: 100,
      },
    ],
    resources: [
      { title: 'Big-O Complexity Quick Reference', description: 'Compare time and space growth rates across common data structures.', resource_type: 'notes', external_url: 'https://www.bigocheatsheet.com/' },
    ],
  },
  {
    slug: 'database-management',
    title: 'Database Management',
    courseSlug: 'database-management-sql',
    description: 'DBMS Fundamentals, SQL, Joins, Normalization, and Transactions.',
    icon_name: 'Database',
    sort_order: 3,
    modules: [
      {
        title: 'DBMS Fundamentals',
        description: 'Relational model, primary/foreign keys, and ER diagrams.',
        lessons: [
          {
            title: 'Keys, Constraints & Referential Integrity',
            lesson_type: 'reading',
            duration_minutes: 25,
            difficulty: 'Beginner',
            content_markdown:
              'A **Primary Key** uniquely identifies each row; a **Foreign Key** enforces valid links across tables (`ON DELETE CASCADE` vs `ON DELETE SET NULL`). Using proper constraints prevents orphaned rows and invalid state at the database layer.',
            code_example:
              'CREATE TABLE enrollments (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  student_id INT NOT NULL,\n  course_id INT NOT NULL,\n  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE\n);',
            practice_prompt: 'Design an ER diagram for Students, Courses, Enrollments, and Subjects with cardinality labels.',
          },
        ],
      },
      {
        title: 'SQL',
        description: 'Filtering, sorting, grouping, aggregations, and parameterized queries.',
        lessons: [
          {
            title: 'GROUP BY, HAVING & Aggregate Queries',
            lesson_type: 'code',
            duration_minutes: 30,
            difficulty: 'Beginner',
            content_markdown:
              'Use `WHERE` to filter individual rows **before** grouping and `HAVING` to filter aggregated groups **after** `GROUP BY`. Always use parameterized queries (`?` placeholders) in backend code to prevent SQL injection.',
            code_example:
              'SELECT category, COUNT(*) AS total_courses\nFROM courses\nWHERE is_active = 1\nGROUP BY category\nHAVING COUNT(*) >= 1;',
            practice_prompt: 'Write a SQL query listing each subject and the number of completed lessons for a given student_id.',
          },
        ],
      },
      {
        title: 'Joins',
        description: 'INNER, LEFT, RIGHT, and SELF joins for multi-table queries.',
        lessons: [
          {
            title: 'Choosing INNER vs LEFT JOIN Correctly',
            lesson_type: 'code',
            duration_minutes: 35,
            difficulty: 'Intermediate',
            content_markdown:
              '`INNER JOIN` keeps only matched rows across both tables. `LEFT JOIN` preserves every row from the left table and fills unmatched columns with `NULL` — essential when showing pending lessons a student has not started yet.',
            code_example:
              'SELECT l.title, COALESCE(p.status, "pending") AS progress_status\nFROM lessons l\nLEFT JOIN student_lesson_progress p\n  ON p.lesson_id = l.id AND p.student_id = ?;',
            practice_prompt: 'Explain what happens if you move `AND p.student_id = ?` into the `WHERE` clause of a LEFT JOIN.',
          },
        ],
      },
      {
        title: 'Normalization',
        description: 'Eliminating update, insert, and delete anomalies from 1NF to BCNF.',
        lessons: [
          {
            title: '1NF, 2NF, 3NF & BCNF Walkthrough',
            lesson_type: 'reading',
            duration_minutes: 35,
            difficulty: 'Intermediate',
            content_markdown:
              '- **1NF:** Atomic cell values, no repeating groups.\n- **2NF:** Every non-key attribute depends on the entire composite primary key.\n- **3NF:** No transitive dependencies (non-key -> non-key).\n- **BCNF:** Every determinant is a candidate key.',
            code_example:
              '-- Split (student_id, course_name, trainer_email) so trainer info lives in a trainers table.',
            practice_prompt: 'Normalize an unnormalized student-course-trainer spreadsheet into clean 3NF tables.',
          },
        ],
      },
      {
        title: 'Transactions',
        description: 'ACID properties, commit/rollback, and isolation levels.',
        lessons: [
          {
            title: 'ACID Properties & Safe Rollbacks',
            lesson_type: 'reading',
            duration_minutes: 30,
            difficulty: 'Intermediate',
            content_markdown:
              'Transactions guarantee **Atomicity**, **Consistency**, **Isolation**, and **Durability**. Whenever multiple related writes must succeed or fail together, wrap them inside `START TRANSACTION` … `COMMIT` with a `ROLLBACK` in your catch block.',
            code_example:
              'START TRANSACTION;\nUPDATE student_targets SET is_completed = 1 WHERE id = ?;\nINSERT INTO learning_history (student_id, action_type, description) VALUES (?, "target_done", "Completed daily goal");\nCOMMIT;',
            practice_prompt: 'Describe a dirty read, non-repeatable read, and phantom read in MySQL InnoDB.',
          },
        ],
      },
    ],
    assignments: [
      {
        title: 'MySQL Schema & Join Query Assignment',
        description: 'Write DDL tables in 3NF for a training institute and produce 6 reporting queries using INNER/LEFT JOIN and GROUP BY.',
        due_date: '2027-01-28',
        max_score: 100,
      },
    ],
    resources: [
      { title: 'MySQL 8 SQL Statement Reference', description: 'Official syntax documentation for InnoDB queries and transactions.', resource_type: 'link', external_url: 'https://dev.mysql.com/doc/refman/8.0/en/sql-statements.html' },
    ],
  },
];
