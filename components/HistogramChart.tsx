import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { HistogramData } from '../types';

interface HistogramChartProps {
  data: number[];
  color: string;
  title: string;
  className?: string;
}

const HistogramChart: React.FC<HistogramChartProps> = ({ data, color, title, className }) => {
  const chartData: HistogramData[] = useMemo(() => {
    return data.map((count, intensity) => ({ intensity, count }));
  }, [data]);

  return (
    <div className={`flex flex-col w-full bg-slate-800 p-2 md:p-4 rounded-lg border border-slate-700 ${className || 'h-64'}`}>
      <h3 className="text-[10px] md:text-sm font-semibold mb-2 text-slate-300 truncate">{title}</h3>
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <XAxis 
              dataKey="intensity" 
              tick={{ fontSize: 9, fill: '#94a3b8' }} 
              interval={63} // Increased interval for better mobile fit (fewer ticks)
              stroke="#475569"
            />
            <YAxis hide />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f1f5f9' }}
              itemStyle={{ color: '#f1f5f9' }}
              labelStyle={{ color: '#94a3b8' }}
            />
            <Bar dataKey="count" fill={color} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default HistogramChart;