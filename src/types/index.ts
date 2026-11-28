export type UserRole = 'ADMIN' | 'COORDINATOR' | 'FARM_TECH' | 'VIEWER' | 'GUEST';

export interface CurrentUser {
  id: string;
  name: string;
  role: UserRole;
  title: string;
  unit: string;
  avatar: string;
  color: string;
  username?: string;
}

export type LotStatus = 'HARVESTED' | 'PRECOOLED' | 'IN_TRANSIT' | 'INCIDENT' | 'RESOLVED' | 'DELIVERED';
export type BSILevel = 1 | 2 | 3 | 4 | 5;
export type SimScenario = 'TC01' | 'TC02' | 'TC03';
export type IncidentOption = 'PA1' | 'PA2' | 'PA3';

export interface FlowerLot {
  id: string;
  lotCode: string;
  flowerVariety: string;
  flowerVarietyEn: string;
  exportMarket: string;
  contractValueVND: number;
  quantityStems: number;
  bsiLevel: BSILevel;
  bsiConfidence: number;
  petalAngleDegree: number;
  farmLocation: string;
  farmOwner: string;
  harvestTime: string;
  precoolingTargetTempMin: number;
  precoolingTargetTempMax: number;
  precoolingDurationHours: number;
  vehicleId: string;
  status: LotStatus;
  qrLotId: string;
}

export interface FlightOption {
  flightNumber: string;
  airline: string;
  route: string;
  departureTime: string;
  defaultCutoffHours: number;
}

export interface BackwardSchedule {
  flightNumber: string;
  flightRoute: string;
  flightDepartureTime: string;
  cutoffTime: string;
  airportBufferHours: number;
  transitHours: number;
  passRiskBufferMinutes: number;
  precoolingHours: number;
  packagingHours: number;
  calculatedDepartureTime: string;
  calculatedPrecoolingStart: string;
  calculatedHarvestTime: string;
}

export interface IoTTelemetry {
  tempCurrent: number;
  tempSafeMin: number;
  tempSafeMax: number;
  humidityCurrent: number;
  humidityMin: number;
  humidityMax: number;
  locationName: string;
  gpsLat: number;
  gpsLng: number;
  vehicleSpeed: number;
  vehicleId: string;
  driverName: string;
  transitDelayMinutes: number;
  estimatedArrivalTime: string;
}

export interface RosaClockState {
  remainingLifePct: number;
  initialLifeHours: number;
  remainingLifeHours: number;
  q10Factor: number;
  currentTempEffect: number;
  financialLossVND: number;
  agingRateMultiplier: number;
  tempHistory: { time: string; temp: number; humidity: number }[];
}

export interface DecisionOption {
  id: IncidentOption;
  title: string;
  titleShort: string;
  isAiRecommended: boolean;
  actionSummary: string;
  logisticsDetail: string;
  biologicalLossPct: number;
  additionalCostVND: number;
  preservedValueVND: number;
  preservedValuePct: number;
  pros: string[];
  cons: string[];
  color: string;
  badgeText: string;
}

export interface DriverIncidentInput {
  location?: string;
  tempCurrent?: number;
  delayMinutes?: number;
  reason?: string;
  driverNote?: string;
}

export interface DriverIncidentReport {
  reportedAt: string;
  driverName: string;
  vehicleId: string;
  location: string;
  tempCurrent: number;
  delayMinutes: number;
  reason: string;
  driverNote: string;
  isConfirmedByDriver?: boolean;
}

export interface IncidentState {
  isActive: boolean;
  triggeredAt: string;
  tempSpike: number;
  delayMinutes: number;
  incidentLocation: string;
  aiAnalysisTimeSeconds: number;
  aiAnalysisSummary?: string;
  aiSource?: 'GEMINI_AI' | 'ALGORITHMIC_ENGINE';
  options: DecisionOption[];
  selectedOption: IncidentOption | null;
  approvedAt: string | null;
  approvedBy: string | null;
  driverReport?: DriverIncidentReport | null;
}

export interface RolePermissions {
  canSeeContractValue: boolean;
  canApproveIncident: boolean;
  canSubmitBSI: boolean;
  canGenerateQR: boolean;
  canViewControlTower: boolean;
  canViewFarmApp: boolean;
  canManageSchedule: boolean;
  canCallDriver: boolean;
  canViewReports: boolean;
  canManageUsers: boolean;
}

// ============================================================
// ĐỊNH NGHĨA BỆNH HỌC VÀ DATASET BỘ NÔNG NGHIỆP & PTNT
// ============================================================
export type FlowerDiseaseId =
  | 'HEALTHY'
  | 'BOTRYTIS_CINEREA'
  | 'COLLETOTRICHUM'
  | 'PECTOBACTERIUM'
  | 'BUD_BLASTING';

export type FlowerDecisionType = 'EXPORT_PASS' | 'DOMESTIC_DOWNGRADE' | 'QUARANTINE_REJECT';

export interface FlowerDiseaseInfo {
  id: FlowerDiseaseId;
  nameVi: string;
  nameScientific: string;
  pathogenType: 'NẤM' | 'VI KHUẨN' | 'SINH LÝ' | 'KHÔNG';
  severity: 'NONE' | 'LOW' | 'MEDIUM' | 'CRITICAL';
  quarantineRisk: boolean;
  exportEligible: boolean;
  madrRegulation: string;
  symptoms: string;
  actionRecommendation: string;
  color: string;
}

export interface FlowerAnalysisResult {
  imageUrl: string;
  imageQualityOk: boolean;
  blurScore: number;
  qualityMessage?: string;
  bsiLevel: BSILevel;
  bsiConfidence: number;
  petalAngleDegree: number;
  bsiDescription: string;
  disease: FlowerDiseaseInfo;
  decision: FlowerDecisionType;
  decisionTitle: string;
  decisionDetail: string;
  timestamp: string;
  aiEngine: string;
  madrStandardRef: string;
}

export type VehicleStatusType = 'safe' | 'incident' | 'loading' | 'arrived';

export interface FleetVehicle {
  id: string; // 'v01', 'v02', 'v03'
  plateNumber: string; // '49C-188.42', '49C-205.19', '49C-312.88'
  driverName: string; // 'Phan Thế Quân', 'Trần Đình Trọng', 'Lê Hoàng Nam'
  driverPhone: string; // '0912-345-678', '0903-889-112', '0977-654-321'
  tripId: string; // 'TRIP-DL-TSN-01', 'TRIP-DL-TSN-02', 'TRIP-DL-TSN-03'
  flightNumber: string; // 'JL752 (Tokyo Narita · 23:00)'
  cargoVolume: string; // '2.500 cành Lan Hồ Điệp A1'
  cargoValueVND: number;
  currentCheckpointId: string; // 'cp1', 'cp5', 'cp8'
  currentLocationName: string;
  status: VehicleStatusType;
  tempCurrent: number;
  humidityCurrent: number;
  speedKmH: number;
  delayMinutes: number;
  eta: string;
  notes?: string;
}

export interface RouteCheckpoint {
  id: string;
  name: string;
  sub: string;
  kmRemaining: number;
  type: 'start' | 'pass' | 'town' | 'risk' | 'junction' | 'end';
  x: number;
  y: number;
  checkedInTime?: string;
  isPassed: boolean;
  isCurrent: boolean;
}
