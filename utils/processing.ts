import { ProcessingParams, TransformationType } from '../types';

// Helper to ensure value is byte
const clamp = (v: number) => Math.max(0, Math.min(255, Math.floor(v)));

export const calculateHistogram = (data: Uint8ClampedArray): number[] => {
  const hist = new Array(256).fill(0);
  for (let i = 0; i < data.length; i += 4) {
    // Assuming grayscale or using Red channel for histogram if grayscale
    hist[data[i]]++;
  }
  return hist;
};

export const applyGrayscale = (data: Uint8ClampedArray) => {
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    // Luminance formula
    const gray = 0.299 * r + 0.587 * g + 0.114 * b;
    data[i] = gray;
    data[i + 1] = gray;
    data[i + 2] = gray;
  }
};

export const processImage = (
  imageData: ImageData,
  type: TransformationType,
  params: ProcessingParams
): ImageData => {
  const newImageData = new ImageData(
    new Uint8ClampedArray(imageData.data),
    imageData.width,
    imageData.height
  );
  const data = newImageData.data;
  const len = data.length;

  // Most algorithms work on intensity (grayscale). 
  // We will apply the transform to RGB channels equally if not converted, 
  // but for accurate "textbook" visualization, operating on grayscale is best.
  // We assume the input is already converted to grayscale for simplicity in this visualizer context,
  // or we treat R=G=B.
  
  // Lookup Table (LUT) approach for performance
  const lut = new Uint8Array(256);

  switch (type) {
    case TransformationType.Negative:
      for (let i = 0; i < 256; i++) {
        lut[i] = 255 - i;
      }
      break;

    case TransformationType.Log:
      // s = c * log(1 + r)
      // Usually normalized so max r=255 maps to 255 if c is dynamic, or user controlled c.
      // Standard dynamic range compression: c = 255 / log(1 + max_input)
      // We rely on user provided c. Default c usually ~ 105 for 255 scale if using log10, 
      // or c ~ 46 for ln. Let's use ln. c * ln(1 + 255) = 255 => c = 255 / 5.54 = 46.
      for (let i = 0; i < 256; i++) {
        lut[i] = clamp(params.c * Math.log(1 + i));
      }
      break;

    case TransformationType.Gamma:
      // s = c * r ^ gamma
      // Inputs are 0-255. Normalize to 0-1 for power calc then scale back?
      // Or raw: s = c * (r ^ gamma).
      // Textbook often normalizes r to [0,1]. s = c * r_norm ^ gamma.
      for (let i = 0; i < 256; i++) {
        const rNorm = i / 255;
        const val = params.c * Math.pow(rNorm, params.gamma); // c is usually 1 if normalized output desired
        // If c is multiplier for 0-255 range:
        lut[i] = clamp(val * 255);
      }
      break;

    case TransformationType.ContrastStretching:
      // Piecewise linear
      // (0,0) -> (r1, s1) -> (r2, s2) -> (255, 255)
      for (let i = 0; i < 256; i++) {
        let val = 0;
        if (i < params.r1) {
          val = (params.s1 / Math.max(1, params.r1)) * i;
        } else if (i <= params.r2) {
          val = ((params.s2 - params.s1) / Math.max(1, params.r2 - params.r1)) * (i - params.r1) + params.s1;
        } else {
          val = ((255 - params.s2) / Math.max(1, 255 - params.r2)) * (i - params.r2) + params.s2;
        }
        lut[i] = clamp(val);
      }
      break;

    case TransformationType.IntensitySlicing:
      for (let i = 0; i < 256; i++) {
        if (i >= params.sliceMin && i <= params.sliceMax) {
          lut[i] = clamp(params.sliceValue);
        } else {
          lut[i] = params.preserveBackground ? i : 0;
        }
      }
      break;

    case TransformationType.BitPlane:
      for (let i = 0; i < 256; i++) {
        // Check if bit n is set
        const bit = (i >> params.bitPlane) & 1;
        // Typically bit plane slicing visualizes the contribution of that bit.
        // So we multiply by 255 to make it visible (binary image).
        lut[i] = bit * 255; 
      }
      break;

    case TransformationType.HistogramEqualization:
      // Requires calculation based on entire image stats
      // 1. Get histogram
      const hist = calculateHistogram(new Uint8ClampedArray(imageData.data));
      // 2. CDF
      const cdf = new Array(256).fill(0);
      let sum = 0;
      for (let i = 0; i < 256; i++) {
        sum += hist[i];
        cdf[i] = sum;
      }
      // 3. Normalize
      const totalPixels = imageData.width * imageData.height;
      const cdfMin = cdf.find(x => x > 0) || 0; // First non-zero
      
      for (let i = 0; i < 256; i++) {
        // Formula: h(v) = round( (cdf(v) - cdfMin) / (Total - cdfMin) * (L - 1) )
        // Simplified: h(v) = round ( cdf(v) / Total * 255 )
        const val = Math.round((cdf[i] / totalPixels) * 255);
        lut[i] = clamp(val);
      }
      break;
      
    case TransformationType.None:
    default:
      for(let i=0; i<256; i++) lut[i] = i;
      break;
  }

  // Apply LUT
  for (let i = 0; i < len; i += 4) {
    data[i] = lut[data[i]];         // R
    data[i + 1] = lut[data[i + 1]]; // G
    data[i + 2] = lut[data[i + 2]]; // B
    // Alpha remains unchanged
  }

  return newImageData;
};
