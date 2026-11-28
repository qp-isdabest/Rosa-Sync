import type { 
  CurrentUser, FlowerLot, BackwardSchedule, IoTTelemetry, 
  RosaClockState, IncidentState, DecisionOption, SimScenario, RolePermissions, UserRole, FleetVehicle
} from '@/types';

// ============================================================
// USERS - 5 vai trò theo đúng phân công trong tài liệu
// ============================================================
export const MOCK_USERS: Record<UserRole, CurrentUser> = {
  ADMIN: {
    id: 'u001', name: 'Nguyễn Nhật Lập', role: 'ADMIN',
    title: 'Trưởng nhóm / Giám đốc điều hành', unit: 'RosaSync · HCM-UTE',
    avatar: 'NL', color: '#7C3AED'
  },
  COORDINATOR: {
    id: 'u002', name: 'Phạm Hữu Thọ', role: 'COORDINATOR',
    title: 'Điều phối viên Chuỗi lạnh 3PL', unit: 'Trung tâm Điều phối Logistics',
    avatar: 'HT', color: '#2563EB'
  },
  FARM_TECH: {
    id: 'u003', name: 'Lê Đàm Nguyên', role: 'FARM_TECH',
    title: 'Kỹ thuật viên Nông trại Đà Lạt', unit: 'HTX Hoa Đà Lạt - Trại Mát',
    avatar: 'ĐN', color: '#16A34A'
  },
  VIEWER: {
    id: 'u004', name: 'Nguyễn Thành Lâm', role: 'VIEWER',
    title: 'Chuyên viên Khảo sát & Đánh giá', unit: 'Ban Giám sát & Quản trị Rủi ro',
    avatar: 'TL', color: '#D97706'
  },
  GUEST: {
    id: 'u005', name: 'Phan Thế Quân (Tài xế 49C-188.42)', role: 'GUEST',
    title: 'Tài xế xe lạnh 3PL / Đối tác', unit: 'Đội xe Vận tải lạnh Tuyến Đà Lạt - TSN',
    avatar: 'TQ', color: '#059669'
  }
};

// ============================================================
// PERMISSIONS - Ma trận phân quyền 5 Role
// ============================================================
export const ROLE_PERMISSIONS: Record<UserRole, RolePermissions> = {
  ADMIN: {
    canSeeContractValue: true, canApproveIncident: true, canSubmitBSI: false,
    canGenerateQR: false, canViewControlTower: true, canViewFarmApp: true,
    canManageSchedule: true, canCallDriver: true, canViewReports: true,
    canManageUsers: true
  },
  COORDINATOR: {
    canSeeContractValue: true, canApproveIncident: true, canSubmitBSI: false,
    canGenerateQR: true, canViewControlTower: true, canViewFarmApp: true,
    canManageSchedule: true, canCallDriver: true, canViewReports: true,
    canManageUsers: false
  },
  FARM_TECH: {
    canSeeContractValue: false, canApproveIncident: false, canSubmitBSI: true,
    canGenerateQR: true, canViewControlTower: false, canViewFarmApp: true,
    canManageSchedule: false, canCallDriver: false, canViewReports: false,
    canManageUsers: false
  },
  VIEWER: {
    canSeeContractValue: false, canApproveIncident: false, canSubmitBSI: false,
    canGenerateQR: false, canViewControlTower: true, canViewFarmApp: true,
    canManageSchedule: false, canCallDriver: false, canViewReports: true,
    canManageUsers: false
  },
  GUEST: {
    canSeeContractValue: false, canApproveIncident: false, canSubmitBSI: false,
    canGenerateQR: false, canViewControlTower: false, canViewFarmApp: false,
    canManageSchedule: false, canCallDriver: false, canViewReports: false,
    canManageUsers: false
  }
};

// ============================================================
// FLEET MANAGEMENT - Đội xe chuyên dụng chuỗi lạnh RosaSync
// ============================================================
export const FLEET_VEHICLES: FleetVehicle[] = [
  {
    id: 'v01',
    plateNumber: '49C-188.42',
    driverName: 'Phan Thế Quân',
    driverPhone: '0912-345-678',
    tripId: 'TRIP-DL-TSN-01',
    flightNumber: 'JL752 (Tokyo Narita · 23:00)',
    cargoVolume: '2.500 cành Lan Hồ Điệp Trắng Đột Biến A1',
    cargoValueVND: 450_000_000,
    currentCheckpointId: 'cp1',
    currentLocationName: 'HTX Hoa Trại Mát, Đà Lạt',
    status: 'safe',
    tempCurrent: 14.1,
    humidityCurrent: 87,
    speedKmH: 60,
    delayMinutes: 0,
    eta: '19:15',
    notes: 'Xe chuyên dụng Thermo King 5 tấn · Chuyến vận chuyển trọng điểm'
  },
  {
    id: 'v02',
    plateNumber: '49C-205.19',
    driverName: 'Trần Đình Trọng',
    driverPhone: '0903-889-112',
    tripId: 'TRIP-DL-TSN-02',
    flightNumber: 'NH892 (Tokyo Haneda · 23:30)',
    cargoVolume: '2.000 cành Lan Hồ Điệp Vàng Hoàng Hậu',
    cargoValueVND: 360_000_000,
    currentCheckpointId: 'cp8',
    currentLocationName: 'Trạm Cao tốc Dầu Giây (Km 215)',
    status: 'safe',
    tempCurrent: 14.0,
    humidityCurrent: 86,
    speedKmH: 72,
    delayMinutes: 0,
    eta: '18:40',
    notes: 'Vận hành ổn định, đã qua trạm Dầu Giây, chuẩn tiến độ bay'
  },
  {
    id: 'v03',
    plateNumber: '49C-312.88',
    driverName: 'Lê Hoàng Nam',
    driverPhone: '0977-654-321',
    tripId: 'TRIP-DL-TSN-03',
    flightNumber: 'VN320 (Osaka Kansai · 00:30)',
    cargoVolume: '1.800 cành Lan Hồ Điệp Tím Đài Loan',
    cargoValueVND: 324_000_000,
    currentCheckpointId: 'cp1',
    currentLocationName: 'Kho sơ chế Lô 04, Trại Mát',
    status: 'loading',
    tempCurrent: 13.8,
    humidityCurrent: 89,
    speedKmH: 0,
    delayMinutes: 0,
    eta: '21:00',
    notes: 'Đang xếp thùng và niêm phong nhiệt tại vườn ươm'
  }
];

// ============================================================
// LOT DATA - Danh mục Lô hàng Lan Hồ Điệp Xuất Khẩu (Master Lot Directory)
// ============================================================
export const MASTER_FLOWER_LOTS: FlowerLot[] = [
  {
    id: 'lot089',
    lotCode: 'LOT-DL-2026-089',
    flowerVariety: 'Lan Hồ Điệp Trắng Đại A1 (V3 White)',
    flowerVarietyEn: 'Phalaenopsis Orchid V3 Super White',
    exportMarket: 'Tokyo, Nhật Bản (Cảng hàng không Narita - JL752)',
    contractValueVND: 200_000_000,
    quantityStems: 2500,
    bsiLevel: 2,
    bsiConfidence: 94.2,
    petalAngleDegree: 18.5,
    farmLocation: 'HTX Hoa Đà Lạt - Lô 04, Trại Mát, TP. Đà Lạt',
    farmOwner: 'Hộ nông dân Trần Văn Sang (Liên kết HTX Đà Lạt)',
    harvestTime: '06:30',
    precoolingTargetTempMin: 12,
    precoolingTargetTempMax: 15,
    precoolingDurationHours: 2.0,
    vehicleId: '49C-188.42',
    status: 'IN_TRANSIT',
    qrLotId: 'LOT-DL-2026-089'
  },
  {
    id: 'lot090',
    lotCode: 'LOT-DL-2026-090',
    flowerVariety: 'Lan Hồ Điệp Vàng Hoàng Hậu (Yellow Crown)',
    flowerVarietyEn: 'Phalaenopsis Orchid Golden Queen',
    exportMarket: 'Tokyo, Nhật Bản (Cảng hàng không Haneda - NH892)',
    contractValueVND: 185_000_000,
    quantityStems: 2200,
    bsiLevel: 2,
    bsiConfidence: 93.8,
    petalAngleDegree: 19.2,
    farmLocation: 'Nhà màng Nông nghiệp CNC - Thôn Lộc Quý, Xuân Thọ, Đà Lạt',
    farmOwner: 'Công ty Cổ phần Nông nghiệp Xanh RosaFarm',
    harvestTime: '07:00',
    precoolingTargetTempMin: 13,
    precoolingTargetTempMax: 15,
    precoolingDurationHours: 2.5,
    vehicleId: '49C-205.19',
    status: 'IN_TRANSIT',
    qrLotId: 'LOT-DL-2026-090'
  },
  {
    id: 'lot091',
    lotCode: 'LOT-DL-2026-091',
    flowerVariety: 'Lan Hồ Điệp Tím Đài Loan Đột Biến (Taiwan Purple)',
    flowerVarietyEn: 'Phalaenopsis Orchid Taiwan Deep Purple',
    exportMarket: 'Osaka, Nhật Bản (Cảng hàng không Kansai - VN320)',
    contractValueVND: 220_000_000,
    quantityStems: 2800,
    bsiLevel: 2,
    bsiConfidence: 95.5,
    petalAngleDegree: 17.8,
    farmLocation: 'Khu thực nghiệm giống hoa - Phường 11, TP. Đà Lạt',
    farmOwner: 'Viện Nghiên cứu Khoa học Nông Lâm nghiệp Tây Nguyên',
    harvestTime: '06:00',
    precoolingTargetTempMin: 12,
    precoolingTargetTempMax: 14,
    precoolingDurationHours: 2.0,
    vehicleId: '49C-312.88',
    status: 'PRECOOLED',
    qrLotId: 'LOT-DL-2026-091'
  },
  {
    id: 'lot092',
    lotCode: 'LOT-DL-2026-092',
    flowerVariety: 'Lan Mini Phalaenopsis Đa Sắc Phối Bình (Changi Mix)',
    flowerVarietyEn: 'Phalaenopsis Mini Multifora Rainbow Mix',
    exportMarket: 'Singapore (Cảng hàng không Changi - SQ178)',
    contractValueVND: 160_000_000,
    quantityStems: 2000,
    bsiLevel: 3,
    bsiConfidence: 91.0,
    petalAngleDegree: 28.5,
    farmLocation: 'Vườn thực nghiệm Cầu Đất - Xã Trạm Hành, Đà Lạt',
    farmOwner: 'Trang trại Hoa Cao Cấp LangBiang Flora',
    harvestTime: '07:30',
    precoolingTargetTempMin: 14,
    precoolingTargetTempMax: 16,
    precoolingDurationHours: 1.5,
    vehicleId: '49C-188.42',
    status: 'HARVESTED',
    qrLotId: 'LOT-DL-2026-092'
  }
];

export const MOCK_LOT: FlowerLot = MASTER_FLOWER_LOTS[0];

// ============================================================
// DANH SÁCH CHUYẾN BAY XUẤT KHẨU TỪ TÂN SƠN NHẤT (SGN CARGO)
// ============================================================
export const FLIGHT_OPTIONS: {
  flightNumber: string;
  airline: string;
  route: string;
  departureTime: string;
  defaultCutoffHours: number;
}[] = [
  { flightNumber: 'JL752', airline: 'Japan Airlines', route: 'SGN → NRT (Tokyo Narita)', departureTime: '23:00', defaultCutoffHours: 3 },
  { flightNumber: 'NH892', airline: 'All Nippon Airways', route: 'SGN → HND (Tokyo Haneda)', departureTime: '23:30', defaultCutoffHours: 3 },
  { flightNumber: 'VN320', airline: 'Vietnam Airlines', route: 'SGN → KIX (Osaka Kansai)', departureTime: '00:30', defaultCutoffHours: 3 },
  { flightNumber: 'CI784', airline: 'China Airlines', route: 'SGN → TPE (Taipei Taoyuan)', departureTime: '17:45', defaultCutoffHours: 3 }
];

// ============================================================
// BACKWARD SCHEDULE - Thuật toán lập lịch ngược chuẩn
// ============================================================
export const MOCK_SCHEDULE: BackwardSchedule = {
  flightNumber: 'JL752', flightRoute: 'Tân Sơn Nhất (SGN) → Tokyo Narita (NRT)',
  flightDepartureTime: '23:00', cutoffTime: '20:00',
  airportBufferHours: 3, transitHours: 6,
  passRiskBufferMinutes: 90, precoolingHours: 2.0, packagingHours: 1.0,
  calculatedDepartureTime: '10:30', calculatedPrecoolingStart: '08:00',
  calculatedHarvestTime: '06:30'
};

// ============================================================
// IoT DATA by Scenario
// ============================================================
export const IOT_BY_SCENARIO: Record<SimScenario, IoTTelemetry> = {
  TC01: {
    tempCurrent: 14.1, tempSafeMin: 13, tempSafeMax: 15,
    humidityCurrent: 87, humidityMin: 85, humidityMax: 90,
    locationName: 'Km 68, QL 20 — Madaguôi, Lâm Đồng',
    gpsLat: 11.5564, gpsLng: 107.8126,
    vehicleSpeed: 68, vehicleId: '49C-188.42',
    driverName: 'Phan Thế Quân (SĐT: 0912-345-678)', transitDelayMinutes: 0,
    estimatedArrivalTime: '19:15'
  },
  TC02: {
    tempCurrent: 22.5, tempSafeMin: 13, tempSafeMax: 15,
    humidityCurrent: 64, humidityMin: 85, humidityMax: 90,
    locationName: 'Km 112, Đèo Bảo Lộc — Điểm sạt lở / kẹt xe',
    gpsLat: 11.9411, gpsLng: 107.7920,
    vehicleSpeed: 0, vehicleId: '49C-188.42',
    driverName: 'Phan Thế Quân (SĐT: 0912-345-678)', transitDelayMinutes: 45,
    estimatedArrivalTime: '20:45'
  },
  TC03: {
    tempCurrent: 14.2, tempSafeMin: 13, tempSafeMax: 15,
    humidityCurrent: 86, humidityMin: 85, humidityMax: 90,
    locationName: 'HTX Hoa Đà Lạt - Lô 04, Trại Mát',
    gpsLat: 11.9015, gpsLng: 108.4432,
    vehicleSpeed: 0, vehicleId: '49C-188.42',
    driverName: 'Phan Thế Quân', transitDelayMinutes: 0,
    estimatedArrivalTime: '20:30'
  }
};

// ============================================================
// ROSA CLOCK by Scenario (Dữ liệu thời gian thực được tính toán động từ realtime.ts)
// ============================================================
export const ROSA_CLOCK_BY_SCENARIO: Record<SimScenario, RosaClockState> = {
  TC01: {
    remainingLifePct: 98, initialLifeHours: 168, remainingLifeHours: 164,
    q10Factor: 2.2, currentTempEffect: 1.0, financialLossVND: 0,
    agingRateMultiplier: 1.0,
    tempHistory: []
  },
  TC02: {
    remainingLifePct: 78, initialLifeHours: 168, remainingLifeHours: 131,
    q10Factor: 2.2, currentTempEffect: 2.8, financialLossVND: 44_000_000,
    agingRateMultiplier: 2.8,
    tempHistory: []
  },
  TC03: {
    remainingLifePct: 98, initialLifeHours: 168, remainingLifeHours: 164,
    q10Factor: 2.2, currentTempEffect: 1.0, financialLossVND: 0,
    agingRateMultiplier: 1.0,
    tempHistory: []
  }
};

// ============================================================
// 3 PHƯƠNG ÁN KINH TẾ CHUẨN THEO HÌNH 2.2 TRONG THUYẾT MINH
// ============================================================
export const BASE_OPTIONS: DecisionOption[] = [
  {
    id: 'PA1',
    title: 'PA 1: Giữ nguyên lịch cũ',
    titleShort: 'Giữ nguyên lịch cũ',
    isAiRecommended: false,
    actionSummary: 'Tiếp tục đi Tân Sơn Nhất. Dự kiến đến lúc 20:45 (trễ Cut-off 45p), hoa lưu kho chờ chuyến sáng mai.',
    logisticsDetail: 'Xe tiếp tục chạy khi đèo thông → Đến TSN lúc 20:45 → Trễ giờ cắt máng 20:00 → Hoa phải lưu bãi kho thường qua đêm chờ chuyến bay sáng hôm sau.',
    biologicalLossPct: 65,
    additionalCostVND: 0,
    preservedValueVND: 70_000_000,
    preservedValuePct: 42, // Chỉ bảo toàn 42% so với giá gốc (hoặc thu hồi 70 triệu VND sau khi trừ hao hụt)
    pros: ['Không mất phí đổi vé máy bay', 'Không cần gọi đổi điều xe khẩn cấp'],
    cons: ['Hao hụt sinh học lên đến 65%', 'Nguy cơ hoa bung nở trước hạn khi đến Nhật Bản', 'Chỉ thu hồi khoảng 70.000.000 Đ (Mất 130.000.000 Đ)'],
    color: '#EF4444',
    badgeText: 'Hao hụt sinh học: -65%'
  },
  {
    id: 'PA2',
    title: 'PA 2: Đổi chuyến bay đêm + Bù lạnh',
    titleShort: 'Đổi chuyến bay đêm + Bù lạnh (AI Khuyên)',
    isAiRecommended: true,
    actionSummary: 'Đổi sang chuyến JL758 (Cut-off 23:30) + thuê kho làm lạnh nhanh cấp tốc tại Tân Sơn Nhất.',
    logisticsDetail: 'Tự động kích hoạt booking chuyến bay đêm JL758 (Cut-off 23:30) → Xe đến TSN lúc 20:45 → Chuyển ngay vào phòng làm lạnh nhanh tại cảng TSN để hạ nhiệt độ về 13-14°C → Bốc hàng lên chuyến đêm.',
    biologicalLossPct: 15,
    additionalCostVND: 14_000_000,
    preservedValueVND: 170_000_000,
    preservedValuePct: 82, // Bảo toàn 82-85% giá trị hợp đồng
    pros: ['Bảo toàn 170.000.000 Đ (82-85% giá trị lô hàng)', 'Hoa được hạ nhiệt ngay, triệt tiêu sốc nhiệt', 'Giao hàng đúng hẹn cho khách Nhật Bản'],
    cons: ['Phí đổi vé bay đêm & thuê kho lạnh cấp tốc: 14.000.000 Đ'],
    color: '#16A34A',
    badgeText: '⭐ AI ĐỀ XUẤT TỐI ƯU'
  },
  {
    id: 'PA3',
    title: 'PA 3: Chuyển hướng xả hàng',
    titleShort: 'Chuyển hướng xả hàng nội địa',
    isAiRecommended: false,
    actionSummary: 'Hủy bay, rẽ nhánh đưa hoa về bán sỉ tại chợ đầu mối Thủ Đức (TP.HCM) với giá 65% thị trường.',
    logisticsDetail: 'Hủy booking chuyến bay xuất khẩu → Chỉ đạo tài xế rẽ nhánh tại ngã ba Dầu Giây về Chợ đầu mối Nông sản Thủ Đức → Bán xả hàng sỉ trong đêm.',
    biologicalLossPct: 35,
    additionalCostVND: 0,
    preservedValueVND: 130_000_000,
    preservedValuePct: 65, // Thu hồi 65%
    pros: ['Thu hồi tiền mặt ngay 130.000.000 Đ', 'Không mất phí lưu kho sân bay hay đổi vé'],
    cons: ['Mất uy tín hợp đồng xuất khẩu Nhật Bản', 'Chiết khấu xả hàng -35% so với giá trị ban đầu'],
    color: '#D97706',
    badgeText: 'Chiết khấu xả hàng: -35%'
  }
];

export const INCIDENT_BY_SCENARIO: Record<SimScenario, IncidentState> = {
  TC01: {
    isActive: false, triggeredAt: '', tempSpike: 0, delayMinutes: 0,
    incidentLocation: '', aiAnalysisTimeSeconds: 0,
    options: BASE_OPTIONS, selectedOption: null, approvedAt: null, approvedBy: null
  },
  TC02: {
    isActive: false, triggeredAt: '', tempSpike: 22.5, delayMinutes: 45,
    incidentLocation: 'Km 112, Đèo Bảo Lộc', aiAnalysisTimeSeconds: 3.8,
    options: BASE_OPTIONS, selectedOption: null, approvedAt: null, approvedBy: null
  },
  TC03: {
    isActive: false, triggeredAt: '', tempSpike: 0, delayMinutes: 0,
    incidentLocation: '', aiAnalysisTimeSeconds: 0,
    options: BASE_OPTIONS, selectedOption: null, approvedAt: null, approvedBy: null
  }
};

// ============================================================
// BSI Levels & Visual Info
// ============================================================
export const BSI_LEVELS = {
  1: { label: 'BSI Cấp 1', desc: 'Nụ búp chặt chưa nở', angle: '< 15°', color: '#64748B', bg: '#F1F5F9', exportOk: true, purpose: 'Nụ búp đạt chuẩn xuất khẩu (Tươi lâu > 4 tuần)' },
  2: { label: 'BSI Cấp 2', desc: 'Nụ chớm xòe lưỡi (Hé nụ)', angle: '15° – 25°', color: '#059669', bg: '#ECFDF5', exportOk: true, purpose: 'Chuẩn vàng Xuất khẩu hàng không (Tokyo Narita)' },
  3: { label: 'BSI Cấp 3', desc: 'Hé nụ nở 1-2 hoa gốc', angle: '26° – 45°', color: '#2563EB', bg: '#EFF6FF', exportOk: true, purpose: 'Đạt chuẩn xuất khẩu thương phẩm đường bay' },
  4: { label: 'BSI Cấp 4', desc: 'Hoa nở rộ > 50%', angle: '46° – 70°', color: '#D97706', bg: '#FFFBEB', exportOk: false, purpose: 'Tiêu thụ sỉ chợ hoa nội địa' },
  5: { label: 'BSI Cấp 5', desc: 'Hoa nở toàn phần', angle: '> 70°', color: '#EF4444', bg: '#FEF2F2', exportOk: false, purpose: 'Bán lẻ tại chỗ (dễ dập nát khi bay)' }
} as const;

export const BSI_SAMPLE_IMAGES = [
  { label: 'Nụ chớm xòe lưỡi (BSI 2)', level: 2 as const, confidence: 92.4, angle: 18.5, ok: true },
  { label: 'Nụ chặt còn khép (BSI 1)', level: 1 as const, confidence: 89.1, angle: 4.2, ok: false },
  { label: 'Đã nở 1-2 hoa gốc (BSI 3)', level: 3 as const, confidence: 86.8, angle: 34.0, ok: false },
];

export const TC03_IMAGE_QUALITY = { isBlurry: true, blurScore: 0.42, threshold: 0.70 };

export function formatVND(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(amount) + ' Đ';
}

export function formatNumber(n: number): string {
  return n.toLocaleString('vi-VN');
}
