
import React from 'react';
import { LineChart, Line, YAxis, ResponsiveContainer, ReferenceArea } from 'recharts';
import { SensorData } from '../types';
import { THRESHOLDS } from '../constants';

interface DataChartProps {
  data: SensorData[];
}

export const DataChart: React.FC<DataChartProps> = ({ data }) => {
  return (
    <div className="w-full h-40 bg-slate-800 rounded-lg p-2 mb-4 shadow-inner relative">
      <div className="flex justify-between items-center mb-1">
         <h3 className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
           实时重力变化 (SVM)
         </h3>
         <div className="flex gap-2 text-[10px]">
            <span className="text-blue-400">● 失重 &lt; {THRESHOLDS.FREE_FALL}</span>
            <span className="text-red-400">● 撞击 &gt; {THRESHOLDS.IMPACT}</span>
         </div>
      </div>
      
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <YAxis domain={[0, 35]} hide />
          
          {/* 静止安全区 (大致在 9.8 附近) */}
          <ReferenceArea y1={THRESHOLDS.STATIONARY_MIN} y2={THRESHOLDS.STATIONARY_MAX} fill="#22c55e" fillOpacity={0.1} />

          <Line 
            type="monotone" 
            dataKey="svm" 
            stroke="#22c55e" 
            strokeWidth={2} 
            dot={false} 
            isAnimationActive={false} 
          />
          
          {/* 失重线 */}
          <Line 
            type="monotone" 
            dataKey={() => THRESHOLDS.FREE_FALL} 
            stroke="#60a5fa" 
            strokeDasharray="3 3" 
            strokeWidth={1} 
            dot={false} 
          />
          
           {/* 撞击线 */}
           <Line 
            type="monotone" 
            dataKey={() => THRESHOLDS.IMPACT} 
            stroke="#f87171" 
            strokeDasharray="3 3" 
            strokeWidth={1} 
            dot={false} 
          />
        </LineChart>
      </ResponsiveContainer>
      
      {/* 调试/说明浮层 */}
      <div className="absolute bottom-2 right-2 text-[10px] text-slate-500">
        静止判定区间: {THRESHOLDS.STATIONARY_MIN}-{THRESHOLDS.STATIONARY_MAX}
      </div>
    </div>
  );
};
