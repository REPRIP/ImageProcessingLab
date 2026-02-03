import React from 'react';
import { ProcessingParams, TransformationType } from '../types';
import { Info } from 'lucide-react';

interface ControlPanelProps {
  type: TransformationType;
  params: ProcessingParams;
  setParams: React.Dispatch<React.SetStateAction<ProcessingParams>>;
  idPrefix?: string;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ type, params, setParams, idPrefix = '' }) => {
  
  const updateParam = (key: keyof ProcessingParams, value: number | boolean) => {
    setParams(prev => ({ ...prev, [key]: value }));
  };

  const renderDescription = () => {
    switch (type) {
      case TransformationType.Negative:
        return <p>Inverts pixel values. Formula: s = (L - 1) - r</p>;
      case TransformationType.Log:
        return <p>Expands dark pixels. Formula: s = c * log(1 + r)</p>;
      case TransformationType.Gamma:
        return <p>Power law transformation. Darkens or lightens image based on Gamma. Formula: s = c * r^&gamma;</p>;
      case TransformationType.ContrastStretching:
        return <p>Expands a narrow range of intensity levels.</p>;
      case TransformationType.IntensitySlicing:
        return <p>Highlights a specific range of intensities.</p>;
      case TransformationType.BitPlane:
        return <p>Analyzes the contribution of each bit (0-7) to the total image.</p>;
      case TransformationType.HistogramEqualization:
        return <p>Redistributes intensity to flatten the histogram, enhancing contrast.</p>;
      default:
        return <p>Select a transformation to begin.</p>;
    }
  };

  return (
    <div className="bg-slate-800 p-6 rounded-lg border border-slate-700 shadow-xl space-y-6">
      <div className="flex items-start gap-3 text-slate-400 text-sm bg-slate-900/50 p-4 rounded border border-slate-700/50">
        <Info className="w-5 h-5 flex-shrink-0 mt-0.5 text-blue-400" />
        <div className="space-y-1">
          <span className="font-semibold text-blue-400 block mb-1">{type}</span>
          {renderDescription()}
        </div>
      </div>

      <div className="space-y-6">
        {type === TransformationType.Log && (
          <div className="space-y-2">
            <label className="flex justify-between text-sm font-medium">
              Constant (c)
              <span className="text-slate-400 font-mono">{params.c.toFixed(1)}</span>
            </label>
            <input
              type="range"
              min="10"
              max="100"
              step="1"
              value={params.c}
              onChange={(e) => updateParam('c', Number(e.target.value))}
              className="w-full accent-blue-500 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
            />
            <p className="text-xs text-slate-500">Controls the dynamic range scaling.</p>
          </div>
        )}

        {type === TransformationType.Gamma && (
          <>
            <div className="space-y-2">
              <label className="flex justify-between text-sm font-medium">
                Gamma (&gamma;)
                <span className="text-slate-400 font-mono">{params.gamma.toFixed(2)}</span>
              </label>
              <input
                type="range"
                min="0.1"
                max="5.0"
                step="0.1"
                value={params.gamma}
                onChange={(e) => updateParam('gamma', Number(e.target.value))}
                className="w-full accent-blue-500 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-slate-500">
                <span>&gamma; &lt; 1 (Brighten)</span>
                <span>&gamma; &gt; 1 (Darken)</span>
              </div>
            </div>
            <div className="space-y-2">
              <label className="flex justify-between text-sm font-medium">
                Constant (c)
                <span className="text-slate-400 font-mono">{params.c.toFixed(1)}</span>
              </label>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={params.c}
                onChange={(e) => updateParam('c', Number(e.target.value))}
                className="w-full accent-blue-500 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </>
        )}

        {type === TransformationType.ContrastStretching && (
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-400">Input Low (r1)</label>
              <input
                type="number"
                min="0"
                max="255"
                value={params.r1}
                onChange={(e) => updateParam('r1', Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-400">Output Low (s1)</label>
              <input
                type="number"
                min="0"
                max="255"
                value={params.s1}
                onChange={(e) => updateParam('s1', Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-400">Input High (r2)</label>
              <input
                type="number"
                min="0"
                max="255"
                value={params.r2}
                onChange={(e) => updateParam('r2', Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-400">Output High (s2)</label>
              <input
                type="number"
                min="0"
                max="255"
                value={params.s2}
                onChange={(e) => updateParam('s2', Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>
        )}

        {type === TransformationType.IntensitySlicing && (
          <>
            <div className="space-y-4">
              <div className="flex gap-4">
                 <div className="space-y-1 w-1/2">
                  <label className="text-xs text-slate-400">Min Threshold</label>
                  <input
                    type="number"
                    value={params.sliceMin}
                    onChange={(e) => updateParam('sliceMin', Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm"
                  />
                </div>
                <div className="space-y-1 w-1/2">
                  <label className="text-xs text-slate-400">Max Threshold</label>
                  <input
                    type="number"
                    value={params.sliceMax}
                    onChange={(e) => updateParam('sliceMax', Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="flex justify-between text-sm font-medium">
                  Highlight Value
                  <span className="text-slate-400 font-mono">{params.sliceValue}</span>
                </label>
                 <input
                  type="range"
                  min="0"
                  max="255"
                  value={params.sliceValue}
                  onChange={(e) => updateParam('sliceValue', Number(e.target.value))}
                  className="w-full accent-blue-500 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-3 bg-slate-900/50 p-3 rounded-lg">
                <input
                  type="checkbox"
                  id={`${idPrefix}preserve`}
                  checked={params.preserveBackground}
                  onChange={(e) => updateParam('preserveBackground', e.target.checked)}
                  className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-blue-500 focus:ring-blue-500 focus:ring-offset-slate-900"
                />
                <label htmlFor={`${idPrefix}preserve`} className="text-sm font-medium cursor-pointer select-none">Preserve Background</label>
              </div>
            </div>
          </>
        )}

        {type === TransformationType.BitPlane && (
          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-2">
              {[7, 6, 5, 4, 3, 2, 1, 0].map((bit) => (
                <button
                  key={bit}
                  onClick={() => updateParam('bitPlane', bit)}
                  className={`p-2 rounded text-sm font-mono transition-colors ${
                    params.bitPlane === bit
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20'
                      : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                  }`}
                >
                  Bit {bit}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500">
              Bit 7 contains the most significant visual information (structure), while Bit 0 contains mostly noise.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ControlPanel;