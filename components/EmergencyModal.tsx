import React, { useEffect, useState } from 'react';
import { COUNTDOWN_SECONDS } from '../constants';
import { audioService } from '../services/audioService';

interface EmergencyModalProps {
  onCancel: () => void;
  onConfirm: () => void;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({ onCancel, onConfirm }) => {
  const [secondsLeft, setSecondsLeft] = useState(COUNTDOWN_SECONDS);

  useEffect(() => {
    audioService.startAlarm();

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          audioService.stopAlarm();
          onConfirm();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(timer);
      audioService.stopAlarm();
    };
  }, [onConfirm]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-alert-red animate-pulse p-4">
      <div className="text-white text-center">
        <h1 className="text-5xl font-bold mb-4">检测到跌倒！</h1>
        <p className="text-2xl mb-8">即将发送求助信息...</p>
        
        <div className="w-40 h-40 rounded-full border-8 border-white flex items-center justify-center mx-auto mb-12 bg-white/20">
          <span className="text-7xl font-mono font-bold">{secondsLeft}</span>
        </div>

        <div className="space-y-4 w-full max-w-sm mx-auto">
          <button 
            onClick={onCancel}
            className="w-full bg-white text-alert-red text-3xl font-bold py-6 rounded-xl shadow-lg active:scale-95 transition-transform"
          >
            我没事
          </button>
          
          <p className="text-white/80 text-sm mt-4">
            点击“我没事”取消报警
          </p>
        </div>
      </div>
    </div>
  );
};