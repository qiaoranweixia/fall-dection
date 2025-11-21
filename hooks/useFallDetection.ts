
import { useState, useEffect, useRef, useCallback } from 'react';
import { SensorData, AppStatus } from '../types';
import { THRESHOLDS, TIMINGS } from '../constants';

interface UseFallDetectionProps {
  onFallDetected: () => void;
  status: AppStatus;
}

// 算法内部状态机
type DetectionPhase = 'IDLE' | 'WAIT_FOR_IMPACT' | 'CHECKING_STATIONARITY';

export const useFallDetection = ({ onFallDetected, status }: UseFallDetectionProps) => {
  const [sensorData, setSensorData] = useState<SensorData>({ x: 0, y: 0, z: 0, svm: 0, timestamp: 0 });
  const [isSupported, setIsSupported] = useState<boolean>(true);
  
  // Refs 用于保持算法状态，避免重渲染
  const phaseRef = useRef<DetectionPhase>('IDLE');
  const lastCheckRef = useRef<number>(0);
  const freeFallTimeRef = useRef<number>(0);
  const impactTimeRef = useRef<number>(0);

  const handleMotion = useCallback((event: DeviceMotionEvent) => {
    // 节流：限制处理频率，节省性能 (约 20ms 一次)
    const now = Date.now();
    if (now - lastCheckRef.current < 20) return; 
    lastCheckRef.current = now;

    const { x, y, z } = event.accelerationIncludingGravity || { x: 0, y: 0, z: 0 };
    
    // 能够处理部分设备返回 null 的情况
    const accX = x || 0;
    const accY = y || 0;
    const accZ = z || 0;

    // 1. 计算 SVM (向量模)
    const svm = Math.sqrt(accX * accX + accY * accY + accZ * accZ);

    setSensorData({
      x: accX,
      y: accY,
      z: accZ,
      svm,
      timestamp: now
    });

    // 仅在开启监测状态下运行算法
    if (status !== AppStatus.MONITORING) {
      phaseRef.current = 'IDLE'; // 重置状态
      return;
    }

    // --- 核心算法状态机 ---

    // 阶段 1: 监测失重 (IDLE -> WAIT_FOR_IMPACT)
    if (phaseRef.current === 'IDLE') {
      if (svm < THRESHOLDS.FREE_FALL) {
        phaseRef.current = 'WAIT_FOR_IMPACT';
        freeFallTimeRef.current = now;
        // console.log("阶段1: 检测到失重", svm);
      }
    } 
    
    // 阶段 2: 监测撞击 (WAIT_FOR_IMPACT -> CHECKING_STATIONARITY)
    else if (phaseRef.current === 'WAIT_FOR_IMPACT') {
      const timeSinceFreeFall = now - freeFallTimeRef.current;
      
      // 超时重置：如果失重后 1秒内 没有撞击，说明只是晃动或轻微下落
      if (timeSinceFreeFall > TIMINGS.IMPACT_WINDOW) {
        phaseRef.current = 'IDLE';
      } 
      // 检测撞击
      else if (svm > THRESHOLDS.IMPACT) {
        phaseRef.current = 'CHECKING_STATIONARITY';
        impactTimeRef.current = now;
        // console.log("阶段2: 检测到撞击", svm);
      }
    }

    // 阶段 3: 监测静止 (CHECKING_STATIONARITY -> CONFIRMED)
    else if (phaseRef.current === 'CHECKING_STATIONARITY') {
      const timeSinceImpact = now - impactTimeRef.current;

      // 如果时间未到静止判定窗口（例如 2.5秒）
      if (timeSinceImpact < TIMINGS.STATIONARY_DURATION) {
        // 在此期间，如果检测到剧烈运动（SVM 偏离 1g 太远），说明用户捡起了手机或没事
        if (svm > THRESHOLDS.STATIONARY_MAX || svm < THRESHOLDS.STATIONARY_MIN) {
          // console.log("阶段3失败: 用户正在移动，取消报警", svm);
          phaseRef.current = 'IDLE'; // 误报，重置
        }
      } else {
        // 时间已到，且没有发生剧烈运动 -> 确认跌倒
        // console.log("阶段3成功: 确认跌倒！");
        phaseRef.current = 'IDLE'; // 重置以便下次检测
        onFallDetected();
      }
    }

  }, [status, onFallDetected]);

  const requestPermission = async () => {
    // iOS 13+ 权限请求
    if (
      typeof (DeviceMotionEvent as any).requestPermission === 'function'
    ) {
      try {
        const permissionState = await (DeviceMotionEvent as any).requestPermission();
        if (permissionState === 'granted') {
          window.addEventListener('devicemotion', handleMotion);
        } else {
          alert('访问运动传感器的权限被拒绝，无法进行跌倒检测。');
        }
      } catch (error) {
        console.error(error);
      }
    } else {
      // Android / 旧版 iOS
      window.addEventListener('devicemotion', handleMotion);
    }
  };

  const stopListening = () => {
    window.removeEventListener('devicemotion', handleMotion);
  };

  useEffect(() => {
    if (!window.DeviceMotionEvent) {
      setIsSupported(false);
    }
    return () => {
      window.removeEventListener('devicemotion', handleMotion);
    };
  }, [handleMotion]);

  return {
    sensorData,
    isSupported,
    requestPermission,
    stopListening
  };
};
