import { EXTRA_100_TOOLS } from "@/lib/tools-extra-definitions";
import type { ToolSeoContent } from "@/lib/tools-seo-data";

const CUSTOM_TITLES: Record<string, string> = {
  "length-distance-converter": "Length Converter Free — mm, cm, m, ft, in, mi",
  "weight-mass-converter": "Weight & Mass Converter Free — kg, lb, g, oz",
  "temperature-converter": "Temperature Converter Free — °C, °F, K, °R",
  "speed-velocity-converter": "Speed Converter Free — m/s, km/h, mph, Knots",
  "area-land-converter": "Area & Land Converter Free — Acre, Ha, Sq Ft",
  "volume-capacity-converter": "Volume Converter Free — Liter, mL, Cup, Gallon",
  "data-storage-converter": "Data Storage Converter Free — MB, GB, GiB, Bits",
  "time-duration-converter": "Time Duration Converter Free — ms, sec, hr, day",
  "pressure-converter": "Pressure Converter Free — atm, kPa, bar, PSI",
  "energy-power-converter": "Energy Converter Free — Joules, kcal, kWh, eV",
  "angle-radian-converter": "Angle Converter Free — Degrees, Radians, Grads",
  "frequency-wavelength-converter": "Frequency Converter Free — Hz, MHz, GHz, RPM",
  "fuel-economy-converter": "Fuel Economy Converter Free — km/L, L/100km, MPG",
  "roman-numeral-converter": "Roman Numeral Converter Free — Number to Roman",
  "scientific-notation-converter": "Scientific Notation & Sig-Fig Converter Free",
  "fraction-calculator": "Fraction Calculator Free — Simplify & Mixed Math",
  "ratio-proportion-calculator": "Ratio & Proportion Solver Free — A:B = C:D Math",
  "prime-factorization-lcm-gcd": "Prime Factors, GCD & LCM Calculator Free",
  "circle-sphere-calculator": "Circle & Sphere Geometry Calculator Free Online",
  "triangle-pythagoras-calculator": "Pythagoras & Right Triangle Solver Free Online",
  "cylinder-cone-volume-calculator": "3D Volume Calculator Free — Cylinder, Cone, Cube",
  "slope-distance-midpoint-calculator": "Slope, Distance & Midpoint Calculator Free",
  "ohms-law-circuit-calculator": "Ohm's Law & DC Power Calculator Free Online",
  "kinematics-motion-calculator": "Physics Kinematics & Energy Calculator Free",
  "molarity-dilution-calculator": "Molarity & M1V1 Dilution Calculator Free Online",
  "permutation-combination-calculator": "Permutation nPr & Combination nCr Calculator",
  "probability-odds-calculator": "Probability Calculator Free — Joint & Union P",
  "bmi-bmr-health-calculator": "BMI, BMR & Daily Calorie TDEE Calculator Free",
  "discount-sale-price-calculator": "Discount & Stacked Coupon Calculator Free",
  "gst-vat-tax-calculator": "GST, VAT & Sales Tax Calculator Free Online",
  "tip-bill-splitter": "Group Bill & Tip Splitter Calculator Free",
  "profit-margin-markup-calculator": "Profit Margin & Markup Calculator Free Online",
  "simple-interest-calculator": "Simple Interest Calculator Free — P×R×T/100",
  "age-birthday-calculator": "Exact Age & Birthday Countdown Calculator Free",
  "date-difference-calculator": "Date Difference & Business Days Calculator Free",
  "reading-time-wpm-calculator": "Reading & Speaking Time WPM Calculator Free",
  "grade-needed-final-exam": "Final Exam Grade Needed Calculator Free Online",
  "weighted-average-calculator": "Weighted Average & Course Grade Calculator Free",
  "case-converter": "Text Case Converter Free — camel, snake, Title",
  "slug-url-generator": "SEO URL Slug Generator Free Online Tool",
  "remove-duplicate-lines": "Remove Duplicate Lines & Sort Text Free Online",
  "find-and-replace-text": "Bulk Find & Replace Text Tool Free Online",
  "line-numbering-prefix-suffix": "Add Line Numbers, Prefix & Suffix Free Online",
  "text-reverser-upside-down": "Text Reverser & Upside-Down Generator Free",
  "whitespace-line-break-cleaner": "Whitespace & PDF Line Break Cleaner Free",
  "morse-code-translator": "Morse Code Translator & Audio Player Free",
  "binary-hex-ascii-text": "Text to Binary, Hex & Octal Converter Free",
  "caesar-rot13-cipher": "Caesar Cipher, ROT13 & ROT47 Tool Free Online",
  "lorem-ipsum-generator": "Dummy & Placeholder Text Generator Free Online",
  "word-frequency-analyzer": "Word Frequency & Keyword Density Checker Free",
  "fancy-unicode-text-generator": "Unicode Font & Bold Text Generator Free Online",
  "markdown-table-generator": "Markdown Table Generator Free — Visual Builder",
  "list-to-json-sql-csv": "List to JSON Array, SQL IN & CSV Tool Free",
  "email-url-extractor": "Email, URL & Hashtag Extractor Free Online",
  "html-entity-encoder": "HTML Entities Encoder & Decoder Free Online",
  "html-markdown-converter": "HTML to Markdown Converter Free Online Tool",
  "yaml-json-converter": "YAML to JSON Converter Free — Local & Instant",
  "xml-json-formatter": "XML Validator & XML to JSON Converter Free",
  "sql-formatter-beautifier": "SQL Query Formatter & Beautifier Free Online",
  "css-minifier-beautifier": "CSS Minifier & Beautifier Free Online Tool",
  "js-object-json-converter": "JS Object Literal to JSON Converter Free",
  "css-box-shadow-generator": "CSS Box Shadow Visual Generator Free Online",
  "css-gradient-generator": "CSS Gradient Generator Free — Linear & Radial",
  "css-border-radius-glassmorphism": "CSS Glassmorphism & Border Radius Maker Free",
  "css-flexbox-grid-playground": "CSS Flexbox & Grid Playground Free Online",
  "px-rem-em-vw-converter": "PX to REM, VW & CSS Clamp() Converter Free",
  "svg-to-data-uri-optimizer": "SVG Minifier & CSS Data URI Converter Free",
  "meta-tag-og-generator": "SEO Meta Tag & Open Graph Generator Free",
  "image-format-converter": "PNG, JPG & WebP Image Converter Free Offline",
  "image-filters-grayscale": "Image Grayscale, Sepia & Filter Editor Free",
  "image-rotate-flip": "Image Rotate & Flip Mirror Tool Free Online",
  "image-watermark-tool": "Add Text Watermark to Image Free Offline Tool",
  "image-color-picker-eyedropper": "Image Pixel Color Picker Eyedropper Free",
  "favicon-app-icon-generator": "Favicon & App Icon Pack ZIP Generator Free",
  "meme-caption-maker": "Image & Meme Caption Maker Free Online Tool",
  "aspect-ratio-padding-maker": "Aspect Ratio Photo Frame Padder Free Online",
  "dice-coin-wheel-randomizer": "Random Name Picker, Dice & Coin Toss Free",
  "random-number-range-generator": "Random Number Generator Free — Unique Sampling",
  "countdown-stopwatch-timer": "Precision Online Stopwatch & Lap Timer Free",
  "habit-streak-tracker": "Weekly Study Habit & Streak Tracker Free",
  "reading-log-book-tracker": "Book Reading Log & Page Progress Tracker Free",
  "cornell-notes-generator": "Cornell Notes Builder & PDF Exporter Free",
  "lab-report-cover-generator": "Lab Report Cover Page PDF Generator Free",
  "resume-action-verb-finder": "Resume Action Verb & Bullet Builder Free Tool",
  "chicago-harvard-citation-generator": "Chicago & Harvard Citation Generator Free",
  "bibtex-ieee-citation-generator": "BibTeX & IEEE Reference Generator Free Online",
  "gpa-weighted-target-planner": "Cumulative GPA Target Planner Free Online",
  "gpa-4-vs-10-scale-guide": "Percentage, 4.0, 10.0 & ECTS GPA Converter",
  "typing-speed-test": "Typing Speed (WPM) & Accuracy Test Free",
  "brain-dump-scratchpad": "Autosaving Markdown Scratchpad Free Online",
  "pdf-metadata-editor": "PDF Metadata Viewer & Editor Free Offline",
  "pdf-reverse-pages": "Reverse PDF Page Order Free Online Tool",
  "pdf-rotate-odd-even": "Rotate Odd or Even PDF Pages Free Offline",
  "pdf-blank-page-inserter": "Insert Blank Pages into PDF Free Offline Tool",
  "pdf-grayscale-converter": "Convert PDF to Black & White Grayscale Free",
  "pdf-2-up-handout-maker": "2-Up Lecture Slide Handout PDF Maker Free",
  "pdf-page-size-inspector": "PDF Page Size & Dimensions Inspector Free",
  "images-to-a4-grid-pdf": "Multi-Image A4 Grid PDF Maker Free Offline",
  "text-to-pdf-converter": "Plain Text (.txt) to PDF Converter Free Offline",
  "study-timetable-pdf-exporter": "Printable Weekly Study Schedule PDF Maker",
};

function fitDescription(raw: string): string {
  let desc = raw.trim();
  if (desc.length < 120) {
    desc = `${desc} 100% free, zero login, zero file uploads, runs locally in your browser.`;
  }
  if (desc.length > 158) {
    desc = desc.slice(0, 155).replace(/\s+\S*$/, "") + ".";
  }
  return desc;
}

export const EXTRA_100_SEO: Record<string, ToolSeoContent> = Object.fromEntries(
  EXTRA_100_TOOLS.map((tool) => {
    const seoTitle = CUSTOM_TITLES[tool.slug] ?? tool.title;
    const metaDescription = fitDescription(tool.description);
    return [
      tool.slug,
      {
        seoTitle,
        metaDescription,
        overview: `${tool.title} runs 100% locally inside your web browser with zero server uploads, zero accounts, and zero paywalls. ${tool.description}`,
        useCases: [
          `Use ${tool.shortTitle} on laptop, tablet, or mobile anytime without installing software.`,
          `Process coursework, engineering checks, and everyday productivity tasks completely offline after page load.`,
          `Copy or export clean results instantly with full device privacy.`,
        ],
        extraFaqs: [
          {
            q: `Does ${tool.shortTitle} work without creating an account or uploading data?`,
            a: "Yes. Every computation, conversion, or file export executes strictly inside your browser without accounts or remote servers.",
          },
        ],
      },
    ];
  })
);
