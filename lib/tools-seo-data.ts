import type { ToolFAQ } from "@/lib/tools-registry";
import { EXTRA_100_SEO } from "@/lib/tools-extra-seo";

export interface ToolSeoContent {
  seoTitle: string; // Combined with " | StudentKit" (+13 chars) -> target 50-60 chars total
  metaDescription: string; // Target 140-160 chars
  overview: string;
  useCases: string[];
  extraFaqs: ToolFAQ[];
}

export const TOOL_SEO_DATA: Record<string, ToolSeoContent> = {
  "merge-pdf": {
    seoTitle: "Merge PDF Online Free — Combine PDF Files",
    metaDescription:
      "Merge multiple PDF files into one document in any order directly in your browser. Free, fast, no signup, and zero server file uploads.",
    overview:
      "StudentKit Merge PDF joins two or more PDF documents into a single ordered PDF directly inside your browser using pdf-lib. You can rearrange files before merging, keep vector text selectable, and download immediately without sending sensitive files online.",
    useCases: [
      "Attach a generated assignment cover page to the front of your exported report PDF.",
      "Combine separate lecture slide handouts into one printable study packet before finals.",
      "Bundle scanned lab worksheets, resumes, and certificates into a single portal submission.",
    ],
    extraFaqs: [],
  },
  "split-pdf": {
    seoTitle: "Split PDF Online Free — Extract Page Ranges",
    metaDescription:
      "Split a multi-page PDF into single pages, fixed page chunks, or custom ranges right in your browser. Export individual PDFs or download as a ZIP.",
    overview:
      "Split PDF divides large textbooks, course packs, or multi-chapter PDFs into smaller standalone files locally in your browser. Choose single-page splitting, fixed chunk intervals, or custom comma-separated ranges and save them individually or in one ZIP archive.",
    useCases: [
      "Separate individual textbook chapters from a full-course PDF for offline tablet reading.",
      "Split a multi-student scanned lab packet into one PDF per group member.",
      "Break oversized study guides into smaller page batches for faster printing.",
    ],
    extraFaqs: [
      {
        q: "Does splitting a PDF degrade text or image sharpness?",
        a: "No. Pages are copied structurally into new PDF files without rasterizing or compressing existing vector text.",
      },
    ],
  },
  "compress-pdf": {
    seoTitle: "Compress PDF Online Free — Reduce File Size",
    metaDescription:
      "Shrink PDF file sizes for college portals and email attachments in your browser. Choose lossless optimization or adjustable scan compression.",
    overview:
      "Compress PDF helps you meet strict LMS, scholarship, and job-portal upload limits without uploading private files. Run lossless object-stream optimization to preserve selectable text, or switch to balanced/strong re-encoding to shrink heavy scanned PDFs.",
    useCases: [
      "Reduce scanned handwritten assignment PDFs below 2 MB or 5 MB university portal caps.",
      "Optimize image-heavy presentation exports before attaching them to emails.",
      "Trim redundant internal PDF object streams on typed reports while keeping crisp text.",
    ],
    extraFaqs: [
      {
        q: "Can I see the exact size reduction before downloading?",
        a: "Yes. After compression finishes, StudentKit displays the original byte size, new file size, and percentage saved.",
      },
    ],
  },
  "rotate-pdf": {
    seoTitle: "Rotate PDF Pages Free — Fix Scan Orientation",
    metaDescription:
      "Rotate all pages or specific PDF page ranges by 90, 180, or 270 degrees directly in your browser. Lossless, instant, and 100% private.",
    overview:
      "Rotate PDF fixes upside-down or sideways scanned pages by updating page rotation metadata losslessly inside your browser. Apply rotations across the entire document or target only specific page numbers and ranges.",
    useCases: [
      "Fix sideways phone-camera scans of handwritten homework sheets before grading.",
      "Correct mixed portrait and landscape tables inside a multi-page lab report.",
      "Rotate single appendix diagrams without altering the rest of your document.",
    ],
    extraFaqs: [
      {
        q: "Are my orientation changes permanent in the downloaded file?",
        a: "Yes. The exported PDF embeds the updated rotation angle directly on each selected page.",
      },
    ],
  },
  "pdf-to-jpg": {
    seoTitle: "PDF to JPG Converter Free — Export Pages",
    metaDescription:
      "Convert PDF pages into crisp JPG images locally in your browser with custom scale and JPEG quality. Download single images or all pages as ZIP.",
    overview:
      "PDF to JPG uses PDF.js in your browser to render PDF pages onto an HTML5 canvas and export clean JPEG images without uploading documents to external servers. Adjust output resolution (1x to 2x), JPEG quality, and optional page ranges.",
    useCases: [
      "Turn lecture slide PDFs into JPG images for embedding into Notion, Anki, or notes.",
      "Convert individual syllabus pages or diagrams into shareable images for study groups.",
      "Extract high-resolution previews of portfolio pages for presentations.",
    ],
    extraFaqs: [
      {
        q: "Can I convert only specific pages instead of the whole PDF?",
        a: "Yes. Switch Pages to Convert to Custom range and enter numbers like 1-3, 5.",
      },
    ],
  },
  "jpg-to-pdf": {
    seoTitle: "JPG to PDF Converter Free — Images to PDF",
    metaDescription:
      "Convert JPG and PNG photos into a clean A4, US Letter, or full-bleed PDF directly in your browser. Reorder pages and customize margins offline.",
    overview:
      "JPG to PDF combines photographed notes, scanned worksheets, and PNG diagrams into a neat, submission-ready PDF document locally. Drag-reorder pages, choose uniform A4 or US Letter sizing with clean margins, and download instantly.",
    useCases: [
      "Turn phone photos of handwritten exam solutions into one clean A4 PDF upload.",
      "Combine lab apparatus photos and circuit screenshots into a single report.",
      "Convert PNG certificates or receipts into a standardized PDF bundle.",
    ],
    extraFaqs: [
      {
        q: "Are landscape and portrait photos handled automatically?",
        a: "Yes. In A4 and US Letter modes, each page automatically adapts orientation to fit wide or tall images cleanly.",
      },
    ],
  },
  "extract-pdf-pages": {
    seoTitle: "Extract PDF Pages Free — Save Subset PDF",
    metaDescription:
      "Extract specific pages or ranges from any PDF into a brand-new PDF document inside your browser. Click pages visually or type ranges.",
    overview:
      "Extract PDF Pages creates a clean new document containing only the pages you select from a larger PDF. Use the interactive page-number grid or type comma-separated ranges like 1, 4-7 to pull chapters, forms, or reference sheets privately.",
    useCases: [
      "Pull just the formula sheet or grading rubric out of a 50-page course syllabus.",
      "Extract signed declaration pages or relevant research tables for citations.",
      "Save only assigned reading pages from a larger textbook PDF.",
    ],
    extraFaqs: [
      {
        q: "Can I extract non-consecutive pages into one file?",
        a: "Yes. Select any combination of individual pages and ranges, and they are combined into one clean PDF.",
      },
    ],
  },
  "delete-pdf-pages": {
    seoTitle: "Delete PDF Pages Free — Remove Pages Fast",
    metaDescription:
      "Remove unwanted blank pages, extra slides, or cover sheets from any PDF directly in your browser. Fast, private, and free with no uploads.",
    overview:
      "Delete PDF Pages lets you strip blank scans, title sheets, or irrelevant sections from a PDF in seconds without server uploads. Mark pages visually or by range and download the trimmed document with remaining text preserved.",
    useCases: [
      "Remove accidental blank pages from scanned handwritten assignment submissions.",
      "Strip filler or duplicate slides before printing lecture decks.",
      "Delete old cover sheets before attaching a new university front page.",
    ],
    extraFaqs: [
      {
        q: "Is there a limit to how many pages I can remove?",
        a: "You can remove any number of pages as long as at least one page remains in the output PDF.",
      },
    ],
  },
  "word-counter": {
    seoTitle: "Word Counter Free — Essay & Reading Stats",
    metaDescription:
      "Count words, characters, sentences, paragraphs, reading time, and top keywords in real time inside your browser. Built for essays and reports.",
    overview:
      "Word Counter gives instant statistics for essays, lab abstracts, personal statements, and articles as you type or paste. Track word count, characters with and without spaces, sentence count, paragraph count, reading/speaking duration, and top repeated keywords.",
    useCases: [
      "Verify essay and research paper word counts against strict syllabus minimums and maximums.",
      "Estimate presentation speaking time before classroom speeches or project defenses.",
      "Spot overused words using the automatic keyword frequency list.",
    ],
    extraFaqs: [
      {
        q: "Can I export my counted text after editing?",
        a: "Yes. Use Copy Text for one-click clipboard copy or Export .txt to save a local text file.",
      },
    ],
  },
  "character-counter": {
    seoTitle: "Character Counter Free — Track Text Limits",
    metaDescription:
      "Count characters with and without spaces, UTF-8 bytes, words, and lines with live target limit bars for applications, abstracts, and bios.",
    overview:
      "Character Counter helps you hit strict character caps on scholarship portals, university applications, abstracts, and social profiles. Set any custom character limit, toggle whether spaces count, and clean casing or extra whitespace in one click.",
    useCases: [
      "Stay within 250, 500, or 1,500-character limits on college and scholarship forms.",
      "Check abstract lengths where spaces are excluded or counted separately.",
      "Measure UTF-8 byte lengths and clean extra spacing before pasting into forms.",
    ],
    extraFaqs: [
      {
        q: "Can I set my own custom character limit?",
        a: "Yes. Type any target number into the Target Limit box or tap a quick preset like 280, 500, or 1500.",
      },
    ],
  },
  "notes-formatter": {
    seoTitle: "Notes Formatter Free — Clean Messy Notes",
    metaDescription:
      "Clean copied PDF text and messy lecture notes in one click: unwrap broken line breaks, normalize bullets, deduplicate lines, and export Markdown.",
    overview:
      "Notes Formatter transforms messy text copied from PDFs, slides, and lecture transcripts into clean, readable study notes. Toggle automatic rules to unwrap broken PDF lines, standardize bullet points, remove duplicate lines, and fix capitalization.",
    useCases: [
      "Fix awkward mid-sentence line breaks when copying paragraphs out of academic PDFs.",
      "Standardize mixed bullet styles copied from multiple slide decks into clean Markdown.",
      "Deduplicate repeated lines from raw lecture transcripts before exporting.",
    ],
    extraFaqs: [
      {
        q: "Can I download my cleaned notes as a Markdown file?",
        a: "Yes. Click the .md button to save a formatted Markdown file or copy the output straight to your clipboard.",
      },
    ],
  },
  "markdown-to-pdf": {
    seoTitle: "Markdown to PDF Converter Free — Study Notes",
    metaDescription:
      "Write or paste Markdown notes with live preview and export crisp, selectable-text PDF documents on A4 or US Letter directly in your browser.",
    overview:
      "Markdown to PDF turns clean Markdown revision sheets, README documentation, and study guides into sharp, multi-page PDF documents with selectable text. Customize the document title, A4 or US Letter paper size, font scale, and footer page numbers.",
    useCases: [
      "Export structured Markdown lecture summaries into printable PDF study guides.",
      "Convert technical project documentation or code snippets into clean PDF handouts.",
      "Generate formatted reading notes without opening heavy word processors.",
    ],
    extraFaqs: [
      {
        q: "Does Markdown to PDF support code blocks and tables?",
        a: "Yes. Fenced code blocks, inline code, tables, blockquotes, ordered/unordered lists, and H1–H4 headings are all rendered cleanly.",
      },
    ],
  },
  "flashcard-maker": {
    seoTitle: "Flashcard Maker Free — Study Decks Local",
    metaDescription:
      "Create active-recall flashcard decks, bulk import Question | Answer cards, flip with keyboard shortcuts, track mastery, and save locally.",
    overview:
      "Flashcard Maker lets you build custom active-recall study decks that stay saved inside your browser's LocalStorage. Add cards individually or bulk-import dozens of lines at once, flip cards using Spacebar, shuffle decks, and track mastered cards.",
    useCases: [
      "Memorize vocabulary, anatomy terms, formulas, and key dates using active recall.",
      "Bulk-import Q&A revision lists from class notes in seconds.",
      "Export decks as JSON to back up or share with classmates offline.",
    ],
    extraFaqs: [
      {
        q: "How do keyboard shortcuts work in Study Mode?",
        a: "Press Spacebar or Enter on the card area to flip between question and answer.",
      },
    ],
  },
  "quiz-maker": {
    seoTitle: "Quiz Maker Free — Build Practice MCQ Tests",
    metaDescription:
      "Create self-graded multiple-choice quizzes with answer explanations, take practice tests locally, track your score, and export JSON decks.",
    overview:
      "Quiz Maker helps you test your understanding before midterms and finals by turning your notes into interactive multiple-choice practice tests. Write 4-option questions with optional explanations, take graded quizzes, and review mistakes immediately.",
    useCases: [
      "Simulate exam conditions with self-written multiple-choice practice questions.",
      "Include brief explanations on tricky concepts to reinforce why an option is right.",
      "Export practice quizzes as JSON files to share across your study group.",
    ],
    extraFaqs: [
      {
        q: "Can I see which answers I missed after submitting?",
        a: "Yes. Submitted quizzes highlight correct and incorrect choices side by side along with your custom explanations.",
      },
    ],
  },
  "pomodoro-timer": {
    seoTitle: "Pomodoro Timer Free — Focus Study Sessions",
    metaDescription:
      "Boost study focus with a distraction-free Pomodoro timer featuring custom work/break durations, task labels, session tracking, and audio chime.",
    overview:
      "Pomodoro Timer keeps deep study and coding sessions structured with customizable Focus, Short Break, and Long Break intervals. Wall-clock timestamp tracking keeps the timer accurate across browser tabs, while completed focus blocks save locally.",
    useCases: [
      "Break intimidating exam revision marathons into manageable 25-minute focus sprints.",
      "Customize 50/10 deep-work intervals for thesis writing or coding assignments.",
      "Track how many completed study blocks you finished across the day.",
    ],
    extraFaqs: [
      {
        q: "Can I mute the end-of-session chime?",
        a: "Yes. Toggle the speaker icon in the top-right corner of the timer workspace at any time.",
      },
    ],
  },
  "assignment-cover-page": {
    seoTitle: "Assignment Cover Page Generator Free PDF",
    metaDescription:
      "Create formal university assignment cover pages with live A4 preview, multiple layouts, custom accent colors, and instant PDF download.",
    overview:
      "Assignment Cover Page Generator builds clean, print-ready front pages for college homework and lab submissions in seconds. Customize institution, department, course code, student ID, instructor, layout style, and download directly as a crisp PDF.",
    useCases: [
      "Generate uniform front pages for weekly college assignments and lab submissions.",
      "Create a matching cover sheet and combine it with your report using Merge PDF.",
      "Switch cleanly between A4 and US Letter layouts based on campus standards.",
    ],
    extraFaqs: [
      {
        q: "Can I change the cover page border and accent color?",
        a: "Yes. Pick Modern Left Accent, Classic Framed, or Double Bordered Formal and set any hex accent color.",
      },
    ],
  },
  "project-report-cover": {
    seoTitle: "Project Report Cover Generator Free PDF",
    metaDescription:
      "Design multi-member capstone, thesis, or semester project cover pages with supervisor details, live preview, and instant PDF download.",
    overview:
      "Project Report Cover Generator produces structured title pages tailored for team capstones, mini-projects, and semester dissertations. Add multiple team members with ID numbers, supervisor titles, degree info, and export as an A4 or Letter PDF.",
    useCases: [
      "Format clean cover pages for final-year engineering or science capstone reports.",
      "List group project teammates and faculty supervisors neatly without fighting Word margins.",
      "Standardize front-matter title pages across multi-part technical documentation.",
    ],
    extraFaqs: [
      {
        q: "How many team members can I add to the project cover?",
        a: "You can dynamically add or remove as many student team members and IDs as your group requires.",
      },
    ],
  },
  "certificate-generator": {
    seoTitle: "Certificate Generator Free — Download PDF",
    metaDescription:
      "Create polished landscape certificates for workshops, clubs, hackathons, and project reports with custom borders and instant PDF download.",
    overview:
      "Certificate Generator produces landscape A4 certificates ready for student clubs, campus workshops, event participation, or project report declaration pages. Customize border styles, recipient names, issue dates, serial IDs, and dual signatories.",
    useCases: [
      "Issue participation or completion certificates for college workshops and hackathons.",
      "Generate formal project completion certificate pages for academic report bindings.",
      "Create appreciation certificates for student volunteers and event organizers.",
    ],
    extraFaqs: [
      {
        q: "Can I leave the second signatory blank if only one signature is needed?",
        a: "Yes. Clearing Signatory 2 hides that signature line cleanly in both the preview and downloaded PDF.",
      },
    ],
  },
  "acknowledgement-generator": {
    seoTitle: "Acknowledgement Generator Free — Report PDF",
    metaDescription:
      "Draft formal project or thesis acknowledgement pages with selectable tone presets, editable text, signature block, and instant PDF export.",
    overview:
      "Acknowledgement Generator helps you write respectful, properly structured acknowledgement pages for project reports and theses. Pick Formal Academic, Concise, or Research tone presets, customize every sentence in the editor, and export a formatted PDF.",
    useCases: [
      "Draft thank-you pages crediting project guides, HODs, and teammates in semester reports.",
      "Generate a clean acknowledgement section for bachelor's or master's thesis submissions.",
      "Copy polished acknowledgement text straight into Google Docs or Word.",
    ],
    extraFaqs: [
      {
        q: "Are my edits kept if I adjust fields without regenerating?",
        a: "Yes. Your text in the Editable Acknowledgement Body stays untouched until you click Regenerate Draft or switch tones.",
      },
    ],
  },
  "cgpa-calculator": {
    seoTitle: "CGPA Calculator Free — 4.0, 10.0 & Custom",
    metaDescription:
      "Calculate cumulative GPA across semesters with configurable 10.0, US 4.0, 5.0, or custom scales. Automatic LocalStorage saving and summary copy.",
    overview:
      "CGPA Calculator computes your credit-weighted Cumulative Grade Point Average across multiple terms without assuming one fixed grading system. Switch between 10-point, US 4.0, 5.0, or custom max scales and view total credits plus estimated percentage.",
    useCases: [
      "Track cumulative GPA after each semester's results are released.",
      "Simulate what SGPA you need in upcoming semesters to raise your overall CGPA.",
      "Copy a clean GPA and credit summary for internship or graduate applications.",
    ],
    extraFaqs: [
      {
        q: "Does it save my semester rows if I refresh the page?",
        a: "Yes. Your semesters, credits, and selected scale are automatically saved locally in your browser.",
      },
    ],
  },
  "sgpa-calculator": {
    seoTitle: "SGPA Calculator Free — Semester GPA Tool",
    metaDescription:
      "Calculate Semester Grade Point Average (SGPA) by entering course credits and letter or numeric grades with editable grading scale points.",
    overview:
      "SGPA Calculator computes your single-semester Grade Point Average accurately from course credits and earned grades. Choose letter grades or direct numeric points, and customize every letter grade's point value to match your university's handbook.",
    useCases: [
      "Check your expected SGPA before official university transcripts are published.",
      "Adapt letter-to-point tables (O, A+, A, B+, etc.) to match specific college regulations.",
      "See how high-credit core courses impact your semester average compared to electives.",
    ],
    extraFaqs: [
      {
        q: "Can I add or remove courses dynamically?",
        a: "Yes. Add as many courses as your semester includes or delete extra rows anytime.",
      },
    ],
  },
  "percentage-calculator": {
    seoTitle: "Percentage Calculator Free — Marks & Score",
    metaDescription:
      "Calculate subject aggregate percentage, quick obtained-vs-total percentages, and percentage score change across exams accurately.",
    overview:
      "Percentage Calculator offers three focused modes for academic scoring: Subject Marks Aggregate across multiple papers, Quick Score Percentage for single tests, and Score Change Percentage to measure improvement between exams.",
    useCases: [
      "Compute overall aggregate percentage across 5 or 6 semester subjects with varied max marks.",
      "Convert raw quiz or midterm scores into exact percentages immediately.",
      "Measure percentage improvement from midterm to final exam scores.",
    ],
    extraFaqs: [
      {
        q: "Can subjects have different maximum marks like 50, 75, and 100?",
        a: "Yes. Each row accepts its own maximum marks and computes the true weighted aggregate percentage.",
      },
    ],
  },
  "attendance-calculator": {
    seoTitle: "Attendance Calculator Free — Track 75% Rule",
    metaDescription:
      "Track subject-wise and combined college attendance percentages and instantly see how many classes you can safely miss or must attend.",
    overview:
      "Attendance Calculator monitors your per-subject and combined attendance against your college's minimum threshold (75%, 80%, 85%, or custom). It tells you immediately whether you have a safe skip buffer or how many consecutive classes you need to recover.",
    useCases: [
      "Monitor multiple lab and lecture courses in one place before end-semester eligibility checks.",
      "Find out immediately if taking a day off keeps you safely above 75% attendance.",
      "Check combined overall attendance across all enrolled courses.",
    ],
    extraFaqs: [
      {
        q: "Can I change the minimum required percentage from 75%?",
        a: "Yes. Enter any threshold between 1% and 99% or pick quick presets for 75%, 80%, or 85%.",
      },
    ],
  },
  "required-attendance-calculator": {
    seoTitle: "Required Attendance Calculator — Reach 75%",
    metaDescription:
      "Calculate exactly how many consecutive classes you must attend to hit 75%, 80%, or custom attendance targets—or how many you can skip.",
    overview:
      "Required Attendance Calculator solves exact attendance recovery and margin planning. Enter classes attended, total held, target percentage, and optional remaining classes in the term to learn how many classes in a row you need or your maximum reachable percentage.",
    useCases: [
      "Plan exact recovery streaks after missing lectures due to illness or travel.",
      "Verify whether hitting an 80% attendance requirement is still mathematically possible this term.",
      "Check how many upcoming classes you can miss safely once you are above target.",
    ],
    extraFaqs: [
      {
        q: "Do I have to enter remaining classes in the semester?",
        a: "No, remaining classes are optional. Adding them lets the tool calculate your maximum possible final attendance.",
      },
    ],
  },
  "gpa-to-percentage": {
    seoTitle: "GPA to Percentage Converter — 4.0 & 10.0",
    metaDescription:
      "Convert 4.0, 5.0, or 10.0 GPA/CGPA to percentage and back using transparent CBSE ×9.5, VTU, direct ×10, or custom university formulas.",
    overview:
      "GPA to Percentage Converter translates GPA or CGPA scores into percentages and reverses percentages back to GPA using explicit university conversion formulas. Choose CBSE/UGC ×9.5, VTU (CGPA − 0.75) × 10, US 4.0 linear, or define your own offset and multiplier.",
    useCases: [
      "Convert a 10-point CGPA into percentage using your board's official conversion formula.",
      "Translate percentages into a 4.0 GPA estimate when checking international program criteria.",
      "Enter a custom linear formula printed on the back of your university transcript.",
    ],
    extraFaqs: [
      {
        q: "Can I reverse-convert a percentage back into GPA?",
        a: "Yes. Click the mode toggle button at the top to switch between GPA → Percentage and Percentage → GPA.",
      },
    ],
  },
  "timetable-maker": {
    seoTitle: "Timetable Maker Free — Weekly Class Planner",
    metaDescription:
      "Build a color-coded Monday–Saturday college class timetable with times and room numbers. Auto-saved locally with clean print and JSON export.",
    overview:
      "Timetable Maker organizes your weekly lectures, labs, and seminars into a clean Monday–Saturday grid color-coded by subject. Your schedule persists automatically in LocalStorage, exports as JSON, and prints cleanly via your browser.",
    useCases: [
      "Set up a color-coded semester class schedule with room numbers at the start of term.",
      "Print or save a clean weekly timetable PDF using the built-in Print button.",
      "Export your timetable JSON to share with classmates taking the same section.",
    ],
    extraFaqs: [
      {
        q: "Are classes sorted by start time automatically?",
        a: "Yes. Each weekday column automatically orders classes chronologically by start time.",
      },
    ],
  },
  "exam-countdown": {
    seoTitle: "Exam Countdown Timer Free — Track Deadlines",
    metaDescription:
      "Track live day, hour, minute, and second countdowns for midterms, finals, and assignment deadlines, saved locally in your browser.",
    overview:
      "Exam Countdown keeps every upcoming midterm, final exam, and submission deadline sorted chronologically with live ticking day/hour/minute/second counters. Add room numbers or notes and keep everything saved in LocalStorage.",
    useCases: [
      "Track exact days remaining until final exam week or competitive entrance tests.",
      "Keep project milestone and scholarship application deadlines visible in one place.",
      "Prioritize revision time based on whichever exam is closest.",
    ],
    extraFaqs: [
      {
        q: "What happens after an exam date passes?",
        a: "The card updates to show 'Date reached / completed' and can be deleted anytime with one click.",
      },
    ],
  },
  "daily-study-planner": {
    seoTitle: "Daily Study Planner Free — Task & Time Log",
    metaDescription:
      "Organize daily study tasks with subject tags, time estimates, priority levels, and completion progress saved automatically in LocalStorage.",
    overview:
      "Daily Study Planner helps you structure each study day with subject tags, estimated minutes, priority labels, and scheduled time slots. Track completed vs. planned focus minutes and filter between All, Pending, and Done tasks.",
    useCases: [
      "Plan realistic daily study blocks before exams without over-scheduling.",
      "Separate high-priority assignments from quick review tasks using priority tags.",
      "Track total planned vs. completed study minutes across your day.",
    ],
    extraFaqs: [
      {
        q: "Can I clear completed tasks without deleting pending ones?",
        a: "Yes. Click Clear Done to remove only checked-off tasks while keeping pending items.",
      },
    ],
  },
  "apa-citation-generator": {
    seoTitle: "APA Citation Generator Free — APA 7th Style",
    metaDescription:
      "Generate accurate APA 7th edition references and in-text citations for websites, books, and journal articles with alphabetized list saving.",
    overview:
      "APA Citation Generator formats websites, books, and journal articles into APA 7th edition reference entries plus parenthetical and narrative in-text citations. Save multiple sources into a local alphabetized bibliography and copy all references at once.",
    useCases: [
      "Format APA 7th reference lists for psychology, nursing, and social science papers.",
      "Generate multi-author citations automatically with correct '&' and 'et al.' rules.",
      "Build and copy an alphabetized References section saved across browser sessions.",
    ],
    extraFaqs: [
      {
        q: "Does it format both parenthetical and narrative in-text citations?",
        a: "Yes. Both styles—such as (Smith, 2025) and Smith (2025)—are displayed with individual copy buttons.",
      },
    ],
  },
  "mla-citation-generator": {
    seoTitle: "MLA Citation Generator Free — MLA 9th Style",
    metaDescription:
      "Create accurate MLA 9th edition Works Cited entries and parenthetical citations for books, websites, and journals with local list saving.",
    overview:
      "MLA Citation Generator formats websites, books, and scholarly journals into clean MLA 9th edition Works Cited entries and in-text citations. Add multiple sources to build an alphabetized Works Cited list saved locally in your browser.",
    useCases: [
      "Format Works Cited entries for literature, humanities, and English composition essays.",
      "Handle two-author and 3+ author ('et al.') rules automatically per MLA 9.",
      "Include optional website access dates and journal volume/issue numbers cleanly.",
    ],
    extraFaqs: [
      {
        q: "How are dates formatted in MLA 9th edition?",
        a: "ISO dates like 2025-09-14 are formatted automatically into standard MLA style such as 14 Sep. 2025.",
      },
    ],
  },
  "qr-code-generator": {
    seoTitle: "QR Code Generator Free — PNG & SVG Offline",
    metaDescription:
      "Generate crisp offline QR codes for links, slides, Google Forms, and portfolios with custom colors and instant PNG or SVG download.",
    overview:
      "QR Code Generator creates clean, non-expiring QR codes locally in your browser without tracking redirects. Customize foreground and background colors, error correction levels, and export high-resolution PNG or infinitely sharp SVG vectors.",
    useCases: [
      "Put a scannable QR code on presentation slides linking to your demo or survey.",
      "Embed a sharp vector SVG QR code on research posters linking to GitHub repos or papers.",
      "Share study group invite links or portfolio URLs without shortened redirect links.",
    ],
    extraFaqs: [
      {
        q: "Which error correction level should I choose for slides?",
        a: "Medium (15%) works well for clean screens; choose High (30%) if printing on textured paper or small badges.",
      },
    ],
  },
  "unit-converter": {
    seoTitle: "Unit Converter Free — Length, Mass & Data",
    metaDescription:
      "Convert length, mass, temperature, data storage (KB vs KiB), time, and angles accurately for STEM homework and lab reports in your browser.",
    overview:
      "Academic & STEM Unit Converter performs fast, high-precision conversions across Length, Mass, Temperature, Data Storage (both decimal KB/MB/GB and binary KiB/MiB/GiB), Time, and Angles. View your target conversion plus every unit in the category simultaneously.",
    useCases: [
      "Verify SI and imperial unit conversions during physics, chemistry, and engineering labs.",
      "Compare decimal storage units (GB) with binary memory sizes (GiB) in CS coursework.",
      "Convert degrees to radians quickly without switching between separate calculators.",
    ],
    extraFaqs: [
      {
        q: "Can I swap From and To units in one click?",
        a: "Yes. Click the swap arrow button between the From and To dropdowns to reverse the conversion.",
      },
    ],
  },
  "watermark-pdf": {
    seoTitle: "PDF Watermark & Page Numbers Free Online",
    metaDescription:
      "Add custom diagonal watermarks and automatic page numbers to any PDF directly in your browser. Zero signup, zero file uploads, instant download.",
    overview:
      "PDF Watermark & Page Numbers stamps custom text watermarks (such as DRAFT, CONFIDENTIAL, or your name) and clean footer page numbers onto every page of a PDF locally using pdf-lib. Customize opacity, angle, font size, color, and page-number alignment.",
    useCases: [
      "Add Page 1 of N footers to multi-page assignment reports, resumes, and lab manuals.",
      "Stamp DRAFT or DO NOT DISTRIBUTE watermarks on portfolio samples and thesis previews.",
      "Number merged PDF packets cleanly after combining cover pages and chapters.",
    ],
    extraFaqs: [
      {
        q: "Can I customize the watermark color and transparency?",
        a: "Yes. Choose any accent color, adjust opacity from 5% to 60%, and set diagonal or horizontal rotation.",
      },
    ],
  },
  "image-compressor": {
    seoTitle: "Image Compressor & Resizer Free — Target KB",
    metaDescription:
      "Compress JPG, PNG, and WebP images, resize pixels, or shrink photos under exact 50 KB / 100 KB portal limits locally in your browser.",
    overview:
      "Image Compressor & Resizer shrinks and resizes photos locally via HTML5 Canvas without sending personal photos to remote servers. Pick manual quality/width controls, choose quick portal presets, or enter a Target Max KB cap to fit strict upload forms.",
    useCases: [
      "Shrink passport photos and signatures under 50 KB or 100 KB for exam and visa portals.",
      "Convert heavy PNG screenshots into lightweight WebP or JPEG files for docs and websites.",
      "Resize high-megapixel phone photos down to 1080px or 800px before uploading.",
    ],
    extraFaqs: [
      {
        q: "Does compressing a PNG with transparency keep transparency?",
        a: "Choosing PNG or WebP preserves alpha transparency; choosing JPEG fills transparent regions with a clean white background.",
      },
    ],
  },
  "organize-pdf": {
    seoTitle: "Organize PDF Pages Free — Reorder & Rotate",
    metaDescription:
      "Reorder, rotate, duplicate, and delete PDF pages visually with live thumbnails directly in your browser. Free, fast, no signup, zero uploads.",
    overview:
      "PDF Visual Page Organizer renders lightweight page thumbnails locally using PDF.js so you can visually rearrange, rotate, duplicate, or remove pages in a single workspace. The final PDF is rebuilt losslessly with pdf-lib without sending documents to any server.",
    useCases: [
      "Fix out-of-order scanned assignment pages and sideways sheets in one visual pass.",
      "Move a newly merged cover page or table of contents to the front of a report.",
      "Duplicate a template form page or reverse slide order before exporting.",
    ],
    extraFaqs: [
      {
        q: "Can I undo page deletions or reorder changes before downloading?",
        a: "Yes. Click Reset Order anytime to restore all original pages and rotations from your uploaded PDF.",
      },
    ],
  },
  "sign-pdf": {
    seoTitle: "Sign PDF Free Online — Draw & Place Offline",
    metaDescription:
      "Draw, type, or upload your signature and place it accurately on any PDF page directly in your browser. Free, no signup, zero server uploads.",
    overview:
      "Sign PDF & Signature Pad lets you sign internship offer letters, NOC forms, rent agreements, and project declarations without uploading private documents online. Create a signature by drawing, typing, or uploading an image, position it visually on the page preview, optionally add a date stamp, and download the signed PDF.",
    useCases: [
      "Sign college NOC forms, internship offer letters, and scholarship declarations privately.",
      "Add handwritten-style signatures and date stamps to freelance contracts or invoices.",
      "Place an existing transparent PNG signature onto multi-page PDF documents on mobile or desktop.",
    ],
    extraFaqs: [
      {
        q: "Can I include today's date underneath my signature?",
        a: "Yes. Enable the optional Date Stamp toggle and customize the text before building the signed PDF.",
      },
    ],
  },
  "pdf-to-text": {
    seoTitle: "PDF to Text Extractor Free — Copy Text Offline",
    metaDescription:
      "Extract selectable text from any PDF page-by-page directly in your browser. Copy clean text or download .txt with zero file uploads or signup.",
    overview:
      "PDF to Text Extractor reads embedded text layers from academic papers, eBooks, lecture slides, and contracts right inside your browser using PDF.js. Filter specific page ranges, optionally unwrap broken lines, inspect page-by-page results, and export as a plain .txt file.",
    useCases: [
      "Pull quotes, abstracts, and sections from multi-page research PDFs into your notes.",
      "Extract text from specific page ranges of a textbook or syllabus without manual copying.",
      "Convert digital PDF reports into plain .txt files for word counting or editing.",
    ],
    extraFaqs: [
      {
        q: "Can I extract text from only specific pages of a large PDF?",
        a: "Yes. Select Custom range and enter pages like 1-3, 6 to extract only the sections you need.",
      },
    ],
  },
  "text-diff": {
    seoTitle: "Text Diff Checker Free Online — Compare Text & Code",
    metaDescription:
      "Compare two texts, essay drafts, JSON, or code files side-by-side in your browser. Highlight line and word differences locally with zero uploads.",
    overview:
      "Text Diff & Comparison Tool computes fast line-by-line and inline word-level differences between two versions of any text, essay draft, Markdown note, JSON config, or source code file directly in your browser. Switch between Side-by-Side, Unified, and Inline Prose views, filter unchanged lines, ignore extra whitespace or casing, and export a standard .diff patch.",
    useCases: [
      "Compare two revisions of an academic essay, SOP, cover letter, or lab report before final submission.",
      "Inspect code, JSON, CSV, or config file edits side-by-side without logging into external diff websites.",
      "Proofread edited paragraphs cleanly in Inline Prose view to spot word-level additions and deletions.",
    ],
    extraFaqs: [
      {
        q: "Can I ignore capitalization or spacing differences when comparing texts?",
        a: "Yes. Enable Ignore extra spaces or Ignore case above the input panes to focus strictly on meaningful content changes.",
      },
      {
        q: "Can I upload files instead of pasting text manually?",
        a: "Yes. Use the Load File buttons above either pane to open local .txt, .md, .json, .csv, or code files directly in the browser.",
      },
    ],
  },
  "resume-builder": {
    seoTitle: "ATS Resume & CV Builder Free — Export Clean PDF",
    metaDescription:
      "Build an ATS-friendly resume or CV with live preview, readiness score, and selectable-text PDF export directly in your browser. Zero signup or uploads.",
    overview:
      "ATS Resume & CV Builder helps students, fresh graduates, and professionals create clean single-column resumes without watermarks, paywalls, or account signups. Edit contact metadata, internships, projects, education, and skill groups alongside a live paper preview, check ATS readiness tips, and export a selectable-text PDF or JSON backup locally.",
    useCases: [
      "Create internship and campus placement resumes using Classic Centered or Compact 1-Page templates.",
      "Tailor project bullets and skill keywords for software, data, or business roles with live ATS checks.",
      "Maintain a portable resume backup via browser LocalStorage and JSON export without third-party clouds.",
    ],
    extraFaqs: [
      {
        q: "Does this resume builder add watermarks or lock PDF downloads behind signup?",
        a: "Never. All templates, ATS checks, JSON backups, and PDF exports are completely free with zero watermarks or login walls.",
      },
      {
        q: "Which paper sizes and fonts are supported?",
        a: "You can switch between A4 and US Letter page sizes and export using clean sans-serif (Helvetica) or serif (Times) typography.",
      },
    ],
  },
  "color-palette-contrast": {
    seoTitle: "Color Palette & WCAG Contrast Checker Free Online",
    metaDescription:
      "Check WCAG AA/AAA color contrast ratios, auto-fix text accessibility, generate 50-950 shade scales, and extract palettes from images locally in browser.",
    overview:
      "Color Palette & WCAG Contrast Checker brings together accessibility testing, brand palette harmonies, 50-950 UI shade scales, and local image color sampling in one fast browser tool. Test foreground/background pairs against WCAG 2.1 AA and AAA thresholds, auto-adjust text lightness without losing brand hue, and export CSS variables, Tailwind v4 tokens, JSON, or SVG swatches.",
    useCases: [
      "Verify accessible UI button, badge, and body text contrast before shipping web apps or slide decks.",
      "Extract 5 cohesive hex colors locally from a logo, inspiration photo, or UI screenshot via HTML5 Canvas.",
      "Generate full 50-950 brand shade ramps ready to paste straight into CSS :root variables or Tailwind @theme.",
    ],
    extraFaqs: [
      {
        q: "What does Auto-Fix AA / Boost to AAA do?",
        a: "It preserves your foreground color's hue and saturation while adjusting lightness via binary search until the foreground meets 4.5:1 (AA) or 7.0:1 (AAA) contrast against your background.",
      },
      {
        q: "Which formats can I export my palette in?",
        a: "You can copy ready-to-use CSS custom properties, Tailwind v4 @theme variables, structured JSON, individual HEX values, or download a vector SVG swatch banner.",
      },
    ],
  },
  "regex-tester": {
    seoTitle: "Regex Tester Free Online — Live Match & Groups",
    metaDescription:
      "Test regular expressions live in your browser with color-coded match highlights, capture groups, find-and-replace, cheat sheet, and JS/Python snippets.",
    overview:
      "Regex Tester & Live Playground lets students, developers, and data analysts write, debug, and test regular expressions directly inside their browser with zero server calls. Inspect color-coded inline matches, numbered and named capture groups, live Find & Replace substitutions, one-click JavaScript/Python code snippets, and an interactive token cheat sheet.",
    useCases: [
      "Validate and debug email, URL, date, hex color, or IPv4 patterns before writing form validation.",
      "Extract matching fields or JSON arrays from server logs, CSV exports, and assignment datasets.",
      "Learn regular expressions quickly using built-in presets and clickable cheat sheet tokens.",
    ],
    extraFaqs: [
      {
        q: "How does it handle zero-length matches like ^ or a*?",
        a: "StudentKit includes automatic cursor advancement for zero-width global matches and caps match lists at 1,000 items so your browser tab stays responsive.",
      },
      {
        q: "Can I export matched strings to JSON or copy a code snippet?",
        a: "Yes. Click Copy Matches or Export JSON in the toolbar, or switch to the Code Snippet tab for JavaScript and Python snippets.",
      },
    ],
  },
  "base64-url-jwt-decoder": {
    seoTitle: "Base64, URL & JWT Decoder — Local Dev Inspector",
    metaDescription:
      "Encode or decode UTF-8 Base64, files to Data URIs, URL query params, and inspect JWT headers & claims locally in your browser with zero uploads.",
    overview:
      "Base64, URL & JWT Inspector combines three essential developer and CS-coursework utilities inside a private browser workspace. Encode or decode UTF-8 Base64 & Base64URL strings, convert local images/files into Data URIs, inspect URL query parameters cleanly, and decode JWT headers, payload claims, and iat/exp timestamps without leaking tokens to third-party servers.",
    useCases: [
      "Debug authentication tokens and check JWT expiration times locally without sending secrets online.",
      "Encode/decode Unicode text, OAuth callback URLs, or messy tracking query strings cleanly.",
      "Convert small PNG icons, SVGs, or assets into inline Base64 Data URIs for HTML and CSS.",
    ],
    extraFaqs: [
      {
        q: "Does JWT inspection verify cryptographic signatures with my secret key?",
        a: "No—for safety and zero-backend design, StudentKit decodes and formats the Base64URL header, payload claims, and timestamps locally without asking for signing secrets or private keys.",
      },
      {
        q: "Can I parse query parameters from a full URL?",
        a: "Yes. In the URL & Query Parser tab, pasting any URL or query string automatically renders decoded protocol, host, path, and key-value parameter rows.",
      },
    ],
  },
  "json-csv-formatter": {
    seoTitle: "JSON & CSV Formatter Free — Validate & Convert",
    metaDescription:
      "Validate JSON syntax with line errors, beautify or minify payloads, and convert JSON to CSV or CSV to JSON with live table preview in your browser.",
    overview:
      "JSON & CSV Formatter / Converter validates JSON payloads with exact line and column diagnostics, formats or minifies structures, sorts object keys alphabetically, and converts cleanly between JSON and RFC 4180 CSV with a live table preview.",
    useCases: [
      "Debug malformed API JSON responses and format raw minified payloads before committing.",
      "Convert scraped or API JSON arrays into clean CSV spreadsheets for Excel and Google Sheets.",
      "Transform CSV gradebooks or survey exports into structured JSON arrays for web projects.",
    ],
    extraFaqs: [
      {
        q: "Does the CSV parser handle commas and quotes inside cells?",
        a: "Yes. StudentKit implements RFC 4180 quoted-field parsing so commas, escaped double quotes, and multi-line values stay intact.",
      },
    ],
  },
  "password-generator": {
    seoTitle: "Password & Passphrase Generator — Web Crypto Free",
    metaDescription:
      "Generate cryptographic random passwords and memorable passphrases using Web Crypto API, check bit entropy, and test strength locally offline.",
    overview:
      "Password & Passphrase Generator uses your browser's cryptographically secure Web Crypto API to generate strong random passwords, Diceware-style word passphrases, and real-time Shannon bit-entropy audits completely offline.",
    useCases: [
      "Create unique 16–32 character passwords for university portals, GitHub, and cloud accounts.",
      "Generate easy-to-type capitalized word passphrases with separators and numbers.",
      "Check entropy bits and character coverage of an existing password locally without leaking it online.",
    ],
    extraFaqs: [
      {
        q: "What is Exclude Ambiguous characters?",
        a: "It removes visually confusing characters such as 0, O, 1, l, and I so passwords are easy to read and retype cleanly.",
      },
    ],
  },
  "hash-uuid-generator": {
    seoTitle: "SHA-256 Hash & UUID Generator — File Checksum Free",
    metaDescription:
      "Compute SHA-256, SHA-512, SHA-384, and SHA-1 hashes for text or local files and generate UUID v4, ULID, and NanoID batches privately in your browser.",
    overview:
      "Hash (SHA-256) & UUID Generator computes cryptographic SHA-1, SHA-256, SHA-384, and SHA-512 digests via Web Crypto subtle hashing for both plain text and local files, alongside instant checksum comparison and batch UUID v4, ULID, and NanoID generation.",
    useCases: [
      "Verify SHA-256 checksums of downloaded software installers, datasets, and PDFs without uploading.",
      "Generate batches of UUID v4 primary keys, sortable ULIDs, or compact NanoIDs while building APIs.",
      "Compare expected publisher hashes against computed file digests in one paste.",
    ],
    extraFaqs: [
      {
        q: "Is there a file size limit for local checksum verification?",
        a: "Browser tab memory safely supports files up to 150 MB directly via ArrayBuffer subtle hashing.",
      },
    ],
  },
  "cron-timestamp-converter": {
    seoTitle: "Cron Explainer & Unix Timestamp Converter Free",
    metaDescription:
      "Convert Unix seconds and milliseconds to UTC/local ISO dates, explain 5-field cron expressions, and preview the next 5 scheduled runs locally.",
    overview:
      "Unix Timestamp & Cron Explainer translates epoch seconds, milliseconds, and ISO date strings bidirectionally and validates 5-field cron schedules in plain English alongside the next 5 upcoming execution timestamps.",
    useCases: [
      "Convert database epoch integers or JWT iat/exp numbers into readable local and UTC timestamps.",
      "Verify weekday, hourly, or monthly cron schedules before deploying Cloudflare Workers or GitHub Actions.",
      "Check upcoming cron firing times locally without running test servers.",
    ],
    extraFaqs: [
      {
        q: "Can I type ISO dates like 2026-12-28T10:30:00Z into the timestamp box?",
        a: "Yes. Both numeric Unix epochs and standard ISO/date strings are parsed automatically into Unix seconds, milliseconds, and relative time.",
      },
    ],
  },
  "number-base-converter": {
    seoTitle: "Binary, Hex & Number Base Converter Free Online",
    metaDescription:
      "Convert binary, octal, decimal, hex, and base 2-36 integers with BigInt precision, 8/16/32-bit two's complement, and bitwise AND/OR/XOR tools.",
    overview:
      "Binary, Hex & Number Base Converter uses JavaScript BigInt arithmetic so computer science and engineering students can convert arbitrarily large integers across Binary, Octal, Decimal, Hexadecimal, and custom bases (2–36), inspect two's complement representations, and evaluate bitwise logic.",
    useCases: [
      "Check digital logic homework conversions between binary, hex, and two's complement signed bytes.",
      "Convert 64-bit memory addresses, bitmasks, and color channels without floating-point rounding.",
      "Test binary AND, OR, and XOR bitmask operations interactively.",
    ],
    extraFaqs: [
      {
        q: "How are negative integers shown in Two's Complement?",
        a: "StudentKit masks values to 8-bit, 16-bit, or 32-bit unsigned bit widths using BigInt.asUintN so negative signed integers display exact two's complement bit patterns.",
      },
    ],
  },
  "image-cropper-passport": {
    seoTitle: "Image Cropper & Passport Photo Maker — A4 PDF",
    metaDescription:
      "Crop photos to Passport 35x45mm, US Visa 2x2, or square ratios and export single JPG/PNG files or A4 print-ready photo sheet PDFs in your browser.",
    overview:
      "Image Cropper & Passport Photo Maker lets students, applicants, and creators crop portrait photos locally with zoom, pan, rotation, and background fill controls—and export either individual cropped JPG/PNG files or multi-copy A4 PDF print sheets.",
    useCases: [
      "Prepare exact 35x45mm passport or 2x2 inch visa/exam portal headshots without Photoshop.",
      "Arrange 8 or 12 exact-scale passport photos onto a single A4 PDF for affordable local printing.",
      "Crop square avatars or 16:9 presentation thumbnails privately with zero uploads.",
    ],
    extraFaqs: [
      {
        q: "Can I adjust face alignment and tilt before downloading?",
        a: "Yes. Use the Zoom, Horizontal Pan, Vertical Pan, and Straighten/Rotate sliders with live Canvas preview.",
      },
    ],
  },
  "statistics-calculator": {
    seoTitle: "Statistics & Standard Deviation Calculator Free",
    metaDescription:
      "Calculate mean, median, mode, variance, sample and population standard deviation, quartiles, IQR, Z-scores, and frequency histograms locally.",
    overview:
      "Statistics & Standard Deviation Calculator turns raw comma-, space-, or newline-separated numeric datasets into complete descriptive statistics including averages, spread metrics, quartiles, frequency bin histograms, and Z-scores directly in your browser.",
    useCases: [
      "Compute lab experiment averages, standard deviation, and outliers for physics and biology reports.",
      "Inspect exam score distributions with Q1, Q3, IQR, and histogram bins.",
      "Calculate Z-scores quickly for probability and statistics coursework.",
    ],
    extraFaqs: [
      {
        q: "What happens if a dataset has multiple modes or no repeated numbers?",
        a: "All tied highest-frequency values are listed when multi-modal, and None is displayed if every value occurs only once.",
      },
    ],
  },
  "equation-matrix-solver": {
    seoTitle: "Matrix & Quadratic Equation Solver Free Online",
    metaDescription:
      "Compute 2x2 and 3x3 matrix multiplication, determinant, transpose, and inverse alongside quadratic roots and parabola vertex locally in browser.",
    overview:
      "Matrix & Quadratic Equation Solver provides instant linear algebra operations for 2x2 and 3x3 matrices (multiplication, addition, subtraction, determinant, transpose, and inverse) alongside a quadratic formula solver reporting real/complex roots, discriminant, and vertex.",
    useCases: [
      "Verify linear algebra matrix multiplication, determinants, and cofactor inverses during study.",
      "Solve quadratic equations with complex roots and inspect parabola vertices accurately.",
      "Quickly double-check engineering mechanics and systems of equations assignments.",
    ],
    extraFaqs: [
      {
        q: "Does matrix multiplication support both 2x2 and 3x3 matrices?",
        a: "Yes. Toggle cleanly between 2x2 and 3x3 grid sizes while preserving existing corner entries.",
      },
    ],
  },
  "loan-compound-calculator": {
    seoTitle: "Loan EMI & Compound Interest Calculator Free",
    metaDescription:
      "Calculate student loan monthly EMI, total interest, and yearly amortization schedules plus compound savings and SIP growth privately in browser.",
    overview:
      "Loan EMI & Compound Interest Calculator helps students and graduates model education loan repayments with full year-by-year principal/interest amortization tables, and simulate long-term compound savings and monthly SIP investments locally.",
    useCases: [
      "Compare education loan tenure options and see how rate changes impact total interest paid.",
      "Estimate compound wealth growth from monthly student internship savings or SIP contributions.",
      "Review annual ending balances and cumulative interest breakdowns cleanly.",
    ],
    extraFaqs: [
      {
        q: "Is the EMI calculator currency-neutral?",
        a: "Yes. All outputs work smoothly with any currency (INR, USD, EUR, GBP) since interest rate percentages and principal scales apply uniformly.",
      },
    ],
  },
  "timezone-meeting-planner": {
    seoTitle: "World Timezone & Meeting Overlap Planner Free",
    metaDescription:
      "Compare global timezones side-by-side, find daytime 8 AM-9 PM meeting overlap across cities, and copy clean invite schedules offline in browser.",
    overview:
      "World Timezone & Meeting Overlap Planner compares global cities simultaneously using your browser's IANA timezone database, highlights friendly 8 AM–9 PM daytime windows as you drag the UTC slider, and generates ready-to-copy meeting invites.",
    useCases: [
      "Schedule international hackathons, study groups, and remote standups without time math errors.",
      "Check DST-adjusted local times across US, Europe, India, Singapore, Japan, and Australia.",
      "Copy a multi-timezone breakdown straight into Slack, Discord, or email invitations.",
    ],
    extraFaqs: [
      {
        q: "Can I add or remove cities from the comparison grid?",
        a: "Yes. Select any major global city from the dropdown to add it, or remove cities you don't need.",
      },
    ],
  },
  ...EXTRA_100_SEO,
};
