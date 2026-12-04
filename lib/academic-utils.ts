export interface GradeMapping {
  label: string;
  points: number;
}

export interface GradingScalePreset {
  id: string;
  name: string;
  maxPoints: number;
  grades: GradeMapping[];
}

export const GRADING_SCALES: GradingScalePreset[] = [
  {
    id: "ten-point",
    name: "10-Point Scale (India / UGC / Engineering)",
    maxPoints: 10,
    grades: [
      { label: "O / A+", points: 10 },
      { label: "A", points: 9 },
      { label: "B+", points: 8 },
      { label: "B", points: 7 },
      { label: "C", points: 6 },
      { label: "P / D", points: 5 },
      { label: "F", points: 0 },
    ],
  },
  {
    id: "us-four",
    name: "US 4.0 Scale (Plus/Minus)",
    maxPoints: 4,
    grades: [
      { label: "A / A+", points: 4.0 },
      { label: "A-", points: 3.7 },
      { label: "B+", points: 3.3 },
      { label: "B", points: 3.0 },
      { label: "B-", points: 2.7 },
      { label: "C+", points: 2.3 },
      { label: "C", points: 2.0 },
      { label: "C-", points: 1.7 },
      { label: "D", points: 1.0 },
      { label: "F", points: 0.0 },
    ],
  },
  {
    id: "five-point",
    name: "5.0 Scale (Nigeria / Europe / Select Institutions)",
    maxPoints: 5,
    grades: [
      { label: "A", points: 5.0 },
      { label: "B", points: 4.0 },
      { label: "C", points: 3.0 },
      { label: "D", points: 2.0 },
      { label: "E", points: 1.0 },
      { label: "F", points: 0.0 },
    ],
  },
];

export interface GpaFormulaPreset {
  id: string;
  name: string;
  scaleMax: number;
  description: string;
  toPercentage: (gpa: number) => number;
  fromPercentage: (pct: number) => number;
}

export const GPA_FORMULAS: GpaFormulaPreset[] = [
  {
    id: "cbse-95",
    name: "10-Point CGPA × 9.5 (CBSE / Standard Indian Formula)",
    scaleMax: 10,
    description: "Percentage = CGPA × 9.5",
    toPercentage: (g) => g * 9.5,
    fromPercentage: (p) => p / 9.5,
  },
  {
    id: "vtu-075",
    name: "10-Point (CGPA − 0.75) × 10 (VTU / Select Universities)",
    scaleMax: 10,
    description: "Percentage = (CGPA − 0.75) × 10",
    toPercentage: (g) => Math.max(0, (g - 0.75) * 10),
    fromPercentage: (p) => p / 10 + 0.75,
  },
  {
    id: "direct-10",
    name: "10-Point Direct (CGPA × 10)",
    scaleMax: 10,
    description: "Percentage = CGPA × 10",
    toPercentage: (g) => g * 10,
    fromPercentage: (p) => p / 10,
  },
  {
    id: "us-4-linear",
    name: "US 4.0 Scale Linear ((GPA / 4.0) × 100)",
    scaleMax: 4,
    description: "Percentage = (GPA / 4.0) × 100",
    toPercentage: (g) => (g / 4) * 100,
    fromPercentage: (p) => (p / 100) * 4,
  },
  {
    id: "five-linear",
    name: "5.0 Scale Linear ((GPA / 5.0) × 100)",
    scaleMax: 5,
    description: "Percentage = (GPA / 5.0) × 100",
    toPercentage: (g) => (g / 5) * 100,
    fromPercentage: (p) => (p / 100) * 5,
  },
];
