import React, { useState, useEffect, useCallback } from 'react';
import { Activity, Settings as SettingsIcon, PhoneCall, ShieldCheck, AlertTriangle, MapPin } from 'lucide-react';
import { useFallDetection } from './hooks/useFallDetection';
import { EmergencyModal } from './components/EmergencyModal';
import { DataChart } from './components/DataChart';
import { Settings } from './components/Settings';
import { AppStatus, AppConfig, LocationData, SensorData } from './types';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [config, setConfig] = useState<AppConfig>({ emergencyPhone: '', sensitivity: 'medium' });
  const [showSettings, setShowSettings] = useState(false);
  const [location, setLocation] = useState<LocationData>({ latitude: null, longitude: null, error: null });
  const [chartData, setChartData] = useState<SensorData[]>([]);

  // Get Location
  const updateLocation = useCallback(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            error: null
          });
        },
        (err) => {
          setLocation({ latitude: null, longitude: null, error: err.message });
        },
        { enableHighAccuracy: true }
      );
    } else {
      setLocation({ latitude: null, longitude: null, error: "不支持地理定位" });
    }
  }, []);

  // Fall Detection Hook
  const handleFallDetected = useCallback(() => {
    setStatus(AppStatus.WARNING);
  }, []);

  const { sensorData, requestPermission, stopListening, isSupported } = useFallDetection({
    onFallDetected: handleFallDetected,
    status
  });

  // Chart Data Buffer
  useEffect(() => {
    if (status === AppStatus.MONITORING) {
      setChartData(prev => {
        const newData = [...prev, sensorData];
        if (newData.length > 50) newData.shift(); // Keep last 50 points
        return newData;
      });
    }
  }, [sensorData, status]);

  // Main Actions
  const toggleMonitoring = async () => {
    if (status === AppStatus.IDLE) {
      await requestPermission();
      updateLocation();
      setStatus(AppStatus.MONITORING);
      setChartData([]);
    } else {
      stopListening();
      setStatus(AppStatus.IDLE);
    }
  };

  const handleEmergencyConfirm = () => {
    setStatus(AppStatus.SOS_SENT);
    
    // Construct SOS Message
    const mapLink = location.latitude 
      ? `http://maps.google.com/?q=${location.latitude},${location.longitude}` 
      : '未知位置';
    
    const message = `紧急求救！检测到跌倒。位置: ${mapLink}`;
    const smsLink = `sms:${config.emergencyPhone}?body=${encodeURIComponent(message)}`; // For mobile
    
    // Fallback / Simulation
    window.location.href = smsLink;
    
    alert(`正在模拟发送短信至 ${config.emergencyPhone || '未知号码'}:\n${message}`);
    
    // Reset after sending
    setTimeout(() => setStatus(AppStatus.IDLE), 2000);
  };

  const handleEmergencyCancel = () => {
    setStatus(AppStatus.MONITORING); // Go back to monitoring
  };

  const manualSOS = () => {
    updateLocation();
    setStatus(AppStatus.WARNING); // Trigger warning flow manually
  };

  // If device not supported
  if (!isSupported) {
    return (
      <div className="h-screen flex items-center justify-center p-4 text-center">
        <p className="text-alert-red text-xl">当前设备不支持跌倒检测所需的运动传感器。</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col max-w-lg mx-auto bg-slate-900 relative overflow-y-auto">
      
      {/* Header */}
      <header className="p-6 flex justify-between items-center bg-slate-800 shadow-lg z-10">
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full animate-pulse ${status === AppStatus.MONITORING ? 'bg-safe-green' : 'bg-slate-500'}`} />
          <h1 className="text-xl font-bold text-white tracking-wide">守护卫士</h1>
        </div>
        <button onClick={() => setShowSettings(true)} className="p-2 rounded-full hover:bg-slate-700 transition-colors">
          <SettingsIcon className="text-slate-300" />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 flex flex-col gap-6">
        
        {/* Status Card */}
        <div className={`p-6 rounded-2xl border-2 flex items-center gap-4 shadow-xl transition-colors duration-300
          ${status === AppStatus.MONITORING 
            ? 'border-safe-green/50 bg-safe-green/10' 
            : 'border-slate-700 bg-slate-800'}`}
        >
          <div className={`p-4 rounded-full ${status === AppStatus.MONITORING ? 'bg-safe-green text-slate-900' : 'bg-slate-700 text-slate-400'}`}>
            <ShieldCheck size={32} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">
              {status === AppStatus.MONITORING ? '系统已启动' : '防护已关闭'}
            </h2>
            <p className="text-sm text-slate-400">
              {status === AppStatus.MONITORING ? '正在监测运动状态...' : '点击下方按钮开启监测'}
            </p>
          </div>
        </div>

        {/* Location Status */}
        <div className="flex items-center gap-2 text-slate-400 text-sm px-2">
          <MapPin size={16} />
          <span>
             {location.latitude 
               ? `纬度: ${location.latitude.toFixed(4)}, 经度: ${location.longitude.toFixed(4)}`
               : '等待GPS信号...'}
          </span>
        </div>

        {/* Live Sensor Chart */}
        {status === AppStatus.MONITORING && (
           <DataChart data={chartData} />
        )}

        {/* Toggle Button */}
        <button 
          onClick={toggleMonitoring}
          className={`w-full py-4 rounded-xl text-xl font-bold uppercase tracking-widest shadow-lg transition-all
            ${status === AppStatus.MONITORING 
              ? 'bg-slate-700 text-slate-300 border border-slate-600 hover:bg-slate-600' 
              : 'bg-safe-green text-slate-900 hover:bg-green-400'}`}
        >
          {status === AppStatus.MONITORING ? '停止监测' : '开启防护'}
        </button>

        {/* SOS Button */}
        <button 
          onClick={manualSOS}
          className="mt-auto w-full aspect-square max-h-64 bg-alert-red rounded-full shadow-2xl flex flex-col items-center justify-center gap-2 active:scale-95 transition-transform border-8 border-red-500/30 animate-pulse-slow"
        >
          <PhoneCall size={64} className="text-white" />
          <span className="text-4xl font-black text-white">紧急求助</span>
          <span className="text-red-100 text-sm font-medium">点击立即呼救</span>
        </button>

      </main>

      {/* Warning Modal */}
      {status === AppStatus.WARNING && (
        <EmergencyModal 
          onCancel={handleEmergencyCancel} 
          onConfirm={handleEmergencyConfirm} 
        />
      )}

      {/* Settings Modal */}
      {showSettings && (
        <Settings 
          config={config} 
          onSave={(newConfig) => setConfig(newConfig)} 
          onClose={() => setShowSettings(false)} 
        />
      )}
    </div>
  );
};

export default App;