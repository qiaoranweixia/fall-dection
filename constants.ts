
// 阈值设定 (m/s^2)
// 地球标准重力约为 9.8 m/s^2

export const THRESHOLDS = {
  // 阶段1: 失重
  // 跌倒开始时，加速度会瞬间降低（小于 0.6g）
  FREE_FALL: 6.0, 

  // 阶段2: 撞击
  // 触地瞬间产生的冲击力（大于 2.0g）
  // 降低了一点标准，因为我们会通过后续的静止检测来过滤误报
  IMPACT: 20.0,   

  // 阶段3: 静止检查 (防误报核心)
  // 撞击后，SVM 应该稳定在 1g (9.8) 附近
  // 如果波动超过这个范围，说明用户捡起了手机或在奔跑
  STATIONARY_MIN: 6.0,
  STATIONARY_MAX: 14.0
};

// 倒计时时间
export const COUNTDOWN_SECONDS = 15;

// 算法时间窗口
export const TIMINGS = {
  IMPACT_WINDOW: 1000, // 失重后必须在 1秒内 发生撞击
  STATIONARY_DURATION: 2500, // 撞击后必须保持静止 2.5秒 才算跌倒
};

// 报警音频率
export const ALARM_FREQUENCY = 880; // Hz
