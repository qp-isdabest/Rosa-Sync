/**
 * Utility functions for Real-time Clock, Telemetry Time-Series, and Auditing Logs
 */

export function formatTime(date: Date = new Date()): string {
  return date.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
}

export function formatShortTime(date: Date = new Date()): string {
  return date.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
}

export function formatDate(date: Date = new Date()): string {
  return date.toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

export interface TelemetryPoint {
  time: string;
  temp: number;
  humidity: number;
  location: string;
  status: 'SAFE' | 'WARNING' | 'RECOVERED';
}

/**
 * Tạo chuỗi dữ liệu vi khí hậu chạy liên tục tới THỜI GIAN THỰC HIỆN TẠI
 * QUY TẮC CỐ ĐỊNH: Các mốc lịch sử trước khi xảy ra sự cố (10:30 -> 13:30)
 * HOÀN TOÀN CỐ ĐỊNH, KHÔNG BAO GIỜ NHẢY LUNG TUNG KHI CÓ SỰ CỐ HOẶC KHI TÀI XẾ ĐIỀU CHỈNH.
 */
export function generateRealtimeTelemetry(
  currentTemp: number,
  currentHumidity: number,
  isApproved: boolean,
  isIncident: boolean,
  now: Date = new Date()
): TelemetryPoint[] {
  // 5 mốc lịch sử chuẩn ban đầu từ lúc xuất phát Đà Lạt (CỐ ĐỊNH 100%)
  const fixedHistory: TelemetryPoint[] = [
    { time: '10:30', temp: 13.8, humidity: 88, location: 'Trại Mát, Đà Lạt', status: 'SAFE' },
    { time: '11:15', temp: 14.0, humidity: 87, location: 'Đèo Prenn', status: 'SAFE' },
    { time: '12:00', temp: 13.9, humidity: 88, location: 'TT. Đức Trọng', status: 'SAFE' },
    { time: '12:45', temp: 14.1, humidity: 87, location: 'Di Linh (Km 150)', status: 'SAFE' },
    { time: '13:30', temp: 14.0, humidity: 88, location: 'Bảo Lộc', status: 'SAFE' },
  ];

  const currentTimeStr = `${formatShortTime(now)} (Hiện tại)`;

  // 1. Trường hợp bình thường (Không có sự cố):
  if (!isIncident) {
    return [
      ...fixedHistory,
      { time: '14:15', temp: 14.1, humidity: 88, location: 'Đèo Bảo Lộc', status: 'SAFE' },
      { time: '14:45', temp: 14.0, humidity: 87, location: 'Madaguôi (Km 68)', status: 'SAFE' },
      {
        time: currentTimeStr,
        temp: currentTemp,
        humidity: currentHumidity,
        location: 'Madaguôi (Km 68)',
        status: currentTemp > 15 ? 'WARNING' : 'SAFE'
      }
    ];
  }

  // 2. Trường hợp có sự cố chuỗi lạnh tại Đèo Bảo Lộc:
  // CÁC MỐC 10:30, 11:15, 12:00, 12:45, 13:30 VẪN GIỮ NGUYÊN 100%!
  const incidentProgression: TelemetryPoint[] = [
    { time: '14:15', temp: 16.2, humidity: 82, location: 'Đèo Bảo Lộc (Bắt đầu tăng nhiệt)', status: 'WARNING' },
    { time: '14:30', temp: 19.5, humidity: 78, location: 'Đèo Bảo Lộc (Báo cáo sự cố)', status: 'WARNING' }
  ];

  if (isApproved) {
    // Đã được phê duyệt phương án bù lạnh (PA2):
    return [
      ...fixedHistory,
      ...incidentProgression,
      { time: '14:45', temp: 15.2, humidity: 84, location: 'Tân Phú (Bù lạnh cấp tốc)', status: 'RECOVERED' },
      {
        time: currentTimeStr,
        temp: currentTemp <= 15 ? currentTemp : 13.5,
        humidity: currentHumidity >= 80 ? currentHumidity : 86,
        location: 'Tân Phú (Đang di chuyển)',
        status: 'RECOVERED'
      }
    ];
  }

  // Sự cố đang diễn ra, chưa duyệt: điểm hiện tại lấy theo thông số thực tế của xe
  return [
    ...fixedHistory,
    ...incidentProgression,
    {
      time: currentTimeStr,
      temp: currentTemp,
      humidity: currentHumidity,
      location: 'Km 112, Đèo Bảo Lộc',
      status: 'WARNING'
    }
  ];
}

/**
 * Sinh danh sách log đo vi khí hậu chi tiết phục vụ kiểm định viên
 */
export interface AuditDataRow {
  id: string;
  timestamp: string;
  date: string;
  temp: number;
  humidity: number;
  vehicleSpeed: number;
  location: string;
  statusText: string;
  statusType: 'success' | 'warning' | 'danger' | 'info';
  reportedBy: string;
}

export function generateAuditLogs(
  currentTemp: number,
  currentHumidity: number,
  isApproved: boolean,
  isIncident: boolean,
  now: Date = new Date()
): AuditDataRow[] {
  const telemetry = generateRealtimeTelemetry(currentTemp, currentHumidity, isApproved, isIncident, now);
  
  return telemetry.map((pt, i) => {
    let statusText = 'Đạt chuẩn xuất khẩu BSI (13-15°C)';
    let statusType: AuditDataRow['statusType'] = 'success';

    if (pt.temp > 15) {
      statusText = `Vượt ngưỡng an toàn (+${(pt.temp - 14).toFixed(1)}°C)`;
      statusType = 'danger';
    } else if (pt.status === 'RECOVERED') {
      statusText = 'Đang bù lạnh cấp tốc theo lệnh điều phối';
      statusType = 'info';
    }

    return {
      id: `LOG-${1000 + i}`,
      timestamp: pt.time,
      date: formatDate(now),
      temp: pt.temp,
      humidity: pt.humidity,
      vehicleSpeed: pt.status === 'WARNING' && !isApproved ? 0 : 52 + (i % 6),
      location: pt.location,
      statusText,
      statusType,
      reportedBy: 'Tài xế Phan Thế Quân (49C-188.42)'
    };
  }).reverse(); // Mới nhất lên đầu
}
