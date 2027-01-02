// Complete Ayush Technologies Computer Certification & Career Courses Catalog
// Strictly 100% Ayush Technologies branding (Baramunda, Bhubaneswar, Odisha)

export const OUR_COURSES_MENU = [
  {
    slug: 'oscit',
    title: 'OS-CIT',
    subtitle: '3 months · 1 subject',
    path: '/courses/oscit',
  },
  {
    slug: 'oscit-a',
    title: 'OS-CIT A',
    subtitle: '6 months · OS-CIT + 1 optional subject',
    path: '/courses/oscit-a',
  },
  {
    slug: 'oscit-aplus',
    title: 'OS-CIT A+',
    subtitle: 'Up to 1 year · OS-CIT + 3 optional subjects',
    path: '/courses/oscit-aplus',
  },
  {
    slug: 'ococ',
    title: 'OCOC',
    subtitle: '42 career oriented courses',
    path: '/courses/ococ',
  },
  {
    slug: 'fees',
    title: 'All Course Fees',
    subtitle: 'Complete fee structure',
    path: '/courses/fees',
  },
  {
    slug: 'selection',
    title: 'Course Selection',
    subtitle: 'See the journey before you join',
    path: '/courses/selection',
  },
];

export const BATCH_SCHEDULE = [
  { month: 'January', window: 'Jan 1 – Jan 31', oscitExam: 'April End Week', earlyExam: 'April (After 3 Months)', normal6m: 'June', normal12m: 'December', cert: 'May End Week' },
  { month: 'February', window: 'Feb 1 – Feb 28', oscitExam: 'May End Week', earlyExam: 'May (After 3 Months)', normal6m: 'July', normal12m: 'January', cert: 'June End Week' },
  { month: 'March', window: 'Mar 1 – Mar 31', oscitExam: 'June End Week', earlyExam: 'June (After 3 Months)', normal6m: 'August', normal12m: 'February', cert: 'July End Week' },
  { month: 'April', window: 'Apr 1 – Apr 30', oscitExam: 'July End Week', earlyExam: 'July (After 3 Months)', normal6m: 'September', normal12m: 'March (Next Yr)', cert: 'August End Week' },
  { month: 'May', window: 'May 1 – May 31', oscitExam: 'August End Week', earlyExam: 'August (After 3 Months)', normal6m: 'October', normal12m: 'April (Next Yr)', cert: 'September End Week' },
  { month: 'June', window: 'Jun 1 – Jun 30', oscitExam: 'September End Week', earlyExam: 'September (After 3 Months)', normal6m: 'November', normal12m: 'May (Next Yr)', cert: 'October End Week' },
  { month: 'July', window: 'Jul 1 – Jul 31', oscitExam: 'October End Week', earlyExam: 'October (After 3 Months)', normal6m: 'December', normal12m: 'June (Next Yr)', cert: 'November End Week' },
  { month: 'August', window: 'Aug 1 – Aug 31', oscitExam: 'November End Week', earlyExam: 'November (After 3 Months)', normal6m: 'January', normal12m: 'July (Next Yr)', cert: 'December End Week' },
  { month: 'September', window: 'Sep 1 – Sep 30', oscitExam: 'December End Week', earlyExam: 'December (After 3 Months)', normal6m: 'February', normal12m: 'August (Next Yr)', cert: 'January End Week' },
  { month: 'October', window: 'Oct 1 – Oct 31', oscitExam: 'January End Week', earlyExam: 'January (After 3 Months)', normal6m: 'March', normal12m: 'September (Next Yr)', cert: 'February End Week' },
  { month: 'November', window: 'Nov 1 – Nov 30', oscitExam: 'February End Week', earlyExam: 'February (After 3 Months)', normal6m: 'April', normal12m: 'October (Next Yr)', cert: 'March End Week' },
  { month: 'December', window: 'Dec 1 – Dec 31', oscitExam: 'March End Week', earlyExam: 'March (After 3 Months)', normal6m: 'May', normal12m: 'November (Next Yr)', cert: 'April End Week' },
];

export const OSCIT_PROGRAMS = {
  oscit: {
    slug: 'oscit',
    code: 'OS-CIT',
    badge: 'Most Popular • Foundation Track',
    title: 'Odisha State Certificate in Information Technology (OS-CIT)',
    shortTitle: 'OS-CIT',
    duration: '3 Months',
    totalHours: '144 Hours',
    subjectsCount: 1,
    subjectsLabel: '1 Subject (OS-CIT Core)',
    certificatesLabel: 'Course Certificate',
    totalMarks: '100 (50 Internal + 50 Final)',
    optionalCount: 0,
    fee: '₹4,000',
    feeNum: 4000,
    fullPlan: { label: 'Full Fee (One-Time)', amount: '₹4,000', detail: 'Complete 3-month program fee at admission.' },
    installmentPlan: { label: 'Installment Plan', amount: '₹2,000 + ₹2,000', detail: '₹2,000 at admission and ₹2,000 by end of next month (no extra charge).' },
    seatBooking: {
      bookingAmount: '₹1,000',
      window: '1st to 15th of every month',
      balance: '₹1,000 before 25th of the same month',
      note: 'Classes begin immediately after the remaining admission amount is cleared at campus.',
    },
    tagline:
      'Build essential computer literacy, office productivity, internet safety, and everyday digital confidence with structured mentor guidance from Ayush Technologies, Bhubaneswar.',
    overview: [
      'OS-CIT is a foundational 3-month computer certificate track covering practical digital skills required by students, job seekers, working professionals, and beginners.',
      'At Ayush Technologies, Baramunda, learners get guided theory sessions, sequential hands-on lab practice, doubt-clearing mentoring, and LMS tracking.',
      'Whether you attend classroom labs in Bhubaneswar or study flexibly using hybrid resources, every learner progresses session by session from Session 1 to Session 50.',
    ],
    quickStats: [
      { label: 'Duration', value: '3 Months' },
      { label: 'Total Learning', value: '144 Hours' },
      { label: 'Sessions', value: '50 Sessions' },
      { label: 'Course Fee', value: '₹4,000' },
    ],
    eligibility: {
      summary: 'Open for everyone — no upper age limit. Minimum 10th pass recommended for certification track; school readiness option available for students below Class 10.',
      groups: [
        'School Students',
        'College Students',
        'Job Seekers',
        'Working Professionals',
        'Office Staff & Clerks',
        'Homemakers',
        'Senior Citizens',
        'First-Time Computer Learners',
      ],
      categories: [
        { num: '1', name: 'School Readiness', desc: 'Introductory digital literacy track for school learners up to Class 10.' },
        { num: '2', name: 'IT Awareness', desc: 'Step-by-step foundational computer usage for complete beginners.' },
        { num: '3', name: 'Job Readiness', desc: 'Practical productivity workflows (Docs, Sheets, Email, Presentations) for office roles.' },
      ],
      mediums: ['English', 'Odia', 'Hindi'],
    },
    breakdown: [
      { type: 'Theory (eLearning)', hours: '50 Hours', mode: 'Mobile / Tablet / Laptop / Desktop' },
      { type: 'Practical Lab Sessions', hours: '50 Hours', mode: 'Windows 10/11 PC or Laptop (Campus or Home)' },
      { type: 'Self Study & Practice', hours: '44 Hours', mode: 'Study Guide, MCQs & Revision Notes' },
    ],
    highlights: [
      '50 structured sessions combining Theory + Practical Lab work',
      'Essential Office tools: Word Processing, Spreadsheets, Presentations & Email',
      'Digital safety, internet browsing, online services & cyber hygiene basics',
      'Sequential lab progression with mentor doubt-clearing support',
      'Study material (9 chapters, MCQ practice sets, short & long questions)',
      'Ayush Technologies LMS access for progress tracking & revision',
    ],
    requirements: [
      'Any smartphone, tablet, or laptop for theory & revision',
      'Windows 10 or Windows 11 PC/laptop for practical lab sessions',
      'Office suite (MS Office 2013+ / LibreOffice / Cloud Office)',
    ],
    exam: {
      summary: 'Balanced 100-mark assessment split equally into Internal Practice Evaluation (50 marks) and Final MCQ Assessment (50 marks).',
      rows: [
        { part: 'Internal Assessment', marks: '50 Marks', detail: 'Typing practice + session MCQs + practical assignments (completed during course).' },
        { part: 'Final Assessment', marks: '50 Marks', detail: '60-minute MCQ exam (no negative marking; 4 options per question).' },
        { part: 'Passing Criteria', marks: '20+ in Both', detail: 'Minimum 20 out of 50 in Internal AND 20 out of 50 in Final separately.' },
        { part: 'Re-Exam Policy', marks: '₹250', detail: 'Applicable only if absent or scoring below passing marks in the final exam.' },
      ],
    },
    included: [
      'Registration & Admission Guidance',
      'Complete 50-Session Course Access',
      'Study Material & MCQ Question Bank',
      'First Final Assessment Registration',
      'Completion Certificate Processing',
      'Ayush Technologies LMS & Mentor Support',
    ],
  },
  'oscit-a': {
    slug: 'oscit-a',
    code: 'OS-CIT A',
    badge: 'Dual Subject • Career Add-On',
    title: 'OS-CIT A — Advanced Computer + 1 Career Subject',
    shortTitle: 'OS-CIT A',
    duration: '6 Months',
    totalHours: '264 Hours',
    subjectsCount: 2,
    subjectsLabel: '2 Subjects (OS-CIT + 1 Optional)',
    certificatesLabel: '3 Subject/Track Certificates',
    totalMarks: '200 (100 per Subject)',
    optionalCount: 1,
    fee: '₹9,000',
    feeNum: 9000,
    fullPlan: { label: 'Full Fee (One-Time)', amount: '₹9,000', detail: 'Covers OS-CIT core + 1 chosen OCOC career elective.' },
    installmentPlan: { label: 'Installment Plan', amount: '₹4,500 + ₹1,500 × 3', detail: '₹4,500 at admission followed by ₹1,500/month for 3 months.' },
    seatBooking: {
      bookingAmount: '₹2,000',
      window: '1st to 15th of every month',
      balance: '₹2,500 before 25th of the same month',
      note: 'After balance clearance, both core & optional learning tracks unlock cleanly.',
    },
    tagline:
      'Combine strong computer fundamentals (OS-CIT) with one high-demand career-oriented elective (OCOC) such as Tally Prime, Python, Java, Web Designing, Data Analytics, or Graphic Design.',
    overview: [
      'OS-CIT A is a 6-month dual-subject program ideal for learners who want both foundational computer literacy and one specialized job-ready skill in a single admission.',
      'Students complete the 144-hour OS-CIT core alongside any 1 optional 120-hour (or 60-hour) OCOC career course from 42 available options.',
      'Fast-track learners who finish all sessions and assignments early can opt for early exam eligibility after a minimum of 3 months.',
    ],
    quickStats: [
      { label: 'Duration', value: '6 Months' },
      { label: 'Total Learning', value: '264 Hours' },
      { label: 'Subjects', value: '2 Subjects' },
      { label: 'Course Fee', value: '₹9,000' },
    ],
    eligibility: {
      summary: 'Suitable for school/college students, job seekers, working professionals, and career switchers who want dual-skill value from one enrollment.',
      groups: [
        '10th & +2 Students',
        'College & Degree Students',
        'Job Seekers',
        'Accounting & Office Aspirants',
        'Working Professionals',
        'Career Switchers',
      ],
      categories: [
        { num: '1', name: 'Core Subject (144h)', desc: 'Complete OS-CIT fundamentals covering OS, Office tools, internet & digital literacy.' },
        { num: '2', name: '1 Optional OCOC Subject (120h)', desc: 'Pick any 1 elective — Accounting, Programming, Design, Data, IT Support, or AI/ML.' },
      ],
      mediums: ['English', 'Hindi', 'Odia (Core)'],
    },
    breakdown: [
      { type: 'OS-CIT Core Subject', hours: '144 Hours', mode: 'Theory + Lab + Self Study' },
      { type: '1 Selected OCOC Elective', hours: '120 Hours', mode: 'Theory + Practical Assignments' },
      { type: 'Fast-Track Completion', hours: 'Min 3 Months', mode: 'Complete early & opt for early exam cycle' },
    ],
    highlights: [
      'Dual-subject advantage: core digital literacy + 1 specialized career track',
      'Choose any 1 optional elective from 42 career-oriented OCOC courses',
      'Flexible fast-track option (minimum 3 months if sessions are completed)',
      'Appear for both subject exams together OR one by one in separate cycles',
      'Complete progress tracking and revision support through Ayush Technologies',
    ],
    requirements: [
      'Smartphone / tablet for theory videos and revision',
      'Windows 10/11 PC or laptop for lab practice and elective tools (Tally, Python, Photoshop, etc.)',
    ],
    exam: {
      summary: 'Both OS-CIT and the chosen OCOC elective carry 100 marks each (50 Internal + 50 Final). Total = 200 marks.',
      rows: [
        { part: 'OS-CIT (Core)', marks: '50 Int + 50 Final', detail: 'Separate 1-hour MCQ final exam; 20+ marks required to pass.' },
        { part: 'OCOC (Elective)', marks: '50 Int + 50 Final', detail: 'Practical assignments + 1-hour MCQ final exam; 20+ marks required to pass.' },
        { part: 'Flexible Split Option', marks: 'Allowed', detail: 'Attempt both subjects together or finish core first and elective in the next cycle.' },
        { part: 'Re-Exam Policy', marks: '₹250 / subject', detail: 'Only if absent or below passing marks after admit card generation.' },
      ],
    },
    included: [
      'OS-CIT Core Course Access (144h)',
      '1 Chosen OCOC Career Elective (60h–120h)',
      'Internal Assessment & Practical Lab Guidance',
      'First Final Exam Registration for Both Subjects',
      'Separate + Combined Track Certificates',
      'Ayush Technologies LMS & Mentor Support',
    ],
  },
  'oscit-aplus': {
    slug: 'oscit-aplus',
    code: 'OS-CIT A+',
    badge: 'Diploma Track • Maximum Skill Value',
    title: 'OS-CIT A+ — Diploma Program (OS-CIT + 3 Career Subjects)',
    shortTitle: 'OS-CIT A+',
    duration: 'Up to 1 Year',
    totalHours: '504 Hours',
    subjectsCount: 4,
    subjectsLabel: '4 Subjects (OS-CIT + 3 Optionals)',
    certificatesLabel: 'Up to 6 Track Certificates',
    totalMarks: '400 (100 per Subject)',
    optionalCount: 3,
    fee: '₹19,000',
    feeNum: 19000,
    fullPlan: { label: 'Full Fee (One-Time)', amount: '₹19,000', detail: 'Complete 4-subject diploma fee covering admission to final certificate.' },
    installmentPlan: { label: 'Installment Plan', amount: '₹5,000 + ₹2,000 × 7', detail: '₹5,000 at admission + ₹2,000/month for 7 months (no hidden fee).' },
    seatBooking: {
      bookingAmount: '₹2,500',
      window: '1st to 15th of every month',
      balance: '₹2,500 before 25th of the same month',
      note: 'After balance clearance, all 4 tracks are activated in sequence.',
    },
    tagline:
      'Our most comprehensive 12-month computer diploma combining OS-CIT fundamentals with three specialized career-oriented subjects across coding, accounting, analytics, or design.',
    overview: [
      'OS-CIT A+ is a 504-hour diploma program crafted for learners who want deep versatility across multiple practical IT & business domains in one unified enrollment.',
      'For example, combine OS-CIT + Tally Prime with GST + Graphic Designing + Python Programming — building office, creative, and technical capabilities side by side.',
      'Finished subjects can be examined first! Complete minimum 3 months to begin sitting for completed subjects without waiting for the entire year.',
    ],
    quickStats: [
      { label: 'Duration', value: 'Up to 1 Year' },
      { label: 'Total Learning', value: '504 Hours' },
      { label: 'Subjects', value: '4 Subjects' },
      { label: 'Course Fee', value: '₹19,000' },
    ],
    eligibility: {
      summary: 'Any 10th pass learner with no upper age limit. Best suited for college students, job seekers, and professionals aiming for multi-skill diploma credentials.',
      groups: [
        '10th Pass & +2 Students',
        'College & University Students',
        'Multi-Skill Job Seekers',
        'Working Professionals',
        'Freelancers & Entrepreneurs',
        'Career Switchers',
      ],
      categories: [
        { num: '1', name: 'OS-CIT Core (144h)', desc: 'Complete computer fundamentals, office productivity & digital tools.' },
        { num: '2', name: 'OCOC Subject 1 (120h)', desc: 'Primary career elective (e.g., Tally Prime with GST / Python / Advanced Excel).' },
        { num: '3', name: 'OCOC Subject 2 (120h)', desc: 'Secondary complementary elective (e.g., Graphic Design / DBMS / Web Design).' },
        { num: '4', name: 'OCOC Subject 3 (120h)', desc: 'Third specialization elective (e.g., Java / Data Analytics / Cyber Security).' },
      ],
      mediums: ['English', 'Hindi', 'Odia (Core)'],
    },
    breakdown: [
      { type: 'OS-CIT Core Subject', hours: '144 Hours', mode: 'Theory + Practical + Self Study' },
      { type: 'OCOC Elective 1', hours: '120 Hours', mode: 'Theory + Lab Assignments' },
      { type: 'OCOC Elective 2', hours: '120 Hours', mode: 'Theory + Lab Assignments' },
      { type: 'OCOC Elective 3', hours: '120 Hours', mode: 'Theory + Lab Assignments' },
    ],
    highlights: [
      'Complete 4-subject diploma portfolio (504 hours total learning)',
      'Custom-build your skill combo from 42 career-oriented OCOC courses',
      'Finished subjects can be examined first — no waiting until month 12',
      'Fast-track completion allowed after minimum 3 months',
      'Dedicated Ayush Technologies mentor guidance & LMS tracking',
    ],
    requirements: [
      'Smartphone / tablet for theory sessions',
      'Windows 10/11 PC or laptop for lab practice across chosen electives',
    ],
    exam: {
      summary: '4 subjects × 100 marks each = 400 total marks (50 Internal + 50 Final per subject). Minimum 20/50 required in each component.',
      rows: [
        { part: '4 Subjects Total', marks: '200 Int + 200 Final', detail: 'Each subject assessed independently (OS-CIT + 3 selected OCOC electives).' },
        { part: 'Exam Flexibility', marks: 'All or Split', detail: 'Take all 4 exams together or clear completed subjects cycle by cycle.' },
        { part: 'Passing Criteria', marks: '20+ per Part', detail: 'Minimum 20/50 internal and 20/50 final for every individual subject.' },
        { part: 'Re-Exam Policy', marks: '₹250 / subject', detail: 'Only if absent or unsuccessful in a specific subject after admit card issue.' },
      ],
    },
    included: [
      'OS-CIT Core Course (144h)',
      'Any 3 OCOC Career Electives (up to 360h)',
      'Internal Assessment & Practical Lab Guidance',
      'First Exam Registration for All 4 Subjects',
      'Individual + Diploma Track Certificates',
      'Ayush Technologies LMS & Mentor Support',
    ],
  },
};

export const OCOC_CATEGORIES = [
  'All Categories',
  'Accounting',
  'Programming',
  'Database & Analytics',
  'Designing',
  'Digital Arts',
  'Hardware & Networking',
  'Cyber Security',
  'Freelancing & Marketing',
  'Job Readiness',
  'Management & Emerging Tech',
];

export const OCOC_COURSES = [
  // Accounting (5)
  { id: 'tally-prime-gst', title: 'Tally Prime with GST', category: 'Accounting', hours: '120 Hours', short: 'Practical GST billing, voucher entry, accounting ledgers, and inventory management using Tally Prime.', topics: ['Company setup & ledgers', 'GST invoicing & returns', 'Inventory & stock groups', 'Reports & reconciliation'] },
  { id: 'advanced-tally', title: 'Advanced Tally', category: 'Accounting', hours: '120 Hours', short: 'Advanced voucher entries, cost centers, budgets, payroll, and TDS management for accounting workflows.', topics: ['Cost centers & categories', 'TDS & statutory compliance', 'Budgets & scenarios', 'Payroll basics'] },
  { id: 'advanced-tally-prime-gst', title: 'Advanced Tally Prime with GST', category: 'Accounting', hours: '120 Hours', short: 'Handle real-world financial operations, multi-GST scenarios, e-invoicing, and advanced financial reporting.', topics: ['Advanced GST filing workflows', 'Multi-currency & branches', 'E-way bill & e-invoicing', 'Audit & financial analysis'] },
  { id: 'tally-with-gst', title: 'Tally with GST', category: 'Accounting', hours: '120 Hours', short: 'Comprehensive business accounting, bookkeeping fundamentals, and GST compliance with Tally.', topics: ['Double-entry bookkeeping', 'Purchase & sales vouchers', 'GST tax computation', 'Balance sheet & P&L'] },
  { id: 'bfsi', title: 'Banking, Financial Services & Insurance (BFSI)', category: 'Accounting', hours: '120 Hours', short: 'Core banking operations, retail finance products, KYC/compliance basics, and insurance workflows.', topics: ['Banking services & accounts', 'KYC & digital banking', 'Loan & credit concepts', 'Insurance fundamentals'] },

  // Database & Analytics (4)
  { id: 'advanced-excel', title: 'Advanced Excel', category: 'Database & Analytics', hours: '120 Hours', short: 'Master lookup formulas, data validation, conditional formatting, pivot tables, and interactive dashboards.', topics: ['XLOOKUP / INDEX-MATCH', 'PivotTables & Slicers', 'Data cleaning & validation', 'Dashboard design'] },
  { id: 'data-entry-mgmt', title: 'Data Entry & Management', category: 'Database & Analytics', hours: '120 Hours', short: 'Structured record keeping, typing accuracy, spreadsheet organization, and digital office documentation.', topics: ['Touch typing accuracy', 'Data formatting standards', 'Spreadsheet automation', 'Document archiving'] },
  { id: 'dbms', title: 'Database Management System (DBMS)', category: 'Database & Analytics', hours: '120 Hours', short: 'Relational database modeling, ER diagrams, SQL queries, joins, normalization, and transactions.', topics: ['ER modeling & schemas', 'SQL CRUD & JOIN queries', 'Normalization (1NF–3NF)', 'ACID & indexing basics'] },
  { id: 'data-analytics-viz', title: 'Data Analytics & Visualization', category: 'Database & Analytics', hours: '120 Hours', short: 'Turn raw datasets into actionable business charts and KPI reports using Excel, Power BI, and SQL basics.', topics: ['Exploratory data analysis', 'Charting best practices', 'Power BI dashboards', 'Storytelling with data'] },

  // Programming (10)
  { id: 'python-programming', title: 'Python Programming', category: 'Programming', hours: '120 Hours', short: 'Build clean Python programs from fundamentals and data structures to OOP, files, and automation scripts.', topics: ['Syntax, loops & functions', 'Lists, dicts & sets', 'OOP in Python', 'File handling & mini scripts'] },
  { id: 'java-programming', title: 'Java Programming', category: 'Programming', hours: '120 Hours', short: 'Master Java syntax, OOP pillars, exception handling, Collections Framework, and backend readiness.', topics: ['Core syntax & JVM', 'OOP & interfaces', 'Collections & generics', 'Exceptions & file I/O'] },
  { id: 'c-programming', title: 'C Programming', category: 'Programming', hours: '120 Hours', short: 'Build strong logic fundamentals with loops, arrays, pointers, functions, structures, and memory basics.', topics: ['Control flow & loops', 'Arrays & strings', 'Pointers & memory', 'Structures & files'] },
  { id: 'cpp-programming', title: 'C++ Programming', category: 'Programming', hours: '120 Hours', short: 'Learn object-oriented C++, STL containers, and structured problem-solving foundations.', topics: ['Classes & inheritance', 'Polymorphism & templates', 'STL vectors/maps/sets', 'Problem solving'] },
  { id: 'dsa-c-cpp', title: 'Data Structures using C & C++', category: 'Programming', hours: '120 Hours', short: 'Master arrays, linked lists, stacks, queues, trees, sorting, searching, and algorithm complexity.', topics: ['Arrays & linked lists', 'Stacks, queues & recursion', 'Trees & graphs basics', 'Sorting & Big-O analysis'] },
  { id: 'html-css', title: 'HTML with CSS', category: 'Programming', hours: '120 Hours', short: 'Design crisp, mobile-responsive websites from scratch using semantic HTML5, Flexbox, and CSS Grid.', topics: ['Semantic HTML5 forms', 'Box model & Flexbox', 'CSS Grid layouts', 'Responsive design'] },
  { id: 'php-programming', title: 'PHP Programming', category: 'Programming', hours: '120 Hours', short: 'Create dynamic server-side web applications connected to MySQL databases with clean validation.', topics: ['PHP syntax & forms', 'Sessions & cookies', 'MySQL PDO connectivity', 'CRUD web apps'] },
  { id: 'csharp-programming', title: 'C# Programming', category: 'Programming', hours: '120 Hours', short: 'Develop structured desktop and web applications using C# syntax, OOP, and .NET fundamentals.', topics: ['C# types & OOP', 'LINQ basics', 'Exception handling', '.NET workflow overview'] },
  { id: 'mobile-app-dev', title: 'Mobile App Development', category: 'Programming', hours: '120 Hours', short: 'Build Android mobile interfaces, navigation flows, local storage, and API-connected apps.', topics: ['App layouts & UI components', 'Navigation & state', 'REST API integration', 'Packaging & testing'] },
  { id: 'scratch-programming', title: 'SCRATCH Programming', category: 'Programming', hours: '60 Hours', short: 'Visual block-based coding designed for school learners and absolute beginners to build logic playfully.', topics: ['Loops & conditions', 'Events & animations', 'Interactive stories', 'Simple game logic'] },

  // Designing (6)
  { id: 'web-designing', title: 'Web Designing', category: 'Designing', hours: '120 Hours', short: 'Craft clean modern website layouts, typography, color systems, and responsive front-end pages.', topics: ['UI layout principles', 'Typography & spacing', 'Responsive HTML/CSS', 'Landing page workflow'] },
  { id: 'graphic-designing', title: 'Graphic Designing', category: 'Designing', hours: '120 Hours', short: 'Create impactful posters, social graphics, logos, and brand assets with strong visual hierarchy.', topics: ['Color theory & typography', 'Composition & grids', 'Brand identity basics', 'Print vs digital exports'] },
  { id: 'adobe-photoshop', title: 'Adobe Photoshop', category: 'Designing', hours: '120 Hours', short: 'Professional image editing, retouching, background masking, layer styles, and digital compositing.', topics: ['Layers & masks', 'Retouching & color grading', 'Selections & composites', 'Banner & social exports'] },
  { id: 'dtp-coreldraw', title: 'DTP CorelDraw', category: 'Designing', hours: '120 Hours', short: 'Design brochures, visiting cards, flyers, banners, and print-ready vector layouts using CorelDraw.', topics: ['Vector drawing tools', 'Typography & alignment', 'Brochures & packaging', 'CMYK print setup'] },
  { id: 'dtp-adobe', title: 'DTP Adobe', category: 'Designing', hours: '120 Hours', short: 'Desktop publishing for books, magazines, flyers, and editorial print layouts using Adobe publishing tools.', topics: ['Master pages & grids', 'Paragraph styles', 'Print prepress checks', 'PDF/CMYK export'] },
  { id: 'content-illustrator', title: 'Content Illustrator', category: 'Designing', hours: '120 Hours', short: 'Build clean vector illustrations, icons, infographics, and scalable digital artwork from scratch.', topics: ['Pen tool & Bezier curves', 'Flat icons & mascots', 'Infographics layout', 'SVG & vector exports'] },

  // Digital Arts (4)
  { id: 'video-editing', title: 'Video Editing', category: 'Digital Arts', hours: '120 Hours', short: 'Master timeline cuts, transitions, audio syncing, color basics, captions, and storytelling edits.', topics: ['Timeline workflow & cuts', 'Audio cleanup & music sync', 'Motion titles & captions', 'Export for web & reels'] },
  { id: 'autocad', title: 'AutoCAD (2D & 3D)', category: 'Digital Arts', hours: '120 Hours', short: 'Technical 2D drafting and 3D modeling fundamentals for civil, mechanical, and architectural plans.', topics: ['Drafting commands & layers', 'Dimensioning & blocks', 'Isometric & 3D views', 'Plotting & sheet export'] },
  { id: '3d-modeling', title: '3D Modeling', category: 'Digital Arts', hours: '120 Hours', short: 'Learn polygon modeling, topology fundamentals, and scene assembly for product & architectural visuals.', topics: ['Primitives & modifiers', 'Mesh topology basics', 'Hard-surface modeling', 'Scene composition'] },
  { id: '3d-lighting-texturing', title: '3D Lighting and Texturing', category: 'Digital Arts', hours: '120 Hours', short: 'Understand UV unwrapping, PBR shaders, lighting rigs, and rendering for crisp 3D presentation.', topics: ['UV mapping fundamentals', 'Materials & PBR textures', 'Studio & natural lighting', 'Render optimization'] },

  // Hardware & Networking (3)
  { id: 'it-hardware-support', title: 'IT Hardware Support', category: 'Hardware & Networking', hours: '120 Hours', short: 'Hands-on PC assembly, motherboard components, BIOS setup, diagnostics, and preventive maintenance.', topics: ['PC parts & assembly', 'BIOS/UEFI configuration', 'Hardware troubleshooting', 'Preventive care'] },
  { id: 'network-support', title: 'Network Support', category: 'Hardware & Networking', hours: '120 Hours', short: 'Understand LAN/WAN topologies, IP addressing, cabling, routers, switches, and network diagnostics.', topics: ['OSI & TCP/IP basics', 'IPv4 subnetting intro', 'Router & switch setup', 'Ping/DNS troubleshooting'] },
  { id: 'desktop-support', title: 'Desktop Support', category: 'Hardware & Networking', hours: '120 Hours', short: 'Install operating systems, drivers, printers, and software while resolving everyday end-user tickets.', topics: ['Windows OS deployment', 'Driver & patch updates', 'Printer & peripheral setup', 'Ticket handling workflow'] },

  // Cyber Security (2)
  { id: 'it-security-support', title: 'IT Security Support', category: 'Cyber Security', hours: '120 Hours', short: 'Safeguard endpoints, configure firewalls, manage access controls, and understand data protection.', topics: ['Endpoint hardening', 'Firewall & VPN basics', 'Backup & recovery plans', 'Access control hygiene'] },
  { id: 'cyber-security', title: 'Cyber Security Essentials', category: 'Cyber Security', hours: '60 Hours', short: 'Core cybersecurity concepts, phishing defense, password hygiene, safe browsing, and ethical basics.', topics: ['Threat landscape overview', 'Phishing & social defense', 'Password & MFA practices', 'Safe network habits'] },

  // Freelancing & Marketing (2)
  { id: 'digital-freelancing', title: 'Digital Freelancing', category: 'Freelancing & Marketing', hours: '60 Hours', short: 'Position your digital skills, build client proposals, communicate clearly, and deliver remote work cleanly.', topics: ['Choosing a service niche', 'Profile & proposal basics', 'Pricing & scoping', 'Client communication'] },
  { id: 'social-media-marketing', title: 'Social Media Marketing', category: 'Freelancing & Marketing', hours: '60 Hours', short: 'Plan content calendars, audience outreach, and campaign tracking for Instagram, YouTube & LinkedIn.', topics: ['Content strategy & hooks', 'Reels & carousel planning', 'Analytics & insights', 'Basic campaign setup'] },

  // Job Readiness (3)
  { id: 'english-communication', title: 'English Communication', category: 'Job Readiness', hours: '120 Hours', short: 'Build fluent spoken English, grammar clarity, business emails, and confident presentation skills.', topics: ['Grammar & vocabulary', 'Spoken fluency drills', 'Email & resume writing', 'Presentation confidence'] },
  { id: 'google-workspace', title: 'Google Workspace Expert', category: 'Job Readiness', hours: '120 Hours', short: 'Master Google Docs, Sheets, Slides, Forms, Drive sharing, and cloud team collaboration workflows.', topics: ['Docs & collaborative editing', 'Sheets formulas & charts', 'Slides & Forms workflows', 'Drive permissions & backup'] },
  { id: 'smart-teacher', title: 'Smart Teacher', category: 'Job Readiness', hours: '60 Hours', short: 'Digital classroom tools, interactive presentations, online quiz creation, and modern teaching methods.', topics: ['Digital lesson design', 'Interactive quizzes & forms', 'Screen recording basics', 'Classroom management tools'] },

  // Management & Emerging Tech (3)
  { id: 'retail-management', title: 'Retail Management', category: 'Management & Emerging Tech', hours: '120 Hours', short: 'Modern store operations, inventory control, POS billing workflows, and customer service excellence.', topics: ['Store operations & display', 'Inventory & stock audits', 'Customer service etiquette', 'Sales tracking basics'] },
  { id: 'iot-basics', title: 'IoT (Internet of Things)', category: 'Management & Emerging Tech', hours: '60 Hours', short: 'Explore sensors, microcontrollers, device connectivity, and smart automation fundamentals.', topics: ['IoT architecture basics', 'Sensors & actuators', 'Data connectivity', 'Smart automation use cases'] },
  { id: 'ai-ml-basics', title: 'AI-ML Basics', category: 'Management & Emerging Tech', hours: '60 Hours', short: 'Beginner-friendly introduction to Artificial Intelligence, Machine Learning, data workflows & modern AI tools.', topics: ['AI vs ML vs Deep Learning', 'Supervised vs Unsupervised', 'Prompting & AI workflows', 'Practical everyday apps'] },
];

export const ADMISSION_STEPS = [
  { step: 1, title: 'Enquiry & Counselling', time: 'Same Day', desc: 'Submit the enquiry form or message Ayush Technologies on WhatsApp. Our team helps you choose the right track and optional subjects.' },
  { step: 2, title: 'Registration & Verification', time: 'Same Day', desc: 'Share basic details and required documents at our Baramunda campus or via official email/WhatsApp to confirm your batch seat.' },
  { step: 3, title: 'Portal & Batch Access', time: 'Within 24 Hours', desc: 'Receive your batch schedule, study plan, and Ayush Technologies LMS login credentials to begin tracking sessions.' },
  { step: 4, title: 'Guided Theory & Lab Classes', time: 'Core Duration', desc: 'Learn step-by-step through practical classroom/hybrid sessions, recorded revision material, and mentor doubt clearing.' },
  { step: 5, title: 'Internal Practice & Assignments', time: 'During Course', desc: 'Complete session-wise typing, MCQ quizzes, and lab exercises (50 internal marks per subject; 20+ required).' },
  { step: 6, title: 'Final Assessment Readiness', time: 'End of Track', desc: 'Review mock MCQ tests, confirm eligibility, and receive exam slot / schedule details with zero hidden fees.' },
  { step: 7, title: 'Final Exam & Evaluation', time: 'Scheduled Cycle', desc: 'Appear for the 60-minute MCQ assessment per subject (50 marks, no negative marking; pass mark 20/50).' },
  { step: 8, title: 'Scorecard & Certificate', time: 'After Evaluation', desc: 'View results and collect your verified digital & printed course certificate from Ayush Technologies, Bhubaneswar.' },
];

export const ADMISSION_FAQS = [
  { q: 'How can I enquire or register for a course?', a: 'Click "Enquire / Register" on any course page or message our Baramunda campus on WhatsApp (+91 99389 14282). There is no online payment gateway on this website.' },
  { q: 'What is the minimum qualification for OS-CIT?', a: '10th pass (Matriculation) is recommended for the certification track. School students below Class 10 can join our School Readiness foundation track.' },
  { q: 'Which documents are usually needed during admission?', a: 'Aadhaar card copy, 10th marksheet/certificate (for certification tracks), passport-size photo, signature, and basic contact/address details.' },
  { q: 'Can fees be paid in installments?', a: 'Yes! OS-CIT (₹2,000 + ₹2,000), OS-CIT A (₹4,500 + ₹1,500 × 3), and OS-CIT A+ (₹5,000 + ₹2,000 × 7) support installment options directly at campus with no extra fee.' },
  { q: 'Is there a seat booking option?', a: 'Yes — learners may reserve an upcoming monthly batch seat between the 1st and 15th of the month and clear the initial installment before the 25th.' },
  { q: 'Are there extra charges for internal or first final exam?', a: 'No — the first assessment registration is included in the stated fee structure. A re-exam fee of ₹250 per subject applies only if absent or unsuccessful.' },
  { q: 'What devices do I need to practice?', a: 'Theory & revision work smoothly on any smartphone, tablet, or laptop. Hands-on lab sessions work best on a Windows 10/11 PC or laptop (also available in our campus lab).' },
  { q: 'Can I choose any optional subjects in OS-CIT A & A+?', a: 'Yes! Choose any 1 optional OCOC subject in OS-CIT A and any 3 optional subjects in OS-CIT A+ from our 42 career-oriented electives.' },
  { q: 'Can I finish OS-CIT A or A+ faster than 6 or 12 months?', a: 'Yes — motivated learners who complete all sessions and internal tasks early may request early assessment eligibility after a minimum of 3 months.' },
  { q: 'Where is Ayush Technologies located?', a: 'BDA Market Complex, Block-A, Baramunda, Bhubaneswar, Odisha 751003. Open Mon – Sat, 10:00 AM – 7:00 PM.' },
];
