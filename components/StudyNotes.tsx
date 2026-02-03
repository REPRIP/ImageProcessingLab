import React from 'react';
import { TransformationType } from '../types';
import { BookOpen, Calculator, Lightbulb } from 'lucide-react';

interface StudyNotesProps {
  type: TransformationType;
}

const StudyNotes: React.FC<StudyNotesProps> = ({ type }) => {
  const getContent = () => {
    switch (type) {
      case TransformationType.Negative:
        return {
          formula: "s = (L - 1) - r",
          concept: "Reverses the pixel intensity levels. White becomes black, and black becomes white.",
          applications: [
            "Enhancing white or gray details embedded in dark regions of an image.",
            "Analyzing medical images like mammograms.",
            "Producing digital negatives."
          ]
        };
      case TransformationType.Log:
        return {
          formula: "s = c * log(1 + r)",
          concept: "Maps a narrow range of low input intensity levels to a wider range of output levels. It expands the values of dark pixels while compressing the higher-level values.",
          applications: [
            "Compressing the dynamic range of images with large intensity variations.",
            "Visualizing Fourier spectrums.",
            "Enhancing details in shadowed areas."
          ]
        };
      case TransformationType.Gamma:
        return {
          formula: "s = c * r^γ",
          concept: "Also known as Power-Law transformation. It is more versatile than log transformation. Gamma < 1 broadens dark values (brightens). Gamma > 1 broadens bright values (darkens).",
          applications: [
            "Gamma correction for display monitors (CRT, LCD).",
            "General purpose contrast manipulation.",
            "Correcting 'washed out' images (using γ > 1)."
          ]
        };
      case TransformationType.ContrastStretching:
        return {
          formula: "Piecewise Linear Function",
          concept: "Expands the range of intensity levels in an image so that it spans the full intensity range of the recording medium or display device.",
          applications: [
            "Improving images with poor contrast due to poor illumination.",
            "Enhancing features in satellite imagery.",
            "Normalizing images before automated processing."
          ]
        };
      case TransformationType.IntensitySlicing:
        return {
          formula: "if (A <= r <= B) s = max; else s = 0 (or r)",
          concept: "Highlights a specific range of intensities. Can either set everything else to black (zero) or preserve background intensities.",
          applications: [
            "Enhancing specific features like flaws in materials.",
            "Isolating water bodies in satellite images.",
            "Highlighting masses in X-ray imagery."
          ]
        };
      case TransformationType.BitPlane:
        return {
          formula: "Decomposition into binary planes",
          concept: "An 8-bit image is composed of 8 1-bit planes. Plane 7 contains the most significant bits (structural data), while Plane 0 contains the least significant bits (noise).",
          applications: [
            "Image compression (discarding lower planes).",
            "Steganography (hiding data in lower planes).",
            "Analyzing the importance of each bit to visual quality."
          ]
        };
      case TransformationType.HistogramEqualization:
        return {
          formula: "s_k = T(r_k) = (L-1) * Σ p_r(r_j)",
          concept: "A method to improve contrast by spreading out the most frequent intensity values. It flattens the histogram to be as uniform as possible.",
          applications: [
            "Automatic contrast enhancement.",
            "Preprocessing for speech recognition or texture synthesis.",
            "Enhancing details in photos that are over or under-exposed."
          ]
        };
      default:
        return {
          formula: "s = r",
          concept: "The Identity transformation maps each input pixel value to the same output value. No change is applied.",
          applications: ["Baseline comparison.", "Resetting the image state."]
        };
    }
  };

  const content = getContent();

  return (
    <div className="bg-slate-900/50 border border-slate-700/50 rounded-lg overflow-hidden">
      <div className="bg-slate-800/80 px-4 py-3 border-b border-slate-700/50 flex items-center gap-2">
        <BookOpen className="w-4 h-4 text-blue-400" />
        <h3 className="text-sm font-semibold text-slate-200">Study Notes</h3>
      </div>
      
      <div className="p-4 space-y-4">
        {/* Formula */}
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400 uppercase tracking-wider">
            <Calculator className="w-3 h-3" />
            Formula
          </div>
          <div className="bg-slate-950 p-2 rounded border border-slate-800 font-mono text-sm text-green-400">
            {content.formula}
          </div>
        </div>

        {/* Concept */}
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400 uppercase tracking-wider">
            <Lightbulb className="w-3 h-3" />
            Core Concept
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            {content.concept}
          </p>
        </div>

        {/* Applications */}
        <div className="space-y-2">
          <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            Common Applications
          </div>
          <ul className="space-y-1.5">
            {content.applications.map((app, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm text-slate-300">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                {app}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default StudyNotes;