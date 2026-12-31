import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Show } from '@clerk/react';

const SAMPLE_BANK = [
  {
    id: 'upsc-polity-amendments',
    exam: 'UPSC',
    subject: 'Polity & Governance',
    topic: 'Constitutional Amendments',
    keywords: ['amendment', 'article 368', 'basic structure', 'polity', 'constitution', 'upsc'],
    pyq: {
      year: 'UPSC Prelims 2023',
      tag: 'GS Paper I · High Frequency',
      question:
        'Consider the following statements regarding a Constitutional Amendment Bill under Article 368: (1) It requires prior permission of the President. (2) There is a provision for a joint sitting in case of deadlock.',
      answer: 'Neither 1 nor 2 is correct. No prior presidential recommendation is needed, and Article 368 has no provision for a joint sitting.',
    },
    expected: {
      tag: 'Expected 2026 · Trend Match',
      probability: '92% Topic Relevance',
      question:
        'With reference to the 106th Constitutional Amendment Act (Nari Shakti Vandan Adhiniyam), examine the ratification requirement by State Legislatures under the proviso to Article 368(2).',
      rationale: 'Combines recent 106th Amendment with classic UPSC Article 368 ratification rules.',
    },
  },
  {
    id: 'gate-cs-dp',
    exam: 'GATE',
    subject: 'Algorithms (CS)',
    topic: 'Dynamic Programming & Time Complexity',
    keywords: ['dp', 'dynamic programming', 'knapsack', 'lcs', 'algorithms', 'complexity', 'gate'],
    pyq: {
      year: 'GATE CS 2022',
      tag: '2 Marks · Numerical',
      question:
        'What is the worst-case time complexity of solving the 0/1 Knapsack problem with n items and capacity W using bottom-up dynamic programming, and when is it pseudo-polynomial?',
      answer: 'O(nW) time. Because W is exponential in the number of bits needed to represent W (log W), the algorithm is pseudo-polynomial.',
    },
    expected: {
      tag: 'Expected 2026 · Pattern Shift',
      probability: '89% Topic Relevance',
      question:
        'Given a DAG with weighted edges, compare the space-optimized DP recurrence for Longest Path vs. Matrix Chain Multiplication when subproblem dependencies span k diagonals.',
      rationale: 'GATE CS increasingly tests space-complexity trade-offs in DP table compression.',
    },
  },
  {
    id: 'upsc-econ-rbi',
    exam: 'UPSC',
    subject: 'Indian Economy',
    topic: 'Monetary Policy & RBI Tools',
    keywords: ['rbi', 'repo', 'inflation', 'monetary policy', 'sdf', 'economy', 'upsc'],
    pyq: {
      year: 'UPSC Prelims 2022',
      tag: 'GS Paper I · Concept',
      question:
        'In India, which of the following is/are the objective(s) of the Standing Deposit Facility (SDF) introduced by the Reserve Bank of India?',
      answer: 'Absorbing excess liquidity from the banking system without providing collateral (government securities), acting as the floor of the LAF corridor.',
    },
    expected: {
      tag: 'Expected 2026 · Macro Link',
      probability: '90% Topic Relevance',
      question:
        'If the RBI shifts its stance from "withdrawal of accommodation" to "neutral" amid sticky food inflation, how do SDF and VRRR operations transmit to overnight call money rates?',
      rationale: 'Liquidity management instruments have appeared in 4 of the last 5 UPSC Prelims.',
    },
  },
  {
    id: 'gate-os-deadlock',
    exam: 'GATE',
    subject: 'Operating Systems (CS)',
    topic: 'OS Deadlocks & Synchronization',
    keywords: ['deadlock', 'banker', 'semaphore', 'os', 'operating system', 'gate', 'mutex'],
    pyq: {
      year: 'GATE CS 2023',
      tag: '2 Marks · Conceptual',
      question:
        'A system has 3 processes each needing at most R units of a single resource type. What is the minimum number of resource units required to guarantee the system is deadlock-free?',
      answer: '3(R - 1) + 1 = 3R - 2 units, applying the pigeonhole principle to prevent circular wait.',
    },
    expected: {
      tag: 'Expected 2026 · Multi-Concept',
      probability: '87% Topic Relevance',
      question:
        'Consider a multi-resource Banker’s Algorithm state where one process dynamically increases its Max claim mid-execution. Determine the minimal safe-sequence invariant.',
      rationale: 'Combines classic resource-allocation math with safety-algorithm edge cases.',
    },
  },
  {
    id: 'jee-electrostatics',
    exam: 'JEE',
    subject: 'Physics',
    topic: 'Gauss Law & Electrostatics',
    keywords: ['gauss', 'electrostatics', 'flux', 'electric field', 'jee'],
    pyq: {
      year: 'JEE Main 2023',
      tag: 'Physics · Numerical',
      question:
        'A point charge q is placed at one corner of a cube of side a. What is the electric flux passing through each of the three faces of the cube not touching the charge?',
      answer: 'q / (24ε₀). By symmetry, 3 faces touching the corner have zero flux, and the total flux through the cube is q/8ε₀ shared equally among the remaining 3 faces.',
    },
    expected: {
      tag: 'Expected 2026 · Trend Match',
      probability: '91% Topic Relevance',
      question:
        'A non-uniform electric field E = (axî + byĵ) passes through a hollow cube of side L. Calculate the net charge enclosed inside the cube.',
      rationale: 'JEE Main & Advanced frequently pair Gauss Law with variable-field integration.',
    },
  },
  {
    id: 'neet-genetics',
    exam: 'NEET',
    subject: 'Biology (Botany)',
    topic: 'Molecular Basis of Inheritance (Lac Operon)',
    keywords: ['lac operon', 'dna', 'rna', 'transcription', 'neet', 'biology'],
    pyq: {
      year: 'NEET UG 2023',
      tag: 'Biology · NCERT Line',
      question:
        'In the Lac Operon of E. coli, what is the role of the repressor protein encoded by the i gene in the absence of lactose (inducer)?',
      answer: 'It binds to the operator region (o) of the operon and prevents RNA polymerase from transcribing the structural genes (z, y, a).',
    },
    expected: {
      tag: 'Expected 2026 · High Yield',
      probability: '94% Topic Relevance',
      question:
        'If a mutation prevents allolactose from binding to the lac repressor protein, what will be the expression status of β-galactosidase and permease in the presence of lactose?',
      rationale: 'Assertion-Reason questions on Lac Operon mutations are recurring NEET UG favorites.',
    },
  },
];

const TRENDING_CHIPS = [
  'Constitutional Amendments',
  'Dynamic Programming',
  'Gauss Law',
  'Lac Operon',
];

const Landing = () => {
  const [selectedExam, setSelectedExam] = useState('ALL');
  const [query, setQuery] = useState('');
  const [revealedAnswers, setRevealedAnswers] = useState({});

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SAMPLE_BANK.filter((item) => {
      const matchesExam = selectedExam === 'ALL' || item.exam === selectedExam;
      if (!matchesExam) return false;
      if (!q) return true;
      return (
        item.topic.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.pyq.question.toLowerCase().includes(q) ||
        item.expected.question.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.includes(q))
      );
    });
  }, [selectedExam, query]);

  const toggleAnswer = (id) => {
    setRevealedAnswers((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <main className="text-slate-900 dark:text-slate-100">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-indigo-50/70 via-white/80 to-transparent px-4 pt-14 pb-16 sm:px-6 lg:px-8 dark:border-slate-800/80 dark:from-indigo-500/10 dark:via-slate-900/60 dark:to-transparent">
        <div className="mx-auto max-w-5xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-xs dark:border-indigo-800/70 dark:bg-slate-800/80 dark:text-indigo-300">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Built for UPSC, GATE, JEE &amp; NEET Aspirants
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
            Search any topic or PYQ.
            <span className="block bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-400">
              Get Related PYQs &amp; Expected Questions.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            Stop digging through scattered PDFs. Enter a syllabus topic, concept, or past-year
            question to instantly surface matched Previous Year Questions alongside high-probability
            expected questions.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-indigo-500/25 transition-all hover:from-indigo-400 hover:to-indigo-500 active:scale-[0.98]"
            >
              Start Searching Free
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
            <a
              href="#search-preview"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Try Interactive Demo
            </a>
          </div>
        </div>

        {/* Interactive Search & Preview Demo */}
        <div id="search-preview" className="mx-auto mt-14 max-w-6xl">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-200/50 sm:p-6 dark:border-slate-700/70 dark:bg-slate-800/65 dark:backdrop-blur-md dark:shadow-2xl dark:shadow-black/30">
            {/* Controls */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              {/* Exam Filter */}
              <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
                {[
                  { id: 'ALL', label: 'All Exams' },
                  { id: 'UPSC', label: 'UPSC CSE' },
                  { id: 'GATE', label: 'GATE' },
                  { id: 'JEE', label: 'JEE' },
                  { id: 'NEET', label: 'NEET' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedExam(tab.id)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                      selectedExam === tab.id
                        ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-800 dark:text-indigo-400'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Search Input */}
              <div className="relative flex-1 md:max-w-md">
                <svg
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z"
                  />
                </svg>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search topic or PYQ (e.g. Article 368, Knapsack, RBI)..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-9 pl-10 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-indigo-400"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-xs font-medium text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* Trending Topic Chips */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Try searching:
              </span>
              {TRENDING_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setQuery(chip)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-700 dark:hover:text-indigo-300"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Results Grid */}
            <div className="mt-6 space-y-5">
              {filteredItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    No sample topics matched &ldquo;{query}&rdquo;.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setSelectedExam('ALL');
                    }}
                    className="mt-2 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                filteredItems.slice(0, 2).map((item) => {
                  const isOpen = !!revealedAnswers[item.id];
                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700/80 dark:bg-slate-900/60"
                    >
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                              item.exam === 'UPSC'
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                                : 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300'
                            }`}
                          >
                            {item.exam}
                          </span>
                          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            {item.subject}
                          </span>
                          <span className="text-slate-300 dark:text-slate-600">•</span>
                          <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                            {item.topic}
                          </span>
                        </div>
                      </div>

                      <div className="grid gap-4 lg:grid-cols-2">
                        {/* Related PYQ Card */}
                        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
                          <div>
                            <div className="mb-2 flex items-center justify-between gap-2">
                              <span className="text-xs font-bold tracking-wide text-indigo-600 uppercase dark:text-indigo-400">
                                Related PYQ
                              </span>
                              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                                {item.pyq.year} · {item.pyq.tag}
                              </span>
                            </div>
                            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                              {item.pyq.question}
                            </p>
                          </div>

                          <div className="mt-3 border-t border-slate-100 pt-3 dark:border-slate-700">
                            <button
                              type="button"
                              onClick={() => toggleAnswer(item.id)}
                              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                            >
                              {isOpen ? 'Hide Answer & Key Concept ▲' : 'View Answer & Key Concept ▼'}
                            </button>
                            {isOpen && (
                              <p className="mt-2 rounded-lg bg-indigo-50/70 p-2.5 text-xs leading-relaxed text-slate-700 dark:bg-indigo-950/40 dark:text-slate-300">
                                {item.pyq.answer}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Expected Question Card */}
                        <div className="flex flex-col justify-between rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4 dark:border-emerald-800/60 dark:bg-emerald-950/20">
                          <div>
                            <div className="mb-2 flex items-center justify-between gap-2">
                              <span className="text-xs font-bold tracking-wide text-emerald-700 uppercase dark:text-emerald-400">
                                Expected Question
                              </span>
                              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300">
                                {item.expected.probability}
                              </span>
                            </div>
                            <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                              {item.expected.question}
                            </p>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2 border-t border-emerald-200/60 pt-3 dark:border-emerald-800/50">
                            <span className="text-xs text-slate-600 dark:text-slate-400">
                              {item.expected.rationale}
                            </span>
                            <Link
                              to="/register"
                              className="shrink-0 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                            >
                              Practice →
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Exam Tracks Section */}
      <section id="exam-tracks" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Four Competitive Exams. One Focused Workspace.
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base dark:text-slate-300">
            Tailored question mapping for both analytical civil services and technical engineering
            assessments.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {/* UPSC Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-800/60">
            <div className="flex items-center justify-between">
              <span className="rounded-lg bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                UPSC CSE
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Prelims &amp; Mains (GS I–IV)
              </span>
            </div>
            <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
              Civil Services Examination
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Connect static syllabus topics (Polity, Economy, Environment, Modern History) with
              multi-statement Prelims PYQs and current-affairs-linked expected questions.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                Topic-tagged Prelims &amp; Mains PYQ archive
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                Elimination &amp; concept-trap breakdown
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                High-yield expected questions from recurring themes
              </li>
            </ul>
          </div>

          {/* GATE Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-800/60">
            <div className="flex items-center justify-between">
              <span className="rounded-lg bg-sky-100 px-3 py-1 text-xs font-bold text-sky-800 dark:bg-sky-900/40 dark:text-sky-300">
                GATE
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                CS · ECE · EE · ME · CE
              </span>
            </div>
            <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
              Graduate Aptitude Test in Engineering
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Search core engineering subjects, formulas, or numerical concepts to review past
              IIT-set GATE questions and practice fresh MSQ/NAT expected variations.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                1-mark &amp; 2-mark MCQ, MSQ, and NAT PYQs
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                Engineering Mathematics &amp; General Aptitude coverage
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                Expected variations modeled on recent IIT paper trends
              </li>
            </ul>
          </div>

          {/* JEE Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-800/60">
            <div className="flex items-center justify-between">
              <span className="rounded-lg bg-violet-100 px-3 py-1 text-xs font-bold text-violet-800 dark:bg-violet-900/40 dark:text-violet-300">
                JEE
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Main &amp; Advanced
              </span>
            </div>
            <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
              Joint Entrance Examination
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Search Physics, Chemistry, and Mathematics concepts to get NTA &amp; IIT JEE PYQs
              alongside multi-concept numerical and MCQ expected questions.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                Chapter-wise JEE Main &amp; Advanced PYQs
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                Step-by-step formula &amp; derivation solutions
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                High-yield expected numericals &amp; MCQs
              </li>
            </ul>
          </div>

          {/* NEET Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-800/60">
            <div className="flex items-center justify-between">
              <span className="rounded-lg bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                NEET UG
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Physics · Chemistry · Biology
              </span>
            </div>
            <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
              National Eligibility cum Entrance Test
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Master NCERT-aligned Botany, Zoology, Physics, and Chemistry with past NEET PYQs and
              statement-based expected questions.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                NCERT-mapped Biology, Physics &amp; Chemistry PYQs
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                Assertion-Reason &amp; statement-type practice
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                Expected questions from high-weightage chapters
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-t border-slate-200/80 bg-white/70 px-4 py-16 sm:px-6 lg:px-8 dark:border-slate-800/80 dark:bg-slate-900/40"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              From Topic Search to Exam Readiness in 3 Steps
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Search a Topic or PYQ',
                desc: 'Type a syllabus keyword like "Preamble" or "Paging", or paste a previous year question you are revising.',
              },
              {
                step: '02',
                title: 'Review Matched PYQs',
                desc: 'See how UPSC or GATE tested that exact concept across years, complete with crisp explanations.',
              },
              {
                step: '03',
                title: 'Solve Expected Questions',
                desc: 'Test yourself on newly framed expected questions built around emerging exam patterns and weightage.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <span className="inline-block rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                  Step {item.step}
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA (hidden when signed in) */}
      <Show when="signed-out">
        <section className="px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl rounded-2xl bg-indigo-600 px-6 py-10 text-center text-white shadow-lg shadow-indigo-600/20 sm:px-12">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Ready to upgrade your UPSC &amp; GATE revision?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-indigo-100 sm:text-base">
              Create a free account to search the full PYQ bank, bookmark weak topics, and practice
              expected questions.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/register"
                className="rounded-xl bg-white px-6 py-3 text-sm font-semibold text-indigo-600 transition-colors hover:bg-indigo-50"
              >
                Create Free Account
              </Link>
              <Link
                to="/login"
                className="rounded-xl border border-indigo-400 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
              >
                Sign In
              </Link>
            </div>
          </div>
        </section>
      </Show>
    </main>
  );
};

export default Landing;
