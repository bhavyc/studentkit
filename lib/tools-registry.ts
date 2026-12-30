import { EXTRA_100_TOOLS } from "@/lib/tools-extra-definitions";

export type CategorySlug =
  | "pdf-tools"
  | "study-tools"
  | "assignment-tools"
  | "academic-calculators"
  | "productivity-tools"
  | "citation-tools"
  | "student-utilities";

export type ToolIconName =
  | "FileStack"
  | "Scissors"
  | "Minimize2"
  | "RotateCw"
  | "Image"
  | "FileImage"
  | "FileOutput"
  | "FileMinus"
  | "FileText"
  | "Type"
  | "AlignLeft"
  | "FileCode"
  | "Layers"
  | "CheckSquare"
  | "Timer"
  | "BookOpenCheck"
  | "FolderKanban"
  | "Award"
  | "HeartHandshake"
  | "Calculator"
  | "GraduationCap"
  | "Percent"
  | "CalendarCheck"
  | "Target"
  | "ArrowLeftRight"
  | "CalendarRange"
  | "Hourglass"
  | "ListTodo"
  | "Quote"
  | "BookMarked"
  | "QrCode"
  | "Scale"
  | "Stamp"
  | "SlidersHorizontal"
  | "LayoutGrid"
  | "PenTool"
  | "FileSearch"
  | "GitCompareArrows"
  | "FileCheck2"
  | "Palette"
  | "Regex"
  | "KeyRound"
  | "Braces"
  | "ShieldCheck"
  | "Hash"
  | "CalendarClock"
  | "Binary"
  | "Crop"
  | "BarChart3"
  | "Sigma"
  | "Coins"
  | "Globe"
  | "Ruler"
  | "Weight"
  | "Thermometer"
  | "Gauge"
  | "Droplet"
  | "HardDrive"
  | "Clock"
  | "Zap"
  | "Compass"
  | "Activity"
  | "Divide"
  | "FlaskConical"
  | "Dices"
  | "HeartPulse"
  | "Tag"
  | "DollarSign"
  | "Link2"
  | "ListOrdered"
  | "Search"
  | "Sparkles"
  | "Table"
  | "Code2"
  | "FileCode2"
  | "Wand2"
  | "BookOpen"
  | "NotebookPen"
  | "Keyboard"
  | "FilePlus2";

export interface ToolCategory {
  slug: CategorySlug;
  name: string;
  shortName: string;
  description: string;
  accentColor: string;
  iconName: ToolIconName;
}

export interface ToolFAQ {
  q: string;
  a: string;
}

export interface ToolDefinition {
  slug: string;
  title: string;
  shortTitle: string;
  category: CategorySlug;
  description: string;
  tagline: string;
  iconName: ToolIconName;
  popular?: boolean;
  recentlyAdded?: boolean;
  keywords: string[];
  instructions: string[];
  faqs: ToolFAQ[];
  relatedSlugs: string[];
}

export const CATEGORIES: ToolCategory[] = [
  {
    slug: "pdf-tools",
    name: "PDF Tools",
    shortName: "PDF",
    description:
      "Merge, split, compress, rotate, extract, delete, and convert PDFs directly in your browser without uploading files.",
    accentColor: "text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border-rose-200/70 dark:border-rose-900/50",
    iconName: "FileStack",
  },
  {
    slug: "study-tools",
    name: "Study Tools",
    shortName: "Study",
    description:
      "Write cleaner essays, format lecture notes, export Markdown to PDF, build flashcards and quizzes, and focus with Pomodoro.",
    accentColor: "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 border-blue-200/70 dark:border-blue-900/50",
    iconName: "Layers",
  },
  {
    slug: "assignment-tools",
    name: "Assignment Tools",
    shortName: "Assignments",
    description:
      "Generate clean, print-ready assignment cover pages, project report covers, certificates, and acknowledgement pages as PDFs.",
    accentColor: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-200/70 dark:border-amber-900/50",
    iconName: "BookOpenCheck",
  },
  {
    slug: "academic-calculators",
    name: "Academic Calculators",
    shortName: "Calculators",
    description:
      "Calculate CGPA, SGPA, percentages, and attendance targets with configurable international grading scales.",
    accentColor: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200/70 dark:border-emerald-900/50",
    iconName: "Calculator",
  },
  {
    slug: "productivity-tools",
    name: "Productivity Tools",
    shortName: "Productivity",
    description:
      "Organize weekly class timetables, track exam countdowns, and manage daily study goals with automatic local saving.",
    accentColor: "text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/40 border-violet-200/70 dark:border-violet-900/50",
    iconName: "CalendarRange",
  },
  {
    slug: "citation-tools",
    name: "Citation Tools",
    shortName: "Citations",
    description:
      "Format accurate APA 7th and MLA 9th edition references and in-text citations for books, websites, and journal articles.",
    accentColor: "text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/40 border-cyan-200/70 dark:border-cyan-900/50",
    iconName: "Quote",
  },
  {
    slug: "student-utilities",
    name: "Student Utilities",
    shortName: "Utilities",
    description:
      "Everyday utilities for campus life, presentations, and STEM coursework including QR codes and unit conversions.",
    accentColor: "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200/70 dark:border-indigo-900/50",
    iconName: "QrCode",
  },
];

export const TOOLS: ToolDefinition[] = [
  // A. PDF Tools
  {
    slug: "merge-pdf",
    title: "Merge PDF",
    shortTitle: "Merge PDF",
    category: "pdf-tools",
    description:
      "Combine multiple PDF files into one unified document in any order, processed 100% locally in your browser.",
    tagline: "Combine multiple PDFs in custom order with zero uploads.",
    iconName: "FileStack",
    popular: true,
    keywords: ["merge", "combine", "join", "pdf", "assignments", "append"],
    instructions: [
      "Drag and drop or select two or more PDF files from your device.",
      "Reorder files using the up and down controls to set the exact page sequence.",
      "Click Merge PDFs to assemble the document locally and download the combined PDF.",
    ],
    faqs: [
      {
        q: "Are my PDFs uploaded to a server?",
        a: "No. Merging happens entirely in your browser memory using pdf-lib. Your files never leave your device.",
      },
      {
        q: "Is there a limit on how many PDFs I can merge?",
        a: "You can merge as many files as your browser memory supports (recommended up to 50 MB per file for smooth performance).",
      },
      {
        q: "Will text remain selectable after merging?",
        a: "Yes. Vector text, links, and fonts are preserved directly from the original PDFs.",
      },
    ],
    relatedSlugs: ["split-pdf", "compress-pdf", "extract-pdf-pages", "jpg-to-pdf"],
  },
  {
    slug: "split-pdf",
    title: "Split PDF",
    shortTitle: "Split PDF",
    category: "pdf-tools",
    description:
      "Split a multi-page PDF into individual pages, fixed page chunks, or custom page ranges and download as a ZIP.",
    tagline: "Break large lecture packs or textbooks into smaller PDFs.",
    iconName: "Scissors",
    popular: true,
    keywords: ["split", "separate", "divide", "pdf", "chapters", "pages"],
    instructions: [
      "Upload a multi-page PDF file from your computer or tablet.",
      "Choose a split mode: every page individually, fixed chunk size, or custom ranges like 1-3, 4-8.",
      "Click Split PDF to generate the output files and download individually or together as a ZIP archive.",
    ],
    faqs: [
      {
        q: "How do custom page ranges work?",
        a: "Enter comma-separated ranges such as 1-4, 5-10, 12. Each range becomes its own standalone PDF file.",
      },
      {
        q: "Can I split a 100-page textbook chapter?",
        a: "Yes. Browser-side splitting is fast and handles large documents without uploading anything online.",
      },
    ],
    relatedSlugs: ["extract-pdf-pages", "delete-pdf-pages", "merge-pdf", "pdf-to-jpg"],
  },
  {
    slug: "compress-pdf",
    title: "Compress PDF",
    shortTitle: "Compress PDF",
    category: "pdf-tools",
    description:
      "Reduce PDF file size for portal uploads using structural optimization or adjustable page quality compression.",
    tagline: "Shrink oversized assignment PDFs to meet upload limits.",
    iconName: "Minimize2",
    popular: true,
    keywords: ["compress", "shrink", "reduce", "size", "pdf", "upload"],
    instructions: [
      "Select a PDF file you want to make smaller.",
      "Pick Lossless Structure Optimization (keeps selectable text) or Image Quality Compression (best for scanned PDFs).",
      "Run compression to compare original vs. compressed size and download the result.",
    ],
    faqs: [
      {
        q: "Which compression mode should I pick?",
        a: "Use Lossless Optimization first for text-heavy typed assignments. For scanned notes or image-heavy slides, choose Medium or Strong compression.",
      },
      {
        q: "What if my PDF is already tightly compressed?",
        a: "If lossless optimization cannot reduce the file further, switch to Image Compression mode and lower the quality/DPI slider.",
      },
    ],
    relatedSlugs: ["merge-pdf", "pdf-to-jpg", "jpg-to-pdf", "split-pdf"],
  },
  {
    slug: "rotate-pdf",
    title: "Rotate PDF",
    shortTitle: "Rotate PDF",
    category: "pdf-tools",
    description:
      "Fix sideways or upside-down scanned pages by rotating all pages or specific page ranges by 90, 180, or 270 degrees.",
    tagline: "Rotate all or selected PDF pages cleanly in seconds.",
    iconName: "RotateCw",
    keywords: ["rotate", "orientation", "landscape", "portrait", "scan", "pdf"],
    instructions: [
      "Upload the PDF whose page orientation needs adjustment.",
      "Choose rotation angle (90° clockwise, 180°, or 270° / 90° counter-clockwise) and apply to all or specific pages.",
      "Process and download your corrected PDF immediately.",
    ],
    faqs: [
      {
        q: "Can I rotate only a few sideways pages?",
        a: "Yes. Switch the target option to Specific Pages and enter page numbers or ranges like 2, 5-7.",
      },
      {
        q: "Does rotating a PDF reduce quality?",
        a: "No. Rotation updates the PDF page rotation metadata losslessly without re-encoding content.",
      },
    ],
    relatedSlugs: ["delete-pdf-pages", "extract-pdf-pages", "merge-pdf", "compress-pdf"],
  },
  {
    slug: "pdf-to-jpg",
    title: "PDF to JPG",
    shortTitle: "PDF to JPG",
    category: "pdf-tools",
    description:
      "Render PDF pages as crisp JPG images right in your browser with configurable resolution and instant ZIP download.",
    tagline: "Convert lecture slides or PDF pages into high-res JPG images.",
    iconName: "Image",
    popular: true,
    keywords: ["pdf", "jpg", "jpeg", "image", "convert", "render", "slides"],
    instructions: [
      "Upload a PDF file to inspect its total page count.",
      "Select resolution scale (1x, 1.5x, 2x) and JPEG quality, plus optional page range.",
      "Convert pages to JPG, preview them, and download individual images or all pages in a ZIP.",
    ],
    faqs: [
      {
        q: "How does StudentKit convert PDF to JPG without a server?",
        a: "It uses Mozilla's open-source PDF.js engine inside your browser to render each page onto an HTML5 canvas and export JPG images.",
      },
      {
        q: "Which resolution should I choose?",
        a: "1.5x is great for notes and messaging apps; 2x gives sharper text for presentations or printing.",
      },
    ],
    relatedSlugs: ["jpg-to-pdf", "split-pdf", "extract-pdf-pages", "compress-pdf"],
  },
  {
    slug: "jpg-to-pdf",
    title: "JPG to PDF",
    shortTitle: "JPG to PDF",
    category: "pdf-tools",
    description:
      "Turn photos of handwritten notes, lab sheets, or JPG/PNG images into a clean, single A4 or Letter PDF document.",
    tagline: "Convert handwritten note photos into an assignment PDF.",
    iconName: "FileImage",
    popular: true,
    keywords: ["jpg", "png", "image", "to pdf", "scan", "notes", "photos"],
    instructions: [
      "Select one or more JPG or PNG images from your device.",
      "Reorder the images and choose page size (A4, US Letter, or Fit to Image) and margin.",
      "Click Create PDF to generate and download your combined document.",
    ],
    faqs: [
      {
        q: "Can I mix JPG and PNG images?",
        a: "Yes. Both JPG/JPEG and PNG images are supported in the same PDF.",
      },
      {
        q: "Which page size works best for college portals?",
        a: "A4 or US Letter with subtle margins keeps multi-page handwritten scans uniform when printed or graded.",
      },
    ],
    relatedSlugs: ["pdf-to-jpg", "compress-pdf", "merge-pdf", "assignment-cover-page"],
  },
  {
    slug: "extract-pdf-pages",
    title: "Extract PDF Pages",
    shortTitle: "Extract PDF Pages",
    category: "pdf-tools",
    description:
      "Pull only the pages you need from a large PDF into a brand-new clean PDF file.",
    tagline: "Save specific pages or ranges from any PDF document.",
    iconName: "FileOutput",
    keywords: ["extract", "pages", "subset", "pdf", "chapter", "select"],
    instructions: [
      "Upload a PDF file to view its page count and visual page picker.",
      "Click pages in the grid or type ranges (e.g., 1, 3-5, 9) to select pages to keep.",
      "Click Extract Pages to download a new PDF containing only your selected pages.",
    ],
    faqs: [
      {
        q: "Does extracting pages alter my original file?",
        a: "No. Your original file on disk is never modified; StudentKit creates a new PDF containing only the selected pages.",
      },
      {
        q: "Can I preserve a custom page order?",
        a: "Pages are extracted in the order specified in your range input or ascending page selection.",
      },
    ],
    relatedSlugs: ["delete-pdf-pages", "split-pdf", "merge-pdf", "rotate-pdf"],
  },
  {
    slug: "delete-pdf-pages",
    title: "Delete PDF Pages",
    shortTitle: "Delete PDF Pages",
    category: "pdf-tools",
    description:
      "Remove unwanted blank pages, cover sheets, or extra slides from a PDF quickly and privately.",
    tagline: "Strip unwanted pages from PDFs in one click.",
    iconName: "FileMinus",
    keywords: ["delete", "remove", "pages", "trim", "clean", "pdf"],
    instructions: [
      "Upload the PDF file you want to trim.",
      "Select the pages to remove via the interactive grid or by typing ranges (e.g. 2, 7-9).",
      "Click Remove Selected Pages and download the cleaned PDF.",
    ],
    faqs: [
      {
        q: "What happens if I select every page?",
        a: "StudentKit prevents exporting an empty zero-page PDF and reminds you to keep at least one page.",
      },
      {
        q: "Are bookmarks or text on remaining pages kept?",
        a: "Yes, remaining pages retain their original vector text and formatting.",
      },
    ],
    relatedSlugs: ["extract-pdf-pages", "split-pdf", "rotate-pdf", "compress-pdf"],
  },

  // B. Study Tools
  {
    slug: "word-counter",
    title: "Word Counter",
    shortTitle: "Word Counter",
    category: "study-tools",
    description:
      "Count words, characters, sentences, paragraphs, reading time, speaking time, and top keyword density in real time.",
    tagline: "Instant essay word count, reading time, and readability stats.",
    iconName: "FileText",
    popular: true,
    keywords: ["word", "counter", "essay", "reading time", "characters", "paragraphs"],
    instructions: [
      "Paste or type your essay, abstract, or assignment text into the editor.",
      "Review real-time counts for words, characters, sentences, paragraphs, and estimated reading/speaking duration.",
      "Check top repeated words to refine vocabulary, or copy/export your text.",
    ],
    faqs: [
      {
        q: "How is reading time calculated?",
        a: "Reading time uses an average academic reading pace of 200 words per minute, and speaking time uses 130 words per minute.",
      },
      {
        q: "Is my essay saved anywhere?",
        a: "Your text stays inside your browser session and is never sent to any external API.",
      },
    ],
    relatedSlugs: ["character-counter", "notes-formatter", "markdown-to-pdf", "apa-citation-generator"],
  },
  {
    slug: "character-counter",
    title: "Character Counter",
    shortTitle: "Character Counter",
    category: "study-tools",
    description:
      "Measure characters with and without spaces, bytes, lines, and live limits for university forms, abstracts, and social bios.",
    tagline: "Track exact character limits with or without spaces.",
    iconName: "Type",
    keywords: ["character", "counter", "length", "limit", "spaces", "abstract"],
    instructions: [
      "Type or paste your text into the input box.",
      "Set a custom target character limit (e.g., 250, 500, or 1,500 characters) to track remaining space.",
      "Use quick case or whitespace cleanup buttons and copy your final text.",
    ],
    faqs: [
      {
        q: "What is the difference between characters with and without spaces?",
        a: "Some scholarship and portal text boxes count spaces toward the limit, while others ignore whitespace. StudentKit shows both side by side.",
      },
      {
        q: "Does it count line breaks accurately?",
        a: "Yes, line count, word count, UTF-8 byte size, and punctuation count are updated live.",
      },
    ],
    relatedSlugs: ["word-counter", "notes-formatter", "apa-citation-generator", "mla-citation-generator"],
  },
  {
    slug: "notes-formatter",
    title: "Notes Formatter",
    shortTitle: "Notes Formatter",
    category: "study-tools",
    description:
      "Clean messy lecture notes: fix spacing, remove duplicate lines, convert tabs/bullets, structure headings, or apply clean text cases.",
    tagline: "Turn messy copied notes into clean, readable study material.",
    iconName: "AlignLeft",
    recentlyAdded: true,
    keywords: ["notes", "formatter", "clean", "bullets", "markdown", "lecture"],
    instructions: [
      "Paste raw lecture transcripts, copied PDF text, or unformatted class notes.",
      "Toggle formatting rules like Fix Broken Line Wraps, Normalize Bullets, Remove Duplicate Lines, or Trim Extra Spaces.",
      "Copy the formatted output or send it directly to Markdown/Text download.",
    ],
    faqs: [
      {
        q: "Can it fix hard line breaks copied from PDFs?",
        a: "Yes! Enable 'Unwrap PDF Line Breaks' to merge broken mid-sentence lines into clean paragraphs while preserving headings and lists.",
      },
      {
        q: "Are my notes stored locally?",
        a: "Optionally saved in LocalStorage so you don't lose work on refresh, with one-click reset.",
      },
    ],
    relatedSlugs: ["markdown-to-pdf", "word-counter", "flashcard-maker", "quiz-maker"],
  },
  {
    slug: "markdown-to-pdf",
    title: "Markdown to PDF",
    shortTitle: "Markdown to PDF",
    category: "study-tools",
    description:
      "Write or paste Markdown study notes with live preview and export them as a crisp, selectable-text PDF document.",
    tagline: "Convert Markdown notes into clean formatted PDF handouts.",
    iconName: "FileCode",
    popular: true,
    keywords: ["markdown", "pdf", "notes", "export", "headings", "code"],
    instructions: [
      "Write Markdown in the editor or load a sample study guide.",
      "Inspect the live formatted preview and customize document title, paper size (A4/Letter), and font size.",
      "Click Export PDF to generate and download a crisp multi-page PDF.",
    ],
    faqs: [
      {
        q: "Which Markdown features are supported?",
        a: "Headings (H1–H4), paragraphs, bold/italic/inline code, bullet & numbered lists, blockquotes, fenced code blocks, and horizontal rules.",
      },
      {
        q: "Is the exported PDF selectable text or a screenshot?",
        a: "StudentKit renders Markdown tokens directly into jsPDF text commands, producing sharp, searchable, selectable-text PDFs.",
      },
    ],
    relatedSlugs: ["notes-formatter", "word-counter", "assignment-cover-page", "merge-pdf"],
  },
  {
    slug: "flashcard-maker",
    title: "Flashcard Maker",
    shortTitle: "Flashcard Maker",
    category: "study-tools",
    description:
      "Create custom study decks, flip cards with keyboard shortcuts, mark mastery status, shuffle decks, and export/import JSON.",
    tagline: "Build active-recall flashcard decks saved on your device.",
    iconName: "Layers",
    popular: true,
    keywords: ["flashcards", "active recall", "study", "decks", "memorize", "exam"],
    instructions: [
      "Create a deck or use the preloaded sample deck, then add question-and-answer flashcards.",
      "Switch to Study Mode to flip cards, mark them as Mastered or Needs Review, and shuffle the deck.",
      "Your decks are automatically saved in LocalStorage and can be exported as JSON.",
    ],
    faqs: [
      {
        q: "Do my flashcards disappear when I close the tab?",
        a: "No. Flashcard decks are persisted in your browser's LocalStorage on your device.",
      },
      {
        q: "Can I bulk-import cards from notes?",
        a: "Yes! Use the Bulk Import box with 'Question | Answer' per line to generate dozens of cards in seconds.",
      },
    ],
    relatedSlugs: ["quiz-maker", "pomodoro-timer", "exam-countdown", "daily-study-planner"],
  },
  {
    slug: "quiz-maker",
    title: "Quiz Maker",
    shortTitle: "Quiz Maker",
    category: "study-tools",
    description:
      "Author multiple-choice practice quizzes, take timed or untimed tests, get instant grading with explanations, and track accuracy.",
    tagline: "Create and practice self-graded multiple-choice quizzes.",
    iconName: "CheckSquare",
    recentlyAdded: true,
    keywords: ["quiz", "mcq", "practice test", "exam prep", "questions"],
    instructions: [
      "Add multiple-choice questions with 2–4 options, mark the correct answer, and optionally add an explanation.",
      "Click Start Quiz to take the interactive test and submit answers.",
      "Review your score, detailed answer breakdown, and retake or shuffle anytime.",
    ],
    faqs: [
      {
        q: "Can I import or export quizzes?",
        a: "Yes. You can export your quiz as JSON to share with classmates or back it up.",
      },
      {
        q: "Does it save my created questions?",
        a: "Yes, questions are stored in LocalStorage until you reset or clear site data.",
      },
    ],
    relatedSlugs: ["flashcard-maker", "pomodoro-timer", "exam-countdown", "notes-formatter"],
  },
  {
    slug: "pomodoro-timer",
    title: "Pomodoro Timer",
    shortTitle: "Pomodoro Timer",
    category: "study-tools",
    description:
      "Stay focused with customizable Focus, Short Break, and Long Break intervals, session counter, task label, and gentle Web Audio chime.",
    tagline: "Distraction-free focus timer built for deep study sessions.",
    iconName: "Timer",
    popular: true,
    keywords: ["pomodoro", "timer", "focus", "study", "25/5", "productivity"],
    instructions: [
      "Choose Focus (default 25 min), Short Break (5 min), or Long Break (15 min), or customize durations in settings.",
      "Optionally enter what you are studying and press Start.",
      "Receive an optional browser chime when a session finishes and track completed focus blocks.",
    ],
    faqs: [
      {
        q: "Does the timer work if I switch tabs?",
        a: "Yes. It tracks elapsed wall-clock timestamps so your countdown stays accurate even if the browser throttles background tabs.",
      },
      {
        q: "Are audio alerts generated without external audio files?",
        a: "Yes, it uses the browser's built-in Web Audio API for a clean, zero-dependency chime.",
      },
    ],
    relatedSlugs: ["daily-study-planner", "exam-countdown", "flashcard-maker", "timetable-maker"],
  },

  // C. Assignment Tools
  {
    slug: "assignment-cover-page",
    title: "Assignment Cover Page Generator",
    shortTitle: "Assignment Cover",
    category: "assignment-tools",
    description:
      "Design a clean, university-ready assignment front page with institution, course details, student info, and instant PDF export.",
    tagline: "Create formal PDF cover pages for college assignments.",
    iconName: "BookOpenCheck",
    popular: true,
    keywords: ["assignment", "cover page", "front page", "pdf", "college", "submission"],
    instructions: [
      "Enter your university/college name, department, course title/code, assignment title, student details, and instructor name.",
      "Choose between Classic Formal, Modern Minimal, or Double-Border Academic layouts and preview live.",
      "Click Download PDF to save a crisp A4 or Letter cover page ready to merge with your assignment.",
    ],
    faqs: [
      {
        q: "Can I attach this cover page to my existing assignment PDF?",
        a: "Yes! Download the cover page PDF here, then use StudentKit's Merge PDF tool to place it as page 1.",
      },
      {
        q: "Are templates customizable?",
        a: "You can switch layouts, paper size (A4 / Letter), accent color, and optional fields like Roll No. or Section.",
      },
    ],
    relatedSlugs: ["project-report-cover", "merge-pdf", "acknowledgement-generator", "certificate-generator"],
  },
  {
    slug: "project-report-cover",
    title: "Project Report Cover Generator",
    shortTitle: "Project Cover",
    category: "assignment-tools",
    description:
      "Build multi-member capstone, lab, or semester project report cover pages with supervisor details and instant PDF download.",
    tagline: "Generate structured title pages for team or thesis reports.",
    iconName: "FolderKanban",
    keywords: ["project", "report", "cover", "capstone", "thesis", "team", "pdf"],
    instructions: [
      "Fill in project title, subtitle, degree/program, department, institution, and academic session.",
      "Add one or multiple team members (name + ID) and your project guide/supervisor.",
      "Preview the title page and export it as a print-ready PDF.",
    ],
    faqs: [
      {
        q: "Can I list multiple group members on the cover?",
        a: "Yes, you can add or remove as many team members with their roll/ID numbers as needed.",
      },
      {
        q: "Can I combine it with an Acknowledgement page?",
        a: "Yes, generate both PDFs and join them cleanly with Merge PDF.",
      },
    ],
    relatedSlugs: ["assignment-cover-page", "acknowledgement-generator", "certificate-generator", "merge-pdf"],
  },
  {
    slug: "certificate-generator",
    title: "Certificate Generator",
    shortTitle: "Certificate",
    category: "assignment-tools",
    description:
      "Create landscape academic, workshop, club participation, or project completion certificates as downloadable PDFs.",
    tagline: "Generate polished landscape certificates for clubs & reports.",
    iconName: "Award",
    recentlyAdded: true,
    keywords: ["certificate", "award", "participation", "project", "pdf", "template"],
    instructions: [
      "Select certificate type (Completion, Appreciation, Participation, or Project Certificate) and border style.",
      "Enter recipient name, course/project/event name, organization, date, and up to two signatories.",
      "Preview the live landscape design and download as a high-resolution PDF.",
    ],
    faqs: [
      {
        q: "Is the certificate formatted in landscape orientation?",
        a: "Yes, certificates are generated in standard landscape A4 format for clean framing or report insertion.",
      },
      {
        q: "Can I use it for college project report declaration/certificate pages?",
        a: "Yes, simply pick the Project Certificate preset and fill in your guide and HOD names.",
      },
    ],
    relatedSlugs: ["acknowledgement-generator", "project-report-cover", "assignment-cover-page", "qr-code-generator"],
  },
  {
    slug: "acknowledgement-generator",
    title: "Acknowledgement Generator",
    shortTitle: "Acknowledgement",
    category: "assignment-tools",
    description:
      "Draft and customize a formal project or thesis acknowledgement page and download it as a formatted PDF or copy the text.",
    tagline: "Create formal project & thesis acknowledgement pages.",
    iconName: "HeartHandshake",
    keywords: ["acknowledgement", "thesis", "project", "report", "thanks", "pdf"],
    instructions: [
      "Enter your project title, institution, guide/mentor, head of department, and optional teammates/family.",
      "Select a tone (Formal Academic, Concise, or Research Thesis) to generate the acknowledgement draft.",
      "Edit any wording directly in the editor and export as a formatted PDF or copy to clipboard.",
    ],
    faqs: [
      {
        q: "Can I customize the generated text before exporting?",
        a: "Yes, clicking Generate Draft populates an editable text area so you can refine every sentence before downloading the PDF.",
      },
      {
        q: "Does the PDF include a student signature block?",
        a: "Yes, you can include your name, ID, date, and place cleanly aligned at the bottom.",
      },
    ],
    relatedSlugs: ["project-report-cover", "certificate-generator", "assignment-cover-page", "merge-pdf"],
  },

  // D. Academic Calculators
  {
    slug: "cgpa-calculator",
    title: "CGPA Calculator",
    shortTitle: "CGPA Calculator",
    category: "academic-calculators",
    description:
      "Calculate cumulative GPA across semesters or courses with preset 4.0 US, 10.0 India/UGC, or fully customizable grading scales.",
    tagline: "Calculate multi-semester CGPA on 4.0, 10.0, or custom scales.",
    iconName: "Calculator",
    popular: true,
    keywords: ["cgpa", "gpa", "cumulative", "grades", "credits", "semester"],
    instructions: [
      "Choose your university's grading scale (10.0 Scale, US 4.0 Scale, or Custom Scale) or edit grade point mappings.",
      "Enter previous CGPA & credits (optional) or add each semester/course with credit hours and grade.",
      "View real-time weighted CGPA, total credits, and percentage equivalent, saved locally if desired.",
    ],
    faqs: [
      {
        q: "How is CGPA calculated?",
        a: "CGPA equals the sum of (Credit × Grade Point) divided by the sum of all Credits across semesters.",
      },
      {
        q: "What if my university uses different letter grade values?",
        a: "Expand the Grading Scale Configuration panel to customize the exact point value of every letter grade or switch scales.",
      },
    ],
    relatedSlugs: ["sgpa-calculator", "gpa-to-percentage", "percentage-calculator", "attendance-calculator"],
  },
  {
    slug: "sgpa-calculator",
    title: "SGPA Calculator",
    shortTitle: "SGPA Calculator",
    category: "academic-calculators",
    description:
      "Compute your Semester Grade Point Average (SGPA) for the current term by entering course credits and letter or numeric grades.",
    tagline: "Compute term SGPA with editable letter-to-point scales.",
    iconName: "GraduationCap",
    keywords: ["sgpa", "semester gpa", "credits", "grades", "term"],
    instructions: [
      "Select your grading system (10-Point, 4-Point, or Custom).",
      "Add each course from your current semester with its credit weight and earned grade.",
      "Review your exact SGPA, earned grade points, and course breakdown immediately.",
    ],
    faqs: [
      {
        q: "What is the difference between SGPA and CGPA?",
        a: "SGPA measures your performance in a single semester, while CGPA averages all semesters weighted by credit hours.",
      },
      {
        q: "Can I enter numeric grade points directly?",
        a: "Yes, you can toggle between picking letter grades from your scale or entering numeric grade points directly.",
      },
    ],
    relatedSlugs: ["cgpa-calculator", "gpa-to-percentage", "percentage-calculator", "exam-countdown"],
  },
  {
    slug: "percentage-calculator",
    title: "Percentage Calculator",
    shortTitle: "Percentage Calc",
    category: "academic-calculators",
    description:
      "Calculate subject marks percentage, overall aggregate across multiple exams, target marks needed, and percentage change.",
    tagline: "Multi-mode percentage & aggregate marks calculator.",
    iconName: "Percent",
    keywords: ["percentage", "marks", "aggregate", "score", "exam", "grade"],
    instructions: [
      "Choose a calculation mode: Subject Marks Table, Quick Obtained/Total, or Target Score Finder.",
      "Enter obtained marks and maximum marks for one or multiple subjects.",
      "See your exact percentage, total marks, and grade band instantly.",
    ],
    faqs: [
      {
        q: "Can I add weighted exams like midterms and finals?",
        a: "Yes, simply add each assessment with its maximum marks (or weighted total) in the Subject Marks mode.",
      },
      {
        q: "How accurate are the percentages?",
        a: "Results are computed to full floating-point precision and displayed cleanly to two decimal places.",
      },
    ],
    relatedSlugs: ["gpa-to-percentage", "cgpa-calculator", "sgpa-calculator", "attendance-calculator"],
  },
  {
    slug: "attendance-calculator",
    title: "Attendance Calculator",
    shortTitle: "Attendance Calc",
    category: "academic-calculators",
    description:
      "Check your current attendance percentage across subjects and see how many consecutive classes you can miss or must attend.",
    tagline: "Track subject attendance % and safe skip margin.",
    iconName: "CalendarCheck",
    popular: true,
    keywords: ["attendance", "75%", "classes", "bunk", "miss", "college"],
    instructions: [
      "Enter total classes held and classes attended (or track multiple subjects in the table).",
      "Set your institution's minimum required attendance percentage (e.g., 75%, 80%, or 85%).",
      "See your current percentage and whether you are above or below the threshold.",
    ],
    faqs: [
      {
        q: "Can I check multiple subjects at once?",
        a: "Yes! Add each course in the multi-subject tracker to view both per-subject status and combined attendance.",
      },
      {
        q: "What if I want to calculate future classes needed?",
        a: "The tool shows immediate recovery or margin numbers, or use our dedicated Required Attendance Calculator for scenario planning.",
      },
    ],
    relatedSlugs: ["required-attendance-calculator", "timetable-maker", "percentage-calculator", "cgpa-calculator"],
  },
  {
    slug: "required-attendance-calculator",
    title: "Required Attendance Calculator",
    shortTitle: "Required Attendance",
    category: "academic-calculators",
    description:
      "Find out exactly how many upcoming classes you must attend—or can safely skip—while staying above your target attendance %.",
    tagline: "Plan exact classes needed to reach 75%, 80%, or 90%.",
    iconName: "Target",
    keywords: ["required attendance", "target", "75%", "classes needed", "skip"],
    instructions: [
      "Enter classes attended so far and total classes conducted.",
      "Set your target attendance requirement (e.g., 75%) and optionally total remaining classes in the semester.",
      "Get the exact number of consecutive classes to attend, or classes you can miss and still qualify.",
    ],
    faqs: [
      {
        q: "What if it is mathematically impossible to reach the target?",
        a: "If you provide remaining semester classes and reaching the target is impossible, the calculator clearly tells you the maximum achievable percentage.",
      },
      {
        q: "How is the required consecutive classes formula computed?",
        a: "We solve (attended + x) / (total + x) >= target% for the smallest integer x >= 0.",
      },
    ],
    relatedSlugs: ["attendance-calculator", "timetable-maker", "exam-countdown", "percentage-calculator"],
  },
  {
    slug: "gpa-to-percentage",
    title: "GPA to Percentage Converter",
    shortTitle: "GPA to %",
    category: "academic-calculators",
    description:
      "Convert 4.0, 5.0, or 10.0 GPA/CGPA to percentage (and back) using selectable university formulas like CBSE ×9.5, VTU, or custom rules.",
    tagline: "Convert GPA ↔ Percentage with transparent university formulas.",
    iconName: "ArrowLeftRight",
    keywords: ["gpa", "cgpa", "percentage", "convert", "4.0", "10.0", "9.5"],
    instructions: [
      "Choose your conversion direction (GPA to Percentage or Percentage to GPA).",
      "Select the formula matching your institution (US 4.0 linear, 10.0 × 9.5 CBSE/UGC, (CGPA - 0.75) × 10, (CGPA - 0.5) × 10, or custom).",
      "Enter your score to view the exact converted result and formula breakdown.",
    ],
    faqs: [
      {
        q: "Why are there multiple GPA-to-percentage formulas?",
        a: "Different universities and boards use different official conversion equations. StudentKit lets you select or customize the formula printed on your transcript.",
      },
      {
        q: "Can I convert percentage back into GPA?",
        a: "Yes, use the toggle to invert any supported formula cleanly.",
      },
    ],
    relatedSlugs: ["cgpa-calculator", "sgpa-calculator", "percentage-calculator", "unit-converter"],
  },

  // E. Productivity Tools
  {
    slug: "timetable-maker",
    title: "Timetable Maker",
    shortTitle: "Timetable Maker",
    category: "productivity-tools",
    description:
      "Build a color-coded weekly college class schedule with rooms and instructors, saved automatically in your browser.",
    tagline: "Create and print your weekly class timetable.",
    iconName: "CalendarRange",
    popular: true,
    keywords: ["timetable", "schedule", "classes", "weekly", "college", "planner"],
    instructions: [
      "Add classes by choosing the day of week, start/end time, subject name, room, and color tag.",
      "View your clean weekly grid across Monday–Saturday (or include Sunday).",
      "Your schedule auto-saves in LocalStorage, and you can export JSON or print a clean view.",
    ],
    faqs: [
      {
        q: "Will my timetable stay saved when I reopen StudentKit?",
        a: "Yes, all classes are saved locally in LocalStorage on your device.",
      },
      {
        q: "Can I export my timetable to share with friends?",
        a: "Yes, export it as JSON or use your browser's Print / Save as PDF feature on the clean timetable layout.",
      },
    ],
    relatedSlugs: ["daily-study-planner", "exam-countdown", "attendance-calculator", "pomodoro-timer"],
  },
  {
    slug: "exam-countdown",
    title: "Exam Countdown",
    shortTitle: "Exam Countdown",
    category: "productivity-tools",
    description:
      "Track live countdown timers for upcoming midterms, finals, project submissions, and entrance exams in one dashboard.",
    tagline: "Live day/hour/minute countdowns for every exam.",
    iconName: "Hourglass",
    keywords: ["exam", "countdown", "finals", "midterms", "deadline", "dates"],
    instructions: [
      "Add an exam or assignment deadline with subject name, date, optional time, and priority.",
      "Monitor live days, hours, and minutes remaining sorted chronologically.",
      "Mark exams completed or delete past items anytime; data stays in LocalStorage.",
    ],
    faqs: [
      {
        q: "Does the countdown update automatically?",
        a: "Yes, timers tick every second in your browser using date-fns calculations.",
      },
      {
        q: "Can I also add project or scholarship deadlines?",
        a: "Yes! Any academic deadline works cleanly alongside exams.",
      },
    ],
    relatedSlugs: ["daily-study-planner", "timetable-maker", "pomodoro-timer", "flashcard-maker"],
  },
  {
    slug: "daily-study-planner",
    title: "Daily Study Planner",
    shortTitle: "Study Planner",
    category: "productivity-tools",
    description:
      "Plan your day with prioritized study tasks, subject tags, time blocks, and completion progress saved locally.",
    tagline: "Organize daily study blocks, priorities, and checklists.",
    iconName: "ListTodo",
    keywords: ["study planner", "tasks", "todo", "daily", "schedule", "goals"],
    instructions: [
      "Add study tasks with subject tag, estimated minutes, priority level, and optional time slot.",
      "Check off tasks as you finish them to track daily completion percentage and focused minutes.",
      "Filter by Pending or Completed and clear finished tasks at the end of the day.",
    ],
    faqs: [
      {
        q: "Does the planner persist across browser restarts?",
        a: "Yes, tasks and daily notes are stored automatically in LocalStorage.",
      },
      {
        q: "Can I pair this with the Pomodoro timer?",
        a: "Yes, estimate your blocks in 25-minute Pomodoro chunks and run them in the Pomodoro Timer.",
      },
    ],
    relatedSlugs: ["pomodoro-timer", "timetable-maker", "exam-countdown", "flashcard-maker"],
  },

  // F. Citation Tools
  {
    slug: "apa-citation-generator",
    title: "APA Citation Generator",
    shortTitle: "APA Citations",
    category: "citation-tools",
    description:
      "Generate properly formatted APA 7th edition reference list entries and in-text citations for websites, books, and journals.",
    tagline: "Instant APA 7th edition references & in-text citations.",
    iconName: "Quote",
    popular: true,
    keywords: ["apa", "citation", "reference", "bibliography", "7th edition", "research"],
    instructions: [
      "Select the source type (Website, Book, or Journal Article).",
      "Fill in author(s), publication date, title, publisher/journal, and URL or DOI.",
      "Copy the formatted APA 7th reference or in-text citation, or save it to your session reference list.",
    ],
    faqs: [
      {
        q: "How should I enter author names?",
        a: "Enter authors separated by semicolons or new lines, such as 'Smith, John; Doe, Jane' or 'John Smith'. StudentKit formats them into 'Last, F. M.' automatically.",
      },
      {
        q: "Does it generate in-text citations too?",
        a: "Yes, both parenthetical '(Author, Year)' and narrative 'Author (Year)' citations are generated alongside the full reference.",
      },
    ],
    relatedSlugs: ["mla-citation-generator", "word-counter", "assignment-cover-page", "notes-formatter"],
  },
  {
    slug: "mla-citation-generator",
    title: "MLA Citation Generator",
    shortTitle: "MLA Citations",
    category: "citation-tools",
    description:
      "Create clean MLA 9th edition Works Cited entries and parenthetical citations for websites, books, and scholarly articles.",
    tagline: "Instant MLA 9th edition Works Cited & in-text citations.",
    iconName: "BookMarked",
    keywords: ["mla", "works cited", "citation", "9th edition", "bibliography", "essay"],
    instructions: [
      "Pick your source type (Website, Book, or Journal Article).",
      "Enter author(s), title, container/publisher, publication date, and URL.",
      "Copy your MLA 9th Works Cited entry or add multiple sources to build an alphabetized Works Cited list.",
    ],
    faqs: [
      {
        q: "How are multiple authors formatted in MLA 9?",
        a: "Two authors are formatted as 'Last, First, and First Last', and three or more authors automatically use 'Last, First, et al.' per MLA 9 rules.",
      },
      {
        q: "Can I sort multiple citations alphabetically?",
        a: "Yes! Saved references in your bibliography list are automatically sorted alphabetically by first word.",
      },
    ],
    relatedSlugs: ["apa-citation-generator", "word-counter", "assignment-cover-page", "markdown-to-pdf"],
  },

  // G. Student Utilities
  {
    slug: "qr-code-generator",
    title: "QR Code Generator",
    shortTitle: "QR Generator",
    category: "student-utilities",
    description:
      "Generate crisp QR codes for presentation slides, GitHub repos, Google Forms, study groups, or Wi-Fi and download as PNG or SVG.",
    tagline: "Create high-res QR codes for slides, links, and forms.",
    iconName: "QrCode",
    recentlyAdded: true,
    keywords: ["qr", "qrcode", "link", "slides", "presentation", "png", "svg"],
    instructions: [
      "Enter any URL, text snippet, or assignment link.",
      "Customize size, error correction level, foreground/background colors, and margin.",
      "Download the generated QR code as a crisp PNG image or scalable SVG vector.",
    ],
    faqs: [
      {
        q: "Do these QR codes expire?",
        a: "Never. The data is encoded directly into the QR matrix offline without any tracking redirect links.",
      },
      {
        q: "Which format is best for project posters or slides?",
        a: "Use SVG for posters and print reports (infinite sharpness) or 512px PNG for slide decks.",
      },
    ],
    relatedSlugs: ["project-report-cover", "assignment-cover-page", "unit-converter", "markdown-to-pdf"],
  },
  {
    slug: "unit-converter",
    title: "Academic & STEM Unit Converter",
    shortTitle: "Unit Converter",
    category: "student-utilities",
    description:
      "Convert length, mass, temperature, area, volume, speed, time, data storage, and angles accurately for lab reports and homework.",
    tagline: "Fast, accurate unit conversions for STEM & lab coursework.",
    iconName: "Scale",
    recentlyAdded: true,
    keywords: ["unit", "converter", "metric", "imperial", "temperature", "stem", "lab"],
    instructions: [
      "Select a measurement category (Length, Mass, Temperature, Data Storage, Time, Area, Volume, Speed, or Angle).",
      "Enter a value and choose From and To units.",
      "View the converted answer along with all common units in that category at a glance.",
    ],
    faqs: [
      {
        q: "Does Data Storage support both SI (KB/MB) and binary (KiB/MiB)?",
        a: "Yes, standard decimal bytes (1000-based) and binary bytes (1024-based) are both included.",
      },
      {
        q: "Can I copy high-precision results for lab sheets?",
        a: "Yes, click Copy next to the converted result to copy it to your clipboard.",
      },
    ],
    relatedSlugs: ["percentage-calculator", "gpa-to-percentage", "qr-code-generator", "word-counter"],
  },
  {
    slug: "watermark-pdf",
    title: "PDF Watermark & Page Numbers",
    shortTitle: "Watermark PDF",
    category: "pdf-tools",
    description:
      "Add custom diagonal text watermarks and automatic page numbers (Page 1 of N) to any PDF directly inside your browser.",
    tagline: "Stamp watermarks & page numbers on PDFs with zero uploads.",
    iconName: "Stamp",
    recentlyAdded: true,
    keywords: ["watermark", "page numbers", "stamp", "draft", "confidential", "pdf"],
    instructions: [
      "Upload a PDF file from your device.",
      "Enable and customize a text watermark (text, opacity, font size, angle, color) and/or page numbering format and corner.",
      "Click Apply & Build PDF to preview the result stats and download immediately.",
    ],
    faqs: [
      {
        q: "Can I add only page numbers without a watermark?",
        a: "Yes. Toggle off the watermark switch and keep Page Numbers enabled (or vice versa).",
      },
      {
        q: "Are my PDFs sent to an external server?",
        a: "No. Everything runs inside your browser using pdf-lib so confidential drafts stay on your device.",
      },
    ],
    relatedSlugs: ["merge-pdf", "assignment-cover-page", "compress-pdf", "rotate-pdf"],
  },
  {
    slug: "image-compressor",
    title: "Image Compressor & Resizer",
    shortTitle: "Image Compressor",
    category: "student-utilities",
    description:
      "Compress JPG, PNG, and WebP images, resize dimensions, or hit exact portal KB caps (like 50 KB or 100 KB) locally in your browser.",
    tagline: "Shrink photos & hit strict portal KB limits offline.",
    iconName: "SlidersHorizontal",
    recentlyAdded: true,
    keywords: ["image", "compress", "resize", "kb", "passport", "jpg", "png", "webp"],
    instructions: [
      "Upload a JPG, PNG, or WebP image from your device.",
      "Adjust quality, max width, output format, or set a Target Max KB limit (e.g. 50 KB for exam/job forms).",
      "Compare original vs. compressed size with live preview and download the optimized image.",
    ],
    faqs: [
      {
        q: "How does Target Max KB mode work?",
        a: "StudentKit automatically steps down JPEG/WebP quality (and gently scales dimensions if needed) until your image fits below the KB limit you entered.",
      },
      {
        q: "Which output format gives the smallest file size?",
        a: "WebP typically produces the smallest size, while JPEG is universally accepted by university, exam, and government upload portals.",
      },
    ],
    relatedSlugs: ["jpg-to-pdf", "pdf-to-jpg", "compress-pdf", "qr-code-generator"],
  },
  {
    slug: "organize-pdf",
    title: "PDF Visual Page Organizer",
    shortTitle: "Organize PDF",
    category: "pdf-tools",
    description:
      "Reorder, rotate, duplicate, and delete individual PDF pages visually using live page thumbnails directly in your browser.",
    tagline: "Drag, rotate, duplicate & reorder PDF pages visually offline.",
    iconName: "LayoutGrid",
    recentlyAdded: true,
    keywords: ["organize pdf", "reorder pdf pages", "rearrange pdf", "sort pdf pages", "thumbnails"],
    instructions: [
      "Upload any PDF file to generate live page thumbnails locally in your browser.",
      "Drag cards or click arrow buttons to reorder pages, rotate sideways pages 90°, duplicate sheets, or remove unwanted pages.",
      "Click Build Organized PDF to assemble the updated document and download immediately.",
    ],
    faqs: [
      {
        q: "Can I drag and drop pages into a new order?",
        a: "Yes. Drag any thumbnail card onto another to reorder pages, or use the left and right arrow buttons on mobile.",
      },
      {
        q: "Does organizing pages reduce text clarity?",
        a: "No. Thumbnails are used only for previewing—your final PDF copies original vector text and embedded images losslessly via pdf-lib.",
      },
    ],
    relatedSlugs: ["merge-pdf", "split-pdf", "rotate-pdf", "delete-pdf-pages"],
  },
  {
    slug: "sign-pdf",
    title: "Sign PDF & Signature Pad",
    shortTitle: "Sign PDF",
    category: "pdf-tools",
    description:
      "Draw, type, or upload a signature and place it anywhere on your PDF pages directly in your browser with zero file uploads.",
    tagline: "Draw or type a signature & stamp it onto PDFs locally.",
    iconName: "PenTool",
    recentlyAdded: true,
    keywords: ["sign pdf", "esignature", "signature pad", "fill and sign", "pdf signature"],
    instructions: [
      "Upload any PDF document and choose the page you want to sign.",
      "Draw your signature on the pad, type your name as a signature, or upload an existing signature image.",
      "Click or drag on the page preview to position and resize your signature, then click Sign & Build PDF to download.",
    ],
    faqs: [
      {
        q: "Are my confidential PDFs and signatures uploaded to a server?",
        a: "Never. Both your signature image and PDF are combined locally inside your browser using pdf-lib.",
      },
      {
        q: "Does the signature pad work on mobile touchscreens and trackpads?",
        a: "Yes. Pointer events support finger touch, Apple Pencil/stylus, trackpads, and mice smoothly.",
      },
    ],
    relatedSlugs: ["merge-pdf", "watermark-pdf", "assignment-cover-page", "compress-pdf"],
  },
  {
    slug: "pdf-to-text",
    title: "PDF to Text Extractor",
    shortTitle: "PDF to Text",
    category: "pdf-tools",
    description:
      "Extract selectable text from any PDF page-by-page directly inside your browser and copy or download as a clean .txt file.",
    tagline: "Extract readable text from PDFs locally with zero uploads.",
    iconName: "FileSearch",
    recentlyAdded: true,
    keywords: ["pdf to text", "extract text from pdf", "pdf text extractor", "copy pdf text", "txt"],
    instructions: [
      "Upload any PDF document containing selectable text from your device.",
      "Choose All Pages or enter custom page ranges (e.g. 1-4, 7), and toggle page headers or line joining.",
      "Click Extract Text to read, copy to clipboard, or download the result as a .txt file.",
    ],
    faqs: [
      {
        q: "Does PDF to Text upload my document anywhere?",
        a: "No. Text extraction runs 100% locally in your browser using Mozilla's PDF.js engine.",
      },
      {
        q: "What if my PDF is a scanned photo without selectable text?",
        a: "This tool extracts embedded digital text layers directly without cloud OCR. If a PDF is image-only, it will report 0 text characters found.",
      },
    ],
    relatedSlugs: ["notes-formatter", "word-counter", "extract-pdf-pages", "pdf-to-jpg"],
  },
  {
    slug: "text-diff",
    title: "Text Diff & Comparison Tool",
    shortTitle: "Text Diff",
    category: "study-tools",
    description:
      "Compare two essay drafts, notes, JSON files, or code snippets side-by-side with line and word-level highlights directly in your browser.",
    tagline: "Compare drafts & code line-by-line and word-by-word offline.",
    iconName: "GitCompareArrows",
    recentlyAdded: true,
    keywords: [
      "text diff",
      "diff checker",
      "compare text",
      "compare two texts",
      "code diff",
      "draft comparison",
    ],
    instructions: [
      "Paste or upload two versions of your text, essay draft, or code file into Original Text and Modified Text.",
      "Switch between Side-by-Side, Unified, or Inline Prose views and toggle case or whitespace filters if needed.",
      "Inspect exact added, removed, and word-level changes, then copy or export the unified .diff patch.",
    ],
    faqs: [
      {
        q: "Does the Text Diff tool upload my essays or code to any server?",
        a: "No. All line-level and word-level diff calculations execute 100% locally inside your browser so unpublished drafts and code never leave your device.",
      },
      {
        q: "What is the difference between Side-by-Side, Unified, and Inline Prose views?",
        a: "Side-by-Side aligns original and modified lines horizontally for easy scanning, Unified shows classic Git-style +/- rows in one column, and Inline Prose highlights word insertions and deletions directly inside paragraphs.",
      },
    ],
    relatedSlugs: ["word-counter", "notes-formatter", "markdown-to-pdf", "character-counter"],
  },
  {
    slug: "resume-builder",
    title: "ATS Resume & CV Builder",
    shortTitle: "Resume Builder",
    category: "student-utilities",
    description:
      "Build a clean, ATS-readable resume or CV with live preview, readiness score, LocalStorage auto-save, and selectable-text PDF export in your browser.",
    tagline: "Create ATS-friendly resumes & export clean PDFs offline.",
    iconName: "FileCheck2",
    popular: true,
    recentlyAdded: true,
    keywords: [
      "ats resume builder",
      "free resume maker",
      "cv builder pdf",
      "student resume generator",
      "ats friendly cv",
      "resume pdf offline",
    ],
    instructions: [
      "Start with a sample resume or clear fields, then edit Contact, Summary, Experience, Projects, Education, and Skills.",
      "Choose Classic Centered, Modern Left Accent, or Compact 1-Page formatting, A4 or US Letter paper, and Helvetica or Times font.",
      "Review your live ATS Readiness Score and click Download ATS PDF to save a machine-readable PDF.",
    ],
    faqs: [
      {
        q: "Is the exported resume PDF genuinely ATS-friendly and selectable?",
        a: "Yes. StudentKit builds single-column vector text PDFs with jsPDF rather than flat images, so Applicant Tracking Systems can parse every heading, role, date, and skill cleanly.",
      },
      {
        q: "Where is my resume saved while I edit?",
        a: "Your draft auto-saves locally inside your browser's LocalStorage. You can also export or import a JSON backup file anytime.",
      },
    ],
    relatedSlugs: ["markdown-to-pdf", "assignment-cover-page", "word-counter", "sign-pdf"],
  },
  {
    slug: "color-palette-contrast",
    title: "Color Palette & WCAG Contrast Checker",
    shortTitle: "Color & Contrast",
    category: "student-utilities",
    description:
      "Check WCAG AA/AAA text contrast ratios, auto-fix unreadable colors, build harmony & 50-950 shade scales, and extract palettes from images locally.",
    tagline: "Test WCAG contrast, generate shades & extract image palettes offline.",
    iconName: "Palette",
    recentlyAdded: true,
    keywords: [
      "color palette generator",
      "wcag contrast checker",
      "color contrast ratio",
      "tailwind shade generator",
      "image color extractor",
      "css variables palette",
    ],
    instructions: [
      "Pick or enter Foreground and Background hex colors to test live WCAG AA/AAA readability scores and preview headings, body copy, and buttons.",
      "Click Auto-Fix AA or Boost to AAA if contrast fails, or choose any swatch from the Harmony Generator and assign it directly as FG or BG.",
      "Upload any local screenshot or photo via Extract from Image, then copy CSS variables, Tailwind v4 tokens, JSON, or download an SVG swatch sheet.",
    ],
    faqs: [
      {
        q: "How are the WCAG contrast ratios calculated?",
        a: "StudentKit follows the official WCAG 2.1 relative luminance formula: normal text requires 4.5:1 for AA and 7.0:1 for AAA, while large bold text (18px+) requires 3.0:1 for AA.",
      },
      {
        q: "Are images uploaded when extracting colors?",
        a: "No. Images are sampled locally inside an HTML5 Canvas in your browser and never leave your device.",
      },
    ],
    relatedSlugs: ["image-compressor", "qr-code-generator", "resume-builder", "unit-converter"],
  },
  {
    slug: "regex-tester",
    title: "Regex Tester & Live Playground",
    shortTitle: "Regex Tester",
    category: "student-utilities",
    description:
      "Test regular expressions live with color-coded match highlights, numbered and named capture groups, find-and-replace preview, and JS/Python code snippets.",
    tagline: "Debug regex patterns, groups & replacements locally offline.",
    iconName: "Regex",
    recentlyAdded: true,
    keywords: [
      "regex tester",
      "regular expression tester",
      "regex playground",
      "regex match groups",
      "regex find replace",
      "regex cheat sheet",
    ],
    instructions: [
      "Enter a regular expression pattern and toggle g, i, m, s, or u flags—or click a quick preset such as Email, URL, Date, or IPv4.",
      "Paste sample text, code, or logs on the left to inspect color-coded matches on the right in real time.",
      "Switch tabs below to inspect capture groups, test Find & Replace backreferences, copy JS/Python snippets, or insert tokens from the Cheat Sheet.",
    ],
    faqs: [
      {
        q: "Does the Regex Tester run locally or send my logs to a server?",
        a: "Everything evaluates inside your browser using JavaScript's native RegExp engine. Confidential logs, code, and student datasets never leave your device.",
      },
      {
        q: "Does it support named capture groups and backreferences?",
        a: "Yes. Named groups such as (?<year>20\\d{2}) appear in the Match Details tab and work with $<year> or $1 backreferences in Find & Replace.",
      },
    ],
    relatedSlugs: ["text-diff", "word-counter", "color-palette-contrast", "notes-formatter"],
  },
  {
    slug: "base64-url-jwt-decoder",
    title: "Base64, URL & JWT Inspector",
    shortTitle: "Base64 / URL / JWT",
    category: "student-utilities",
    description:
      "Encode and decode UTF-8 Base64 strings, convert files to Data URIs, parse URL query parameters, and inspect JWT tokens locally without uploading secrets.",
    tagline: "Decode Base64, URLs & JWT claims offline in your browser.",
    iconName: "KeyRound",
    recentlyAdded: true,
    keywords: [
      "base64 encoder decoder",
      "url encoder decoder",
      "jwt decoder",
      "jwt token inspector",
      "query string parser",
      "file to base64",
    ],
    instructions: [
      "Switch tabs between Base64 Encode / Decode, URL & Query Parser, and JWT Token Inspector.",
      "For Base64 or URLs, paste plain or encoded text, toggle URL-safe or component modes, or convert any local file up to 5 MB into a Data URI.",
      "For JWTs, paste a token (with or without Bearer) to inspect decoded JSON header, claims, and human-readable iat/exp timestamps privately.",
    ],
    faqs: [
      {
        q: "Is it safe to paste sensitive API tokens or JWTs here?",
        a: "Yes. Every Base64 conversion, URL parse, and JWT decode executes 100% locally inside your browser—nothing is sent to a backend or logged externally.",
      },
      {
        q: "Does Base64 encoding handle emojis, Hindi, and accented characters?",
        a: "Yes. StudentKit uses TextEncoder/TextDecoder UTF-8 byte conversion instead of raw btoa(), so multi-byte Unicode strings encode and decode cleanly.",
      },
    ],
    relatedSlugs: ["regex-tester", "text-diff", "qr-code-generator", "color-palette-contrast"],
  },
  {
    slug: "json-csv-formatter",
    title: "JSON & CSV Formatter / Converter",
    shortTitle: "JSON & CSV Tool",
    category: "student-utilities",
    description:
      "Validate JSON syntax with line and column errors, beautify or minify JSON, and convert between JSON and CSV with live table preview locally.",
    tagline: "Format JSON, spot syntax errors & convert CSV <-> JSON offline.",
    iconName: "Braces",
    popular: true,
    recentlyAdded: true,
    keywords: [
      "json formatter",
      "json validator",
      "json to csv",
      "csv to json",
      "json minifier",
      "csv viewer",
    ],
    instructions: [
      "Choose Format & Validate JSON, JSON -> CSV, or CSV -> JSON and load a file or paste data.",
      "Pick 2-space or 4-space indentation, optional A-Z key sorting, or CSV delimiter (, ; Tab).",
      "Inspect validation status or live table preview, then copy or export the .json or .csv output.",
    ],
    faqs: [
      {
        q: "Does JSON & CSV conversion flatten nested JSON objects?",
        a: "Yes. Nested object fields are flattened into dot-notation columns (such as address.city) when exporting JSON arrays to CSV.",
      },
      {
        q: "Are my datasets uploaded to a server?",
        a: "Never. Parsing, formatting, and table rendering execute 100% locally inside your browser.",
      },
    ],
    relatedSlugs: ["text-diff", "regex-tester", "base64-url-jwt-decoder", "statistics-calculator"],
  },
  {
    slug: "password-generator",
    title: "Password & Passphrase Generator",
    shortTitle: "Password Generator",
    category: "student-utilities",
    description:
      "Generate cryptographic random passwords and memorable multi-word passphrases via Web Crypto API, calculate entropy bits, and check password strength offline.",
    tagline: "Create high-entropy passwords & passphrases offline with Web Crypto.",
    iconName: "ShieldCheck",
    recentlyAdded: true,
    keywords: [
      "password generator",
      "passphrase generator",
      "password strength checker",
      "entropy calculator",
      "random password offline",
    ],
    instructions: [
      "Pick Random Password, Memorable Passphrase, or Strength Checker mode.",
      "Customize length, character pools, ambiguous-character filtering, or word count and separator.",
      "Generate single or 5-password batches via crypto.getRandomValues() and copy cleanly.",
    ],
    faqs: [
      {
        q: "How random are the generated passwords?",
        a: "Every character and word index is selected with window.crypto.getRandomValues() using rejection sampling to avoid modulo bias—never Math.random().",
      },
      {
        q: "Does Strength Checker send my password anywhere?",
        a: "No. Entropy and crack-time calculations happen purely in client memory without network requests or storage.",
      },
    ],
    relatedSlugs: ["hash-uuid-generator", "base64-url-jwt-decoder", "qr-code-generator", "regex-tester"],
  },
  {
    slug: "hash-uuid-generator",
    title: "Hash (SHA-256) & UUID Generator",
    shortTitle: "Hash & UUID Tool",
    category: "student-utilities",
    description:
      "Compute SHA-256, SHA-512, SHA-384, and SHA-1 digests for text or local files, verify checksums, and generate UUID v4, ULID, and NanoID batches.",
    tagline: "Generate SHA hashes, verify file checksums & mint UUIDs locally.",
    iconName: "Hash",
    recentlyAdded: true,
    keywords: [
      "sha256 generator",
      "file checksum verifier",
      "uuid v4 generator",
      "ulid generator",
      "nanoid generator",
    ],
    instructions: [
      "In SHA-256 / File Checksum mode, type text or pick any local file to compute all 4 SHA digests instantly.",
      "Paste a publisher checksum under Verify Against Expected Checksum to confirm exact integrity.",
      "Switch to UUID / ULID / NanoID to mint batches of 1 to 25 cryptographic identifiers.",
    ],
    faqs: [
      {
        q: "Can I verify downloaded ZIP or ISO file checksums without uploading?",
        a: "Yes. Select the file locally and your browser computes SHA-256 and SHA-512 directly in RAM via crypto.subtle.digest.",
      },
      {
        q: "What is the difference between UUID v4, ULID, and NanoID?",
        a: "UUID v4 is standard 36-char random IDs, ULID encodes a millisecond timestamp so IDs sort chronologically, and NanoID produces compact URL-safe strings.",
      },
    ],
    relatedSlugs: ["password-generator", "base64-url-jwt-decoder", "json-csv-formatter", "regex-tester"],
  },
  {
    slug: "cron-timestamp-converter",
    title: "Unix Timestamp & Cron Explainer",
    shortTitle: "Cron & Timestamp",
    category: "productivity-tools",
    description:
      "Convert Unix seconds or milliseconds to ISO-8601 and local dates, explain 5-field cron expressions in plain English, and preview the next 5 run times.",
    tagline: "Decode Unix timestamps & schedule 5-field cron jobs accurately.",
    iconName: "CalendarClock",
    recentlyAdded: true,
    keywords: [
      "unix timestamp converter",
      "epoch converter",
      "cron expression parser",
      "cron generator",
      "next cron runs",
    ],
    instructions: [
      "Enter Unix seconds, milliseconds, or any ISO date string (or click Use Current Time) to view UTC, local, and relative conversions.",
      "Type a 5-field cron expression or pick a quick preset such as Weekdays 8:30 AM.",
      "Review the plain-English summary and the next 5 exact local scheduled execution times.",
    ],
    faqs: [
      {
        q: "Does the converter automatically detect Unix seconds vs. milliseconds?",
        a: "Yes. 10-digit numbers are treated as Unix seconds while 13-digit numbers (>= 1e12) are interpreted as milliseconds.",
      },
      {
        q: "Which cron format does it support?",
        a: "Standard 5-field Unix/Linux/Cloudflare cron syntax: minute hour day-of-month month day-of-week, including */step, ranges, and lists.",
      },
    ],
    relatedSlugs: ["timezone-meeting-planner", "exam-countdown", "daily-study-planner", "regex-tester"],
  },
  {
    slug: "number-base-converter",
    title: "Binary, Hex & Number Base Converter",
    shortTitle: "Base Converter",
    category: "academic-calculators",
    description:
      "Convert integers seamlessly between Binary, Octal, Decimal, Hexadecimal, and arbitrary bases (2-36) with BigInt precision, two's complement, and bitwise ops.",
    tagline: "Convert Binary, Octal, Decimal, Hex & Two's Complement with BigInt.",
    iconName: "Binary",
    recentlyAdded: true,
    keywords: [
      "binary converter",
      "hex to decimal",
      "number base converter",
      "twos complement calculator",
      "bitwise calculator",
    ],
    instructions: [
      "Select your Input Base (2, 8, 10, 16, 32, or 36) and type any integer or negative value.",
      "Copy Binary, Octal, Decimal, Hex, custom base, or 8/16/32-bit Two's Complement outputs instantly.",
      "Use the Binary Bitwise section at the bottom to compute A AND B, A OR B, and A XOR B.",
    ],
    faqs: [
      {
        q: "Does this handle numbers larger than JavaScript's 53-bit integer limit?",
        a: "Yes. All conversions use arbitrary-precision BigInt math so 64-bit and 128-bit values convert accurately.",
      },
      {
        q: "Does it accept 0x or 0b prefixes?",
        a: "Yes. Common prefixes like 0x, 0b, and 0o as well as spaces or underscores are handled automatically.",
      },
    ],
    relatedSlugs: ["unit-converter", "equation-matrix-solver", "statistics-calculator", "percentage-calculator"],
  },
  {
    slug: "image-cropper-passport",
    title: "Image Cropper & Passport Photo Maker",
    shortTitle: "Crop & Passport Photo",
    category: "student-utilities",
    description:
      "Crop JPG, PNG, or WebP images to exact Passport (35x45mm), US Visa (2x2 in), 1:1, 4:3, or 16:9 ratios and export an A4 printable photo sheet PDF locally.",
    tagline: "Frame exact ID/passport ratios & print A4 photo sheets offline.",
    iconName: "Crop",
    recentlyAdded: true,
    keywords: [
      "passport photo maker",
      "image cropper",
      "35x45mm photo crop",
      "2x2 visa photo",
      "a4 passport photo sheet pdf",
    ],
    instructions: [
      "Upload a portrait or image locally from your device and choose an aspect ratio preset.",
      "Fine-tune Zoom, Horizontal/Vertical Pan, Rotation, and Backdrop color against the live preview.",
      "Download a single JPG/PNG file or click A4 Print Sheet PDF to arrange multiple exact-scale copies on A4.",
    ],
    faqs: [
      {
        q: "Are my personal ID photos uploaded to any server?",
        a: "Never. Cropping, zooming, and A4 PDF layout generation run 100% inside your browser using HTML5 Canvas and jsPDF.",
      },
      {
        q: "Can I shrink the downloaded passport photo under a portal KB limit?",
        a: "Yes—after downloading your cropped JPG, drop it into StudentKit's Image Compressor to cap it at 50 KB or 100 KB.",
      },
    ],
    relatedSlugs: ["image-compressor", "jpg-to-pdf", "color-palette-contrast", "resume-builder"],
  },
  {
    slug: "statistics-calculator",
    title: "Statistics & Standard Deviation Calculator",
    shortTitle: "Stats Calculator",
    category: "academic-calculators",
    description:
      "Compute mean, median, mode, sample and population standard deviation, variance, quartiles (Q1/Q3/IQR), Z-scores, and frequency histograms locally.",
    tagline: "Analyze numeric datasets, std dev, quartiles & Z-scores offline.",
    iconName: "BarChart3",
    recentlyAdded: true,
    keywords: [
      "statistics calculator",
      "standard deviation calculator",
      "mean median mode",
      "variance iqr calculator",
      "z score calculator",
    ],
    instructions: [
      "Paste numbers separated by commas, spaces, tabs, or line breaks (or load the sample dataset).",
      "Review Mean, Median, Mode(s), Sample & Population Standard Deviation, Min/Max, and Quartiles immediately.",
      "Inspect the frequency histogram and enter any raw score X to calculate its Z-score.",
    ],
    faqs: [
      {
        q: "What is the difference between Sample (s) and Population (σ) standard deviation?",
        a: "Sample standard deviation divides squared deviations by (n − 1) using Bessel's correction for sample datasets, whereas Population divides by n.",
      },
      {
        q: "Can I copy the complete statistical summary?",
        a: "Yes. Click Copy Summary in the toolbar to copy all calculated metrics formatted cleanly for lab reports.",
      },
    ],
    relatedSlugs: ["percentage-calculator", "equation-matrix-solver", "cgpa-calculator", "json-csv-formatter"],
  },
  {
    slug: "equation-matrix-solver",
    title: "Matrix & Quadratic Equation Solver",
    shortTitle: "Matrix & Equation",
    category: "academic-calculators",
    description:
      "Multiply, add, subtract, transpose, invert, and find determinants of 2x2 or 3x3 matrices plus solve quadratic equations (real and complex roots) offline.",
    tagline: "Solve 2x2/3x3 matrices & quadratic equations step-free locally.",
    iconName: "Sigma",
    recentlyAdded: true,
    keywords: [
      "matrix calculator",
      "matrix multiplication inverse",
      "determinant calculator",
      "quadratic equation solver",
      "linear algebra tool",
    ],
    instructions: [
      "Choose Matrix Calculator (2x2 or 3x3) or Quadratic Equation Solver at the top.",
      "For matrices, edit values in Matrix A and Matrix B and pick A × B, A + B, A − B, Inverse(A), or Transpose(A).",
      "For quadratic equations, enter coefficients a, b, and c to view discriminant, vertex, and real/complex roots.",
    ],
    faqs: [
      {
        q: "Does the quadratic solver handle negative discriminants?",
        a: "Yes. When b² − 4ac is negative, it automatically outputs exact complex conjugate roots in a + bi form.",
      },
      {
        q: "When is a matrix non-invertible?",
        a: "When the determinant equals 0 (singular matrix), the calculator clearly reports that no inverse exists.",
      },
    ],
    relatedSlugs: ["statistics-calculator", "number-base-converter", "unit-converter", "percentage-calculator"],
  },
  {
    slug: "loan-compound-calculator",
    title: "Loan EMI & Compound Interest Calculator",
    shortTitle: "EMI & Compound",
    category: "academic-calculators",
    description:
      "Calculate student loan monthly EMI, total interest, and yearly amortization tables, plus model compound savings and SIP growth locally in your browser.",
    tagline: "Plan education loan EMIs & compound wealth schedules offline.",
    iconName: "Coins",
    recentlyAdded: true,
    keywords: [
      "education loan emi calculator",
      "emi calculator",
      "compound interest calculator",
      "sip calculator",
      "loan amortization schedule",
    ],
    instructions: [
      "Switch between Education Loan & EMI Calculator and Compound Interest & SIP Planner.",
      "Enter principal, annual interest rate, and tenure years (plus optional monthly savings in SIP mode).",
      "Review monthly EMI, total interest vs. principal breakdown, and the full year-by-year schedule table.",
    ],
    faqs: [
      {
        q: "How is monthly loan EMI computed?",
        a: "Using the standard reducing-balance amortization formula: P × r × (1+r)^n / ((1+r)^n − 1), where r is monthly rate and n is total months.",
      },
      {
        q: "Are my financial figures stored or sent online?",
        a: "No. Everything computes locally in browser memory—zero tracking or cloud storage.",
      },
    ],
    relatedSlugs: ["percentage-calculator", "statistics-calculator", "cgpa-calculator", "unit-converter"],
  },
  {
    slug: "timezone-meeting-planner",
    title: "World Timezone & Meeting Overlap Planner",
    shortTitle: "Timezone Planner",
    category: "productivity-tools",
    description:
      "Compare multiple world timezones side-by-side, drag the meeting hour slider to spot daytime 8 AM–9 PM overlap, and copy formatted invite schedules.",
    tagline: "Coordinate study groups & remote teams across timezones offline.",
    iconName: "Globe",
    recentlyAdded: true,
    keywords: [
      "timezone converter",
      "world clock meeting planner",
      "utc time overlap",
      "remote team timezones",
      "study group timezone",
    ],
    instructions: [
      "Pick a meeting date and slide the UTC Reference Time bar to preview all selected cities simultaneously.",
      "Add or remove major global cities (New York, London, Berlin, Dubai, Bengaluru, Singapore, Tokyo, Sydney).",
      "Look for green daytime cards (8 AM–9 PM) and click Copy Invite Times to share the schedule.",
    ],
    faqs: [
      {
        q: "Does this automatically account for Daylight Saving Time (DST)?",
        a: "Yes. Formatting relies on your browser's native Intl.DateTimeFormat IANA timezone database, which applies historical and future DST transitions for the date you choose.",
      },
      {
        q: "Can I use it offline when traveling?",
        a: "Yes. Once loaded, timezone conversions execute completely offline without external weather or clock APIs.",
      },
    ],
    relatedSlugs: ["cron-timestamp-converter", "timetable-maker", "exam-countdown", "daily-study-planner"],
  },
  ...EXTRA_100_TOOLS,
];

export function getCategoryBySlug(slug: string): ToolCategory | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

export function getToolsByCategory(categorySlug: CategorySlug): ToolDefinition[] {
  return TOOLS.filter((t) => t.category === categorySlug);
}

export function getPopularTools(): ToolDefinition[] {
  return TOOLS.filter((t) => t.popular);
}

export function getRecentlyAddedTools(): ToolDefinition[] {
  return TOOLS.filter((t) => t.recentlyAdded);
}

export function searchTools(query: string): ToolDefinition[] {
  const q = query.trim().toLowerCase();
  if (!q) return TOOLS;
  return TOOLS.filter((tool) => {
    const cat = getCategoryBySlug(tool.category);
    return (
      tool.title.toLowerCase().includes(q) ||
      tool.description.toLowerCase().includes(q) ||
      tool.tagline.toLowerCase().includes(q) ||
      tool.keywords.some((k) => k.toLowerCase().includes(q)) ||
      (cat && cat.name.toLowerCase().includes(q))
    );
  });
}

import { TOOL_SEO_DATA, type ToolSeoContent } from "@/lib/tools-seo-data";

export function getToolSeo(tool: ToolDefinition): ToolSeoContent & { faqs: ToolFAQ[] } {
  const extra = TOOL_SEO_DATA[tool.slug];
  if (!extra) {
    return {
      seoTitle: tool.title,
      metaDescription: tool.description,
      overview: tool.description,
      useCases: [],
      extraFaqs: [],
      faqs: tool.faqs,
    };
  }
  return {
    ...extra,
    faqs: [...tool.faqs, ...extra.extraFaqs],
  };
}
