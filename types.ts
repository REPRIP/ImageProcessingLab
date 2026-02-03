export enum TransformationType {
  None = 'None',
  Negative = 'Negative',
  Log = 'Log Transformation',
  Gamma = 'Power Law (Gamma)',
  ContrastStretching = 'Contrast Stretching',
  IntensitySlicing = 'Intensity Level Slicing',
  BitPlane = 'Bit-Plane Slicing',
  HistogramEqualization = 'Histogram Equalization',
}

export interface ProcessingParams {
  c: number;        // Constant for Log/Gamma
  gamma: number;    // Gamma value
  r1: number;       // Contrast Stretching input low
  s1: number;       // Contrast Stretching output low
  r2: number;       // Contrast Stretching input high
  s2: number;       // Contrast Stretching output high
  sliceMin: number; // Intensity Slicing range min
  sliceMax: number; // Intensity Slicing range max
  sliceValue: number; // Value to set within slice
  preserveBackground: boolean; // For Intensity Slicing
  bitPlane: number; // 0-7
}

export interface HistogramData {
  intensity: number;
  count: number;
}
