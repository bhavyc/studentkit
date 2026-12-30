"use client";

import dynamic from "next/dynamic";

const LoadingPane = () => (
  <div className="flex min-h-48 items-center justify-center text-sm text-zinc-500">
    Loading tool workspace...
  </div>
);

const MergePdfTool = dynamic(
  () => import("@/components/tools/pdf/MergePdfTool").then((m) => m.MergePdfTool),
  { loading: LoadingPane }
);
const SplitPdfTool = dynamic(
  () => import("@/components/tools/pdf/SplitPdfTool").then((m) => m.SplitPdfTool),
  { loading: LoadingPane }
);
const CompressPdfTool = dynamic(
  () => import("@/components/tools/pdf/CompressPdfTool").then((m) => m.CompressPdfTool),
  { loading: LoadingPane }
);
const RotatePdfTool = dynamic(
  () => import("@/components/tools/pdf/RotatePdfTool").then((m) => m.RotatePdfTool),
  { loading: LoadingPane }
);
const PdfToJpgTool = dynamic(
  () => import("@/components/tools/pdf/PdfToJpgTool").then((m) => m.PdfToJpgTool),
  { loading: LoadingPane }
);
const JpgToPdfTool = dynamic(
  () => import("@/components/tools/pdf/JpgToPdfTool").then((m) => m.JpgToPdfTool),
  { loading: LoadingPane }
);
const ExtractPdfPagesTool = dynamic(
  () => import("@/components/tools/pdf/ExtractPdfPagesTool").then((m) => m.ExtractPdfPagesTool),
  { loading: LoadingPane }
);
const DeletePdfPagesTool = dynamic(
  () => import("@/components/tools/pdf/DeletePdfPagesTool").then((m) => m.DeletePdfPagesTool),
  { loading: LoadingPane }
);
const WatermarkPdfTool = dynamic(
  () => import("@/components/tools/pdf/WatermarkPdfTool").then((m) => m.WatermarkPdfTool),
  { loading: LoadingPane }
);
const OrganizePdfTool = dynamic(
  () => import("@/components/tools/pdf/OrganizePdfTool").then((m) => m.OrganizePdfTool),
  { loading: LoadingPane }
);
const SignPdfTool = dynamic(
  () => import("@/components/tools/pdf/SignPdfTool").then((m) => m.SignPdfTool),
  { loading: LoadingPane }
);
const PdfToTextTool = dynamic(
  () => import("@/components/tools/pdf/PdfToTextTool").then((m) => m.PdfToTextTool),
  { loading: LoadingPane }
);

const WordCounterTool = dynamic(
  () => import("@/components/tools/study/WordCounterTool").then((m) => m.WordCounterTool),
  { loading: LoadingPane }
);
const CharacterCounterTool = dynamic(
  () => import("@/components/tools/study/CharacterCounterTool").then((m) => m.CharacterCounterTool),
  { loading: LoadingPane }
);
const NotesFormatterTool = dynamic(
  () => import("@/components/tools/study/NotesFormatterTool").then((m) => m.NotesFormatterTool),
  { loading: LoadingPane }
);
const MarkdownToPdfTool = dynamic(
  () => import("@/components/tools/study/MarkdownToPdfTool").then((m) => m.MarkdownToPdfTool),
  { loading: LoadingPane }
);
const FlashcardMakerTool = dynamic(
  () => import("@/components/tools/study/FlashcardMakerTool").then((m) => m.FlashcardMakerTool),
  { loading: LoadingPane }
);
const QuizMakerTool = dynamic(
  () => import("@/components/tools/study/QuizMakerTool").then((m) => m.QuizMakerTool),
  { loading: LoadingPane }
);
const PomodoroTimerTool = dynamic(
  () => import("@/components/tools/study/PomodoroTimerTool").then((m) => m.PomodoroTimerTool),
  { loading: LoadingPane }
);
const TextDiffTool = dynamic(
  () => import("@/components/tools/study/TextDiffTool").then((m) => m.TextDiffTool),
  { loading: LoadingPane }
);

const AssignmentCoverTool = dynamic(
  () => import("@/components/tools/assignment/AssignmentCoverTool").then((m) => m.AssignmentCoverTool),
  { loading: LoadingPane }
);
const ProjectCoverTool = dynamic(
  () => import("@/components/tools/assignment/ProjectCoverTool").then((m) => m.ProjectCoverTool),
  { loading: LoadingPane }
);
const CertificateGeneratorTool = dynamic(
  () => import("@/components/tools/assignment/CertificateGeneratorTool").then((m) => m.CertificateGeneratorTool),
  { loading: LoadingPane }
);
const AcknowledgementGeneratorTool = dynamic(
  () => import("@/components/tools/assignment/AcknowledgementGeneratorTool").then((m) => m.AcknowledgementGeneratorTool),
  { loading: LoadingPane }
);

const CgpaCalculatorTool = dynamic(
  () => import("@/components/tools/calculators/CgpaCalculatorTool").then((m) => m.CgpaCalculatorTool),
  { loading: LoadingPane }
);
const SgpaCalculatorTool = dynamic(
  () => import("@/components/tools/calculators/SgpaCalculatorTool").then((m) => m.SgpaCalculatorTool),
  { loading: LoadingPane }
);
const PercentageCalculatorTool = dynamic(
  () => import("@/components/tools/calculators/PercentageCalculatorTool").then((m) => m.PercentageCalculatorTool),
  { loading: LoadingPane }
);
const AttendanceCalculatorTool = dynamic(
  () => import("@/components/tools/calculators/AttendanceCalculatorTool").then((m) => m.AttendanceCalculatorTool),
  { loading: LoadingPane }
);
const RequiredAttendanceCalculatorTool = dynamic(
  () => import("@/components/tools/calculators/RequiredAttendanceCalculatorTool").then((m) => m.RequiredAttendanceCalculatorTool),
  { loading: LoadingPane }
);
const GpaToPercentageTool = dynamic(
  () => import("@/components/tools/calculators/GpaToPercentageTool").then((m) => m.GpaToPercentageTool),
  { loading: LoadingPane }
);

const TimetableMakerTool = dynamic(
  () => import("@/components/tools/productivity/TimetableMakerTool").then((m) => m.TimetableMakerTool),
  { loading: LoadingPane }
);
const ExamCountdownTool = dynamic(
  () => import("@/components/tools/productivity/ExamCountdownTool").then((m) => m.ExamCountdownTool),
  { loading: LoadingPane }
);
const DailyStudyPlannerTool = dynamic(
  () => import("@/components/tools/productivity/DailyStudyPlannerTool").then((m) => m.DailyStudyPlannerTool),
  { loading: LoadingPane }
);

const CitationGeneratorTool = dynamic(
  () => import("@/components/tools/citation/CitationGeneratorTool").then((m) => m.CitationGeneratorTool),
  { loading: LoadingPane }
);

const QrCodeGeneratorTool = dynamic(
  () => import("@/components/tools/utilities/QrCodeGeneratorTool").then((m) => m.QrCodeGeneratorTool),
  { loading: LoadingPane }
);
const UnitConverterTool = dynamic(
  () => import("@/components/tools/utilities/UnitConverterTool").then((m) => m.UnitConverterTool),
  { loading: LoadingPane }
);
const ImageCompressorTool = dynamic(
  () => import("@/components/tools/utilities/ImageCompressorTool").then((m) => m.ImageCompressorTool),
  { loading: LoadingPane }
);
const ResumeBuilderTool = dynamic(
  () => import("@/components/tools/utilities/ResumeBuilderTool").then((m) => m.ResumeBuilderTool),
  { loading: LoadingPane }
);
const ColorPaletteContrastTool = dynamic(
  () =>
    import("@/components/tools/utilities/ColorPaletteContrastTool").then(
      (m) => m.ColorPaletteContrastTool
    ),
  { loading: LoadingPane }
);
const RegexTesterTool = dynamic(
  () =>
    import("@/components/tools/utilities/RegexTesterTool").then(
      (m) => m.RegexTesterTool
    ),
  { loading: LoadingPane }
);
const Base64UrlJwtTool = dynamic(
  () =>
    import("@/components/tools/utilities/Base64UrlJwtTool").then(
      (m) => m.Base64UrlJwtTool
    ),
  { loading: LoadingPane }
);
const JsonCsvFormatterTool = dynamic(
  () =>
    import("@/components/tools/utilities/JsonCsvFormatterTool").then(
      (m) => m.JsonCsvFormatterTool
    ),
  { loading: LoadingPane }
);
const PasswordGeneratorTool = dynamic(
  () =>
    import("@/components/tools/utilities/PasswordGeneratorTool").then(
      (m) => m.PasswordGeneratorTool
    ),
  { loading: LoadingPane }
);
const HashUuidGeneratorTool = dynamic(
  () =>
    import("@/components/tools/utilities/HashUuidGeneratorTool").then(
      (m) => m.HashUuidGeneratorTool
    ),
  { loading: LoadingPane }
);
const CronTimestampTool = dynamic(
  () =>
    import("@/components/tools/productivity/CronTimestampTool").then(
      (m) => m.CronTimestampTool
    ),
  { loading: LoadingPane }
);
const NumberBaseConverterTool = dynamic(
  () =>
    import("@/components/tools/calculators/NumberBaseConverterTool").then(
      (m) => m.NumberBaseConverterTool
    ),
  { loading: LoadingPane }
);
const ImageCropperPassportTool = dynamic(
  () =>
    import("@/components/tools/utilities/ImageCropperPassportTool").then(
      (m) => m.ImageCropperPassportTool
    ),
  { loading: LoadingPane }
);
const StatisticsCalculatorTool = dynamic(
  () =>
    import("@/components/tools/calculators/StatisticsCalculatorTool").then(
      (m) => m.StatisticsCalculatorTool
    ),
  { loading: LoadingPane }
);
const EquationMatrixSolverTool = dynamic(
  () =>
    import("@/components/tools/calculators/EquationMatrixSolverTool").then(
      (m) => m.EquationMatrixSolverTool
    ),
  { loading: LoadingPane }
);
const LoanCompoundCalculatorTool = dynamic(
  () =>
    import("@/components/tools/calculators/LoanCompoundCalculatorTool").then(
      (m) => m.LoanCompoundCalculatorTool
    ),
  { loading: LoadingPane }
);
const TimezonePlannerTool = dynamic(
  () =>
    import("@/components/tools/productivity/TimezonePlannerTool").then(
      (m) => m.TimezonePlannerTool
    ),
  { loading: LoadingPane }
);
const UnitStemConverterTool = dynamic(
  () =>
    import("@/components/tools/batch/UnitStemConverterTool").then(
      (m) => m.UnitStemConverterTool
    ),
  { loading: LoadingPane }
);
const MathPhysicsCalculatorTool = dynamic(
  () =>
    import("@/components/tools/batch/MathPhysicsCalculatorTool").then(
      (m) => m.MathPhysicsCalculatorTool
    ),
  { loading: LoadingPane }
);
const TextDevTransformerTool = dynamic(
  () =>
    import("@/components/tools/batch/TextDevTransformerTool").then(
      (m) => m.TextDevTransformerTool
    ),
  { loading: LoadingPane }
);
const CssDesignGeneratorsTool = dynamic(
  () =>
    import("@/components/tools/batch/CssDesignGeneratorsTool").then(
      (m) => m.CssDesignGeneratorsTool
    ),
  { loading: LoadingPane }
);
const CanvasImageSuiteTool = dynamic(
  () =>
    import("@/components/tools/batch/CanvasImageSuiteTool").then(
      (m) => m.CanvasImageSuiteTool
    ),
  { loading: LoadingPane }
);
const PdfExtraSuiteTool = dynamic(
  () =>
    import("@/components/tools/batch/PdfExtraSuiteTool").then(
      (m) => m.PdfExtraSuiteTool
    ),
  { loading: LoadingPane }
);
const InteractiveStudySuiteTool = dynamic(
  () =>
    import("@/components/tools/batch/InteractiveStudySuiteTool").then(
      (m) => m.InteractiveStudySuiteTool
    ),
  { loading: LoadingPane }
);

export function ToolRenderer({ slug }: { slug: string }) {
  switch (slug) {
    case "merge-pdf":
      return <MergePdfTool />;
    case "split-pdf":
      return <SplitPdfTool />;
    case "compress-pdf":
      return <CompressPdfTool />;
    case "rotate-pdf":
      return <RotatePdfTool />;
    case "pdf-to-jpg":
      return <PdfToJpgTool />;
    case "jpg-to-pdf":
      return <JpgToPdfTool />;
    case "extract-pdf-pages":
      return <ExtractPdfPagesTool />;
    case "delete-pdf-pages":
      return <DeletePdfPagesTool />;
    case "watermark-pdf":
      return <WatermarkPdfTool />;
    case "organize-pdf":
      return <OrganizePdfTool />;
    case "sign-pdf":
      return <SignPdfTool />;
    case "pdf-to-text":
      return <PdfToTextTool />;

    case "word-counter":
      return <WordCounterTool />;
    case "character-counter":
      return <CharacterCounterTool />;
    case "notes-formatter":
      return <NotesFormatterTool />;
    case "markdown-to-pdf":
      return <MarkdownToPdfTool />;
    case "flashcard-maker":
      return <FlashcardMakerTool />;
    case "quiz-maker":
      return <QuizMakerTool />;
    case "pomodoro-timer":
      return <PomodoroTimerTool />;
    case "text-diff":
      return <TextDiffTool />;

    case "assignment-cover-page":
      return <AssignmentCoverTool />;
    case "project-report-cover":
      return <ProjectCoverTool />;
    case "certificate-generator":
      return <CertificateGeneratorTool />;
    case "acknowledgement-generator":
      return <AcknowledgementGeneratorTool />;

    case "cgpa-calculator":
      return <CgpaCalculatorTool />;
    case "sgpa-calculator":
      return <SgpaCalculatorTool />;
    case "percentage-calculator":
      return <PercentageCalculatorTool />;
    case "attendance-calculator":
      return <AttendanceCalculatorTool />;
    case "required-attendance-calculator":
      return <RequiredAttendanceCalculatorTool />;
    case "gpa-to-percentage":
      return <GpaToPercentageTool />;

    case "timetable-maker":
      return <TimetableMakerTool />;
    case "exam-countdown":
      return <ExamCountdownTool />;
    case "daily-study-planner":
      return <DailyStudyPlannerTool />;

    case "apa-citation-generator":
      return <CitationGeneratorTool defaultStyle="apa" />;
    case "mla-citation-generator":
      return <CitationGeneratorTool defaultStyle="mla" />;

    case "qr-code-generator":
      return <QrCodeGeneratorTool />;
    case "unit-converter":
      return <UnitConverterTool />;
    case "image-compressor":
      return <ImageCompressorTool />;
    case "resume-builder":
      return <ResumeBuilderTool />;
    case "color-palette-contrast":
      return <ColorPaletteContrastTool />;
    case "regex-tester":
      return <RegexTesterTool />;
    case "base64-url-jwt-decoder":
      return <Base64UrlJwtTool />;
    case "json-csv-formatter":
      return <JsonCsvFormatterTool />;
    case "password-generator":
      return <PasswordGeneratorTool />;
    case "hash-uuid-generator":
      return <HashUuidGeneratorTool />;
    case "cron-timestamp-converter":
      return <CronTimestampTool />;
    case "number-base-converter":
      return <NumberBaseConverterTool />;
    case "image-cropper-passport":
      return <ImageCropperPassportTool />;
    case "statistics-calculator":
      return <StatisticsCalculatorTool />;
    case "equation-matrix-solver":
      return <EquationMatrixSolverTool />;
    case "loan-compound-calculator":
      return <LoanCompoundCalculatorTool />;
    case "timezone-meeting-planner":
      return <TimezonePlannerTool />;

    case "length-distance-converter":
    case "weight-mass-converter":
    case "temperature-converter":
    case "speed-velocity-converter":
    case "area-land-converter":
    case "volume-capacity-converter":
    case "data-storage-converter":
    case "time-duration-converter":
    case "pressure-converter":
    case "energy-power-converter":
    case "angle-radian-converter":
    case "frequency-wavelength-converter":
    case "fuel-economy-converter":
    case "roman-numeral-converter":
      return <UnitStemConverterTool slug={slug} />;

    case "scientific-notation-converter":
    case "fraction-calculator":
    case "ratio-proportion-calculator":
    case "prime-factorization-lcm-gcd":
    case "circle-sphere-calculator":
    case "triangle-pythagoras-calculator":
    case "cylinder-cone-volume-calculator":
    case "slope-distance-midpoint-calculator":
    case "ohms-law-circuit-calculator":
    case "kinematics-motion-calculator":
    case "molarity-dilution-calculator":
    case "permutation-combination-calculator":
    case "probability-odds-calculator":
    case "bmi-bmr-health-calculator":
    case "discount-sale-price-calculator":
    case "gst-vat-tax-calculator":
    case "tip-bill-splitter":
    case "profit-margin-markup-calculator":
    case "simple-interest-calculator":
    case "age-birthday-calculator":
    case "date-difference-calculator":
    case "reading-time-wpm-calculator":
    case "grade-needed-final-exam":
    case "weighted-average-calculator":
      return <MathPhysicsCalculatorTool slug={slug} />;

    case "case-converter":
    case "slug-url-generator":
    case "remove-duplicate-lines":
    case "find-and-replace-text":
    case "line-numbering-prefix-suffix":
    case "text-reverser-upside-down":
    case "whitespace-line-break-cleaner":
    case "morse-code-translator":
    case "binary-hex-ascii-text":
    case "caesar-rot13-cipher":
    case "lorem-ipsum-generator":
    case "word-frequency-analyzer":
    case "fancy-unicode-text-generator":
    case "markdown-table-generator":
    case "list-to-json-sql-csv":
    case "email-url-extractor":
    case "html-entity-encoder":
    case "html-markdown-converter":
    case "yaml-json-converter":
    case "xml-json-formatter":
    case "sql-formatter-beautifier":
    case "css-minifier-beautifier":
    case "js-object-json-converter":
      return <TextDevTransformerTool slug={slug} />;

    case "css-box-shadow-generator":
    case "css-gradient-generator":
    case "css-border-radius-glassmorphism":
    case "css-flexbox-grid-playground":
    case "px-rem-em-vw-converter":
    case "svg-to-data-uri-optimizer":
    case "meta-tag-og-generator":
      return <CssDesignGeneratorsTool slug={slug} />;

    case "image-format-converter":
    case "image-filters-grayscale":
    case "image-rotate-flip":
    case "image-watermark-tool":
    case "image-color-picker-eyedropper":
    case "favicon-app-icon-generator":
    case "meme-caption-maker":
    case "aspect-ratio-padding-maker":
      return <CanvasImageSuiteTool slug={slug} />;

    case "dice-coin-wheel-randomizer":
    case "random-number-range-generator":
    case "countdown-stopwatch-timer":
    case "habit-streak-tracker":
    case "reading-log-book-tracker":
    case "cornell-notes-generator":
    case "lab-report-cover-generator":
    case "resume-action-verb-finder":
    case "chicago-harvard-citation-generator":
    case "bibtex-ieee-citation-generator":
    case "gpa-weighted-target-planner":
    case "gpa-4-vs-10-scale-guide":
    case "typing-speed-test":
    case "brain-dump-scratchpad":
      return <InteractiveStudySuiteTool slug={slug} />;

    case "pdf-metadata-editor":
    case "pdf-reverse-pages":
    case "pdf-rotate-odd-even":
    case "pdf-blank-page-inserter":
    case "pdf-grayscale-converter":
    case "pdf-2-up-handout-maker":
    case "pdf-page-size-inspector":
    case "images-to-a4-grid-pdf":
    case "text-to-pdf-converter":
    case "study-timetable-pdf-exporter":
      return <PdfExtraSuiteTool slug={slug} />;

    default:
      return null;
  }
}
