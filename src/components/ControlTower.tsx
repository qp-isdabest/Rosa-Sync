'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { formatVND, BASE_OPTIONS, FLIGHT_OPTIONS } from '@/lib/mockData';
import { calcBackwardSchedule } from '@/lib/algorithms';
import { generateRealtimeTelemetry, formatShortTime, formatTime, formatDate } from '@/lib/realtime';
import DispatchOrderModal from './DispatchOrderModal';
import {
  Thermometer, MapPin, Clock, AlertTriangle, CheckCircle2,
  Navigation, Zap, ArrowRight, ShieldCheck,
  Sparkles, ChevronRight, Activity, Radio, Cpu, RefreshCw,
  Truck, Phone, Package, Plane, SlidersHorizontal, Check
} from 'lucide-react';
import {
  XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine,
  ResponsiveContainer, Area, AreaChart
} from 'recharts';

function RouteMap({
  locationName,
  hasIncident,
  isApproved,
  approvedOption,
  checkpoints,
  activeCheckpoint
}: {
  locationName: string;
  hasIncident: boolean;
  speed?: number;
  isApproved?: boolean;
  approvedOption?: string;
  checkpoints: import('@/types').RouteCheckpoint[];
  activeCheckpoint: import('@/types').RouteCheckpoint;
}) {
  const truckX = activeCheckpoint.x;
  const truckY = activeCheckpoint.y;

  const activeIndex = checkpoints.findIndex(cp => cp.id === activeCheckpoint.id);
  const passedCheckpoints = checkpoints.slice(0, activeIndex + 1);

  return (
    <div className="relative bg-[#0b1120] text-white rounded-3xl border border-slate-800 shadow-2xl overflow-hidden flex flex-col justify-between">
      {/* Header */}
      <div className="p-4 md:p-5 border-b border-slate-800/80 flex items-center justify-between flex-wrap gap-2 bg-[#0d1527]/60">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center border border-cyan-500/20 shadow-inner">
            <Navigation className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-black text-white text-sm tracking-wide">Bản Đồ Tuyến & Tiến Độ Trạm Mốc QL20</h3>
            <p className="text-[11px] text-slate-400">Giám Sát 9 Điểm Check-in Xe Lạnh 3PL (Không Phụ Thuộc GPS Đèo Núi)</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] bg-slate-800/90 text-cyan-300 px-3 py-1 rounded-full border border-slate-700 font-mono font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-cyan-400" />
            Trạm: {activeCheckpoint.name} (Còn {activeCheckpoint.kmRemaining} km)
          </span>
          <span className={`text-[11px] px-3 py-1 rounded-full font-black flex items-center gap-1.5 ${
            hasIncident
              ? isApproved
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-red-500/20 text-red-400 border border-red-500/40 animate-pulse'
              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
          }`}>
            <span className={`w-2 h-2 rounded-full ${hasIncident ? (isApproved ? 'bg-emerald-400' : 'bg-red-400 animate-ping') : 'bg-emerald-400'}`} />
            {hasIncident
              ? isApproved
                ? `✔ Đã Điều Phối: Bù Lạnh (${approvedOption || 'PA2'})`
                : 'Sự Cố Dừng Tại Đèo Bảo Lộc'
              : 'Hành Trình Thông Suốt'}
          </span>
        </div>
      </div>

      {/* SVG Map */}
      <div className="relative p-2 md:p-4">
        <svg viewBox="0 0 500 310" className="w-full h-64 md:h-76 drop-shadow-lg" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="routeGradientPassed" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="100%" stopColor={hasIncident && !isApproved ? '#EF4444' : '#10B981'} />
            </linearGradient>
            <radialGradient id="radarDarkGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={isApproved ? '#10B981' : '#EF4444'} stopOpacity="0.9" />
              <stop offset="100%" stopColor={isApproved ? '#10B981' : '#EF4444'} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Elevation grid guides */}
          <line x1="0" y1="70" x2="500" y2="70" stroke="#1e293b" strokeDasharray="3 4" strokeOpacity="0.5" />
          <line x1="0" y1="150" x2="500" y2="150" stroke="#1e293b" strokeDasharray="3 4" strokeOpacity="0.5" />
          <line x1="0" y1="230" x2="500" y2="230" stroke="#1e293b" strokeDasharray="3 4" strokeOpacity="0.5" />

          {/* Full upcoming route path (faint dashed) */}
          <polyline
            points={checkpoints.map(w => `${w.x},${w.y}`).join(' ')}
            fill="none"
            stroke="#334155"
            strokeWidth="3"
            strokeDasharray="4 4"
            strokeLinecap="round"
          />

          {/* Passed and active route path glow */}
          {passedCheckpoints.length > 1 && (
            <polyline
              points={passedCheckpoints.map(w => `${w.x},${w.y}`).join(' ')}
              fill="none"
              stroke="url(#routeGradientPassed)"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="filter drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]"
            />
          )}

          {/* Pulsing incident beacon if stopped at Bao Loc */}
          {hasIncident && !isApproved && (
            <g transform="translate(290, 225)">
              <circle cx="0" cy="0" r="30" fill="url(#radarDarkGlow)">
                <animate attributeName="r" values="10;36;10" dur="2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.9;0;0.9" dur="2s" repeatCount="indefinite" />
              </circle>
              <circle cx="0" cy="0" r="14" fill="#EF4444" opacity="0.5" />
            </g>
          )}

          {/* Checkpoint Nodes */}
          {checkpoints.map((cp) => {
            const isRisk = cp.type === 'risk';
            const isStart = cp.type === 'start';
            const isEnd = cp.type === 'end';
            const isCur = cp.isCurrent;
            const isPassed = cp.isPassed;

            return (
              <g key={cp.id}>
                {/* Outer ring for current checkpoint */}
                {isCur && (
                  <circle
                    cx={cp.x} cy={cp.y} r={12}
                    fill="none"
                    stroke={hasIncident && !isApproved ? '#EF4444' : '#10B981'}
                    strokeWidth="2"
                    strokeDasharray="3 3"
                    className="animate-spin"
                  />
                )}

                <circle
                  cx={cp.x} cy={cp.y} r={isCur ? 8 : (isRisk ? 7 : 5)}
                  fill={
                    isCur
                      ? (hasIncident && !isApproved ? '#EF4444' : '#10B981')
                      : isPassed
                      ? '#10B981'
                      : isRisk
                      ? '#F59E0B'
                      : isEnd
                      ? '#818CF8'
                      : '#334155'
                  }
                  stroke="#0b1120"
                  strokeWidth="2"
                />

                {/* Checkmark inside passed checkpoints */}
                {isPassed && !isCur && (
                  <text x={cp.x} y={cp.y + 3} textAnchor="middle" fontSize="7" fill="white" fontWeight="bold">
                    ✓
                  </text>
                )}

                <text
                  x={cp.x} y={cp.y - 12}
                  textAnchor="middle"
                  fontSize="9.5"
                  fill={isCur ? (hasIncident && !isApproved ? '#FCA5A5' : '#6EE7B7') : (isPassed ? '#F1F5F9' : '#94A3B8')}
                  fontWeight={isCur || isRisk || isEnd || isStart ? 'bold' : 'normal'}
                >
                  {cp.name}
                </text>
                <text x={cp.x} y={cp.y + 14} textAnchor="middle" fontSize="7.5" fill={isCur ? '#CBD5E1' : '#64748B'}>
                  {cp.sub.split('·')[0]}
                </text>
              </g>
            );
          })}

          {/* Truck vehicle icon pinned directly to active checkpoint */}
          <g transform={`translate(${truckX - 14}, ${truckY - 26})`} className="filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
            <rect
              width="28" height="18" rx="5"
              fill={hasIncident && !isApproved ? '#DC2626' : (isApproved ? '#059669' : '#2563EB')}
              stroke="#FFFFFF" strokeWidth="1.5"
            />
            <text x="14" y="13" textAnchor="middle" fontSize="10" fill="white">🚚</text>
          </g>
        </svg>

        {/* Milestone Timeline strip */}
        <div className="mt-2 bg-[#080d19]/90 rounded-2xl p-3 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs flex-wrap gap-2">
            <div className="flex items-center gap-2 text-slate-300">
              <MapPin className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>Trạm check-in gần nhất: <strong className="text-white">{activeCheckpoint.name}</strong> ({activeCheckpoint.sub})</span>
            </div>
            <span className="text-[11px] font-mono text-cyan-400">
              {activeCheckpoint.checkedInTime ? `Check-in lúc ${activeCheckpoint.checkedInTime}` : 'Đang ở trạm'}
            </span>
          </div>

          {/* Mini progress steps */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 pt-1 scrollbar-none text-[10px]">
            {checkpoints.map((cp, idx) => (
              <React.Fragment key={cp.id}>
                <div className={`flex items-center gap-1 px-2 py-0.5 rounded-lg flex-shrink-0 font-medium ${
                  cp.isCurrent
                    ? (hasIncident && !isApproved ? 'bg-red-500/20 text-red-300 border border-red-500/40' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40')
                    : cp.isPassed
                    ? 'bg-slate-800 text-slate-300'
                    : 'bg-slate-900/60 text-slate-600'
                }`}>
                  <span>{cp.isPassed ? '✓' : cp.isCurrent ? '🚚' : '○'}</span>
                  <span>{cp.name.split(' ')[0]}</span>
                </div>
                {idx < checkpoints.length - 1 && <span className="text-slate-700 flex-shrink-0">›</span>}
              </React.Fragment>
            ))}
          </div>

          <p className="text-[10px] text-slate-400 italic">
            * Cơ chế: Giám sát tiến độ chặng hành trình theo Trạm Mốc QL20 (Milestones Check-in). Tài xế báo cáo thực địa không phụ thuộc vào GPS.
          </p>
        </div>
      </div>
    </div>
  );
}

function RosaClockDial({
  remainingPct,
  financialLoss,
  q10,
  isApproved,
  approvedOption
}: {
  remainingPct: number;
  agingRate: number;
  financialLoss: number;
  q10: number;
  isApproved?: boolean;
  approvedOption?: string;
}) {
  const isLoss = financialLoss > 0 && !isApproved;
  const strokeColor = isApproved ? '#10B981' : (remainingPct > 85 ? '#10B981' : remainingPct > 70 ? '#F59E0B' : '#EF4444');
  const displayPct = isApproved ? 85 : remainingPct;
  const r = 52, cx = 65, cy = 65, circumference = 2 * Math.PI * r;
  const dashOffset = circumference * (1 - displayPct / 100);

  return (
    <div className="bg-[#0b1120] rounded-3xl border border-slate-800 shadow-2xl p-5 md:p-6 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/20 shadow-inner">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-black text-white text-sm tracking-wide">Đồng Hồ Sinh Mệnh Rosa Clock</h3>
            <p className="text-[11px] text-slate-400">Động học suy giảm Q₁₀ = {q10} (Mô hình Arrhenius)</p>
          </div>
        </div>
        <span className={`text-xs px-3 py-1 rounded-full font-bold ${
          isApproved
            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
            : isLoss
            ? 'bg-red-500/20 text-red-300 border border-red-500/40 animate-pulse'
            : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
        }`}>
          {isApproved
            ? `Bảo toàn 85% (${approvedOption || 'PA2'})`
            : isLoss
            ? 'Tốc độ lão hóa ×2.8'
            : 'Tốc độ chuẩn ×1.0'}
        </span>
      </div>

      <div className="flex items-center gap-6 my-2">
        <div className="relative flex-shrink-0">
          <svg width="130" height="130" viewBox="0 0 130 130">
            <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1e293b" strokeWidth="11" />
            <circle
              cx={cx} cy={cy} r={r} fill="none"
              stroke={strokeColor} strokeWidth="11"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 65 65)"
              className="transition-all duration-1000 ease-out filter drop-shadow-[0_0_8px_currentColor]"
            />
            <text x={cx} y={cy - 6} textAnchor="middle" fontSize="22" fontWeight="900" fill={strokeColor}>{displayPct}%</text>
            <text x={cx} y={cy + 11} textAnchor="middle" fontSize="9" fontWeight="600" fill="#94A3B8">Tuổi thọ cành</text>
            <text x={cx} y={cy + 22} textAnchor="middle" fontSize="8" fill="#64748B">Vase Life</text>
          </svg>
        </div>

        <div className="flex-1 space-y-2.5 text-xs">
          <div className="flex justify-between items-center py-1.5 border-b border-slate-800">
            <span className="text-slate-400">Tổn thất quy đổi ra tiền:</span>
            <span className={`font-mono font-black text-sm ${isLoss ? 'text-red-400' : 'text-emerald-400'}`}>
              {isLoss ? `-${formatVND(financialLoss)}` : '0 Đ (Đã ngăn chặn tổn thất)'}
            </span>
          </div>
          <div className="flex justify-between items-center py-1.5 border-b border-slate-800">
            <span className="text-slate-400">Suy giảm chất lượng:</span>
            <span className={`font-bold ${isLoss ? 'text-red-400' : 'text-emerald-300'}`}>
              {isLoss ? '-22% tuổi thọ' : 'Bảo toàn 85% tuổi thọ xuất khẩu'}
            </span>
          </div>
          <div className="flex justify-between items-center py-1.5">
            <span className="text-slate-400">Rủi ro thương phẩm:</span>
            <span className={`font-bold ${isLoss ? 'text-amber-400' : 'text-emerald-400'}`}>
              {isLoss ? 'Nguy cơ hoa nở sớm trước hạn' : 'Đúng chuẩn BSI Level 2 khi đến Narita'}
            </span>
          </div>
        </div>
      </div>

      <div className="bg-[#090d18] border border-slate-800 rounded-2xl p-3 text-center text-[11px] text-slate-400 mt-2 font-mono">
        <code className="text-purple-300">
          L(t) = L₀ - ∫ [ Q₁₀^((T-Tref)/10) · (1 + α·max(0, (RHref-RH)/100)) ] dt
        </code>
      </div>
    </div>
  );
}

export default function ControlTower() {
  const {
    currentUser,
    lot,
    schedule,
    iot,
    rosaClock,
    incident,
    scenario,
    setScenario,
    approveIncident,
    triggerIncident,
    resetIncident,
    setPage,
    checkpoints,
    activeCheckpoint,
    fleet,
    selectedVehicleId,
    setSelectedVehicleId,
    activeVehicle
  } = useApp();

  const [isDispatchModalOpen, setIsDispatchModalOpen] = useState(false);
  const [liveClock, setLiveClock] = useState<Date>(new Date());

  // State Lập Lịch Ngược Tương Tác (Interactive Backward Scheduler)
  const [selectedFlightNumber, setSelectedFlightNumber] = useState<string>('JL752');
  const [flightDeparture, setFlightDeparture] = useState<string>('23:00');
  const [airportBuffer, setAirportBuffer] = useState<number>(3.0);
  const [transitHours, setTransitHours] = useState<number>(6.0);
  const [passRiskBuffer, setPassRiskBuffer] = useState<number>(90);
  const [precoolingHours, setPrecoolingHours] = useState<number>(2.0);
  const [packagingHours, setPackagingHours] = useState<number>(1.0);
  const [showConfigPanel, setShowConfigPanel] = useState<boolean>(false);
  const [schedulerSavedToast, setSchedulerSavedToast] = useState<string | null>(null);

  const computedSchedule = useMemo(() => {
    return calcBackwardSchedule(
      flightDeparture,
      airportBuffer,
      transitHours,
      passRiskBuffer,
      precoolingHours,
      packagingHours
    );
  }, [flightDeparture, airportBuffer, transitHours, passRiskBuffer, precoolingHours, packagingHours]);

  useEffect(() => {
    const timer = setInterval(() => setLiveClock(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!currentUser) return null;

  const isV01 = selectedVehicleId === 'v01';
  const isIncident = isV01 && incident.isActive;
  const isApproved = isV01 && !!incident.selectedOption;
  const canApprove = currentUser.role === 'ADMIN' || currentUser.role === 'COORDINATOR';

  const currentTemp = isV01
    ? (incident.driverReport?.tempCurrent ?? (isIncident ? (isApproved ? 13.5 : incident.tempSpike ?? 22.5) : iot.tempCurrent))
    : activeVehicle.tempCurrent;
  const currentLocation = isV01
    ? (incident.driverReport?.location || (isIncident ? incident.incidentLocation || 'Km 112, Đèo Bảo Lộc' : iot.locationName))
    : activeVehicle.currentLocationName;
  const currentDelay = isV01
    ? (incident.driverReport?.delayMinutes ?? (isIncident ? incident.delayMinutes ?? 45 : 0))
    : activeVehicle.delayMinutes;
  const incidentReason = isV01
    ? (incident.driverReport?.reason || 'Trục trặc lốc máy nén lạnh thùng xe')
    : (activeVehicle.notes || 'Chuỗi lạnh vận hành đạt chuẩn');
  const driverNote = isV01 ? incident.driverReport?.driverNote : undefined;

  const handleApprovePA2 = () => {
    approveIncident('PA2');
    setIsDispatchModalOpen(true);
  };

  // Chuỗi dữ liệu đo nhiệt độ chạy liên tục theo thời gian thực tới phút hiện tại
  const chartData = generateRealtimeTelemetry(
    currentTemp,
    iot.humidityCurrent,
    isApproved,
    isIncident,
    liveClock
  );

  return (
    <div className="max-w-screen-2xl mx-auto px-4 md:px-6 py-6 space-y-6">
      {/* Operations Header */}
      <div className="bg-[#0b1120] border border-slate-800 rounded-3xl p-5 md:p-6 flex items-center justify-between flex-wrap gap-4 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-cyan-500/30 p-1 shadow-md shadow-cyan-500/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="RosaSync" className="w-full h-full object-cover rounded-xl" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-white font-extrabold text-base md:text-lg">Trung Tâm Điều Hành Chuỗi Lạnh</h2>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 font-bold px-2 py-0.5 rounded-full border border-emerald-500/20">
                THÔNG SỐ XE LẠNH TRỰC TUYẾN
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Hành trình giám sát: HTX Hoa Đà Lạt (Trại Mát) → Cảng hàng không Quốc tế Tân Sơn Nhất (SGN)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {incident.isActive ? (
            <button
              onClick={resetIncident}
              className="px-4 py-2 rounded-xl text-xs font-bold transition-all border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 flex items-center gap-2 shadow"
              title="Khôi phục trạng thái an toàn sau khi đã xử lý xong"
            >
              <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isApproved ? `Đã xử lý (${incident.selectedOption}) · Đặt lại an toàn` : 'Sự cố đang hoạt động · Đặt lại an toàn'}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border border-emerald-500/30 bg-emerald-500/10 text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>HỆ THỐNG GIÁM SÁT 24/7 (THÔNG SUỐT)</span>
            </div>
          )}
        </div>
      </div>

      {/* =========================================================================
          HỆ THỐNG GIÁM SÁT ĐỘI XE CHUYÊN DỤNG (MULTI-FLEET LOGISTICS BAR)
         ========================================================================= */}
      <div className="bg-[#0b1120] border border-slate-800 rounded-3xl p-4 md:p-5 shadow-xl space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-cyan-400" />
            <h3 className="text-white font-extrabold text-sm md:text-base">
              Hệ Thống Quản Lý Đội Xe Chuyên Dụng (Multi-Fleet Operations)
            </h3>
            <span className="text-[10px] bg-cyan-500/10 text-cyan-400 font-bold px-2 py-0.5 rounded-full border border-cyan-500/20">
              3 Xe Lạnh Tuyến QL20 Đà Lạt → TSN
            </span>
          </div>
          <span className="text-xs text-slate-400">
            Bấm chọn xe để xem chi tiết lộ trình, thông số &amp; tài xế phụ trách
          </span>
        </div>

        {/* 3 Xe Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {fleet.map((v) => {
            const isSelected = selectedVehicleId === v.id;
            const isCurrentIncident = v.status === 'incident';
            const isCurrentLoading = v.status === 'loading';

            return (
              <div
                key={v.id}
                onClick={() => setSelectedVehicleId(v.id)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer relative overflow-hidden select-none ${
                  isSelected
                    ? isCurrentIncident
                      ? 'bg-red-950/40 border-red-500 shadow-lg shadow-red-500/20 ring-1 ring-red-500'
                      : 'bg-cyan-950/30 border-cyan-500 shadow-lg shadow-cyan-500/20 ring-1 ring-cyan-500'
                    : 'bg-[#070b14] border-slate-800 hover:border-slate-700 hover:bg-slate-900/50'
                }`}
              >
                {/* Header of Vehicle Card */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-black text-white text-sm">{v.plateNumber}</span>
                    <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
                      {v.tripId}
                    </span>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      isCurrentIncident
                        ? 'bg-red-500/20 text-red-300 border-red-500/40 animate-pulse'
                        : isCurrentLoading
                        ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                        : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    }`}
                  >
                    {isCurrentIncident ? '🚨 SỰ CỐ QUÁ NHIỆT' : isCurrentLoading ? '🔵 ĐANG BỐC HÀNG' : '🟢 AN TOÀN'}
                  </span>
                </div>

                {/* Driver & Telemetry */}
                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-400">Tài xế:</span>
                    <strong className="text-white">{v.driverName}</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-400">Vị trí:</span>
                    <span className="truncate max-w-[160px] text-slate-200">{v.currentLocationName}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
                    <div className="flex items-center gap-1.5">
                      <Thermometer className="w-3.5 h-3.5 text-cyan-400" />
                      <span className={`font-mono font-bold ${v.tempCurrent > 16 ? 'text-red-400 text-sm' : 'text-emerald-400'}`}>
                        {v.tempCurrent.toFixed(1)}°C
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">({v.humidityCurrent}%)</span>
                    </div>
                    <span className="text-[11px] text-slate-400">{v.flightNumber.split('·')[0]}</span>
                  </div>
                </div>

                {/* Active indicator badge */}
                {isSelected && (
                  <div className="mt-2.5 pt-2 border-t border-cyan-500/30 flex items-center justify-between text-[11px] font-bold text-cyan-300">
                    <span>Đang giám sát xe này</span>
                    <span className="text-xs">➔</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Cảnh báo khi đang xem xe khác mà Xe 01 gặp sự cố */}
      {!isV01 && incident.isActive && !incident.selectedOption && (
        <div className="bg-red-950/80 border border-red-500 text-red-200 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-xl animate-pulse flex-wrap">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0" />
            <span className="text-xs md:text-sm font-semibold">
              <strong>CẢNH BÁO ĐỘI XE:</strong> Xe 01 (49C-188.42 · Tài xế Phan Thế Quân) đang gặp sự cố quá nhiệt tại Đèo Bảo Lộc ({incident.tempSpike || 22.5}°C)!
            </span>
          </div>
          <button
            onClick={() => setSelectedVehicleId('v01')}
            className="px-3.5 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold flex-shrink-0 shadow transition-all"
          >
            Chuyển sang Xe 01 để điều phối ngay ➔
          </button>
        </div>
      )}

      {/* Banner xe vận hành an toàn khi kiểm tra Xe 02 hoặc Xe 03 */}
      {!isV01 && (
        <div className="bg-gradient-to-r from-emerald-950/70 via-slate-900 to-emerald-950/70 rounded-3xl p-5 md:p-6 text-white shadow-xl border border-emerald-500/40 animate-fadeIn">
          <div className="flex items-start md:items-center justify-between flex-wrap gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0 border border-emerald-500/30">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="bg-emerald-500/20 text-emerald-300 text-xs font-bold px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                    🟢 CHUỖI LẠNH ĐẠT CHUẨN (13°C - 15°C)
                  </span>
                  <span className="text-xs text-slate-300">Xe: <strong>{activeVehicle.plateNumber}</strong> · Mã chuyến: <strong>{activeVehicle.tripId}</strong></span>
                  <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">📍 {activeVehicle.currentLocationName}</span>
                </div>
                <h1 className="text-lg md:text-xl font-black mt-1 text-white tracking-tight">
                  TÀI XẾ: {activeVehicle.driverName} (SĐT: {activeVehicle.driverPhone}) · {activeVehicle.cargoVolume}
                </h1>
                <p className="text-xs text-emerald-200/90 mt-0.5">
                  Lô hoa xuất khẩu chuyến bay <strong>{activeVehicle.flightNumber}</strong> · Giá trị bảo hiểm: <strong>{formatVND(activeVehicle.cargoValueVND)}</strong>. Toàn bộ thông số vi khí hậu được kiểm soát tự động.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-black/50 backdrop-blur-md rounded-2xl px-5 py-3 border border-emerald-500/30 flex flex-col items-end shadow-inner">
                <span className="text-xs text-emerald-400 font-bold uppercase tracking-wider">GIÁ TRỊ BẢO TOÀN</span>
                <span className="text-xl md:text-2xl font-black text-emerald-400 font-mono tracking-wide">
                  100%
                </span>
                <span className="text-[10px] text-slate-400">Không có rủi ro sinh học</span>
              </div>
              <button
                onClick={() => setSelectedVehicleId('v01')}
                className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold text-xs rounded-2xl flex items-center gap-2 border border-slate-700 shadow transition-all"
              >
                <span>Xem Xe 01 (Trọng điểm)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          BANNER SỰ CỐ: ĐỎ KHI CHƯA DUYỆT -> XANH LỤC BẢO KHI ĐÃ DUYỆT
         ========================================================================= */}
      {isIncident && !isApproved && (
        <div className="bg-gradient-to-r from-red-950 via-rose-950 to-red-900 rounded-3xl p-5 md:p-6 text-white shadow-2xl border-2 border-red-500/60 animate-fadeIn">
          <div className="flex items-start md:items-center justify-between flex-wrap gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-red-500/20 text-yellow-300 flex items-center justify-center flex-shrink-0 border border-red-500/40 animate-pulse">
                <AlertTriangle className="w-7 h-7" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="bg-red-500/30 text-yellow-300 text-xs font-black px-2.5 py-0.5 rounded-full border border-red-400/40">
                    CẢNH BÁO MỨC ĐỎ
                  </span>
                  <span className="text-xs text-red-200">Ghi nhận lúc {incident.driverReport?.reportedAt || formatShortTime(liveClock)} · Báo cáo từ xe {iot.vehicleId}</span>
                  <span className="text-xs bg-red-900/60 text-red-200 px-2 py-0.5 rounded border border-red-700">📍 {currentLocation}</span>
                </div>
                <h1 className="text-lg md:text-xl font-black mt-1 text-white tracking-tight">
                  SỰ CỐ CHUỖI LẠNH: XE {iot.vehicleId} TĂNG NHIỆT ({currentTemp}°C) & TRỄ HÀNH TRÌNH (+{currentDelay}P)
                </h1>
                <p className="text-xs md:text-sm text-red-200 mt-0.5">
                  Lý do: <strong>{incidentReason}</strong> · Nguy cơ trễ giờ Cut-off {schedule.cutoffTime} chuyến bay {schedule.flightNumber}
                </p>
                {driverNote && (
                  <p className="text-xs text-yellow-300 italic mt-1 bg-black/40 px-3 py-1 rounded-lg border border-red-500/30">
                    💬 Lời nhắn tài xế: &ldquo;{driverNote}&rdquo;
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-black/50 backdrop-blur-md rounded-2xl px-5 py-3 border border-red-500/40 flex flex-col items-end shadow-inner">
                <span className="text-xs text-yellow-300 font-bold uppercase tracking-wider">TỔN THẤT DỰ BÁO</span>
                <span className="text-xl md:text-2xl font-black text-red-400 font-mono tracking-wide">
                  -{formatVND(rosaClock.financialLossVND || 44000000)}
                </span>
                <span className="text-[10px] text-red-300">Suy giảm 22% giá trị sinh học</span>
              </div>
              <button
                onClick={() => setPage('incident')}
                className="px-4 py-3 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-2xl flex items-center gap-2 shadow-lg hover:scale-105 transition-all"
              >
                <span>Xử Lý Tại Phòng Sự Cố</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BANNER XANH SAU KHI ĐÃ ĐIỀU PHỐI XONG */}
      {isIncident && isApproved && (
        <div className="bg-gradient-to-r from-emerald-950 via-teal-950 to-emerald-900 rounded-3xl p-5 md:p-6 text-white shadow-2xl border-2 border-emerald-500/70 animate-fadeIn">
          <div className="flex items-start md:items-center justify-between flex-wrap gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center flex-shrink-0 border border-emerald-500/40">
                <CheckCircle2 className="w-7 h-7 text-emerald-400" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="bg-emerald-500/30 text-emerald-300 text-xs font-black px-2.5 py-0.5 rounded-full border border-emerald-400/40">
                    ✔ ĐÃ ĐIỀU PHỐI XỬ LÝ XONG ({incident.selectedOption})
                  </span>
                  <span className="text-xs text-emerald-200">Đã phê duyệt lúc {incident.approvedAt || '14:35'}</span>
                  {incident.driverReport?.isConfirmedByDriver ? (
                    <span className="text-xs bg-emerald-800 text-white px-2.5 py-0.5 rounded-full font-bold">
                      🚚 Tài xế đã xác nhận & đang chuyển hướng
                    </span>
                  ) : (
                    <span className="text-xs bg-amber-500/20 text-amber-300 px-2.5 py-0.5 rounded-full border border-amber-500/30 font-bold">
                      ⏳ Đang truyền lệnh đến Cổng Tài Xế 3PL
                    </span>
                  )}
                </div>
                <h1 className="text-lg md:text-xl font-black mt-1 text-white tracking-tight">
                  LỆNH ĐIỀU CHUYỂN HOẠT ĐỘNG: BẢO TOÀN LÔ HOA LAN HỒ ĐIỆP
                </h1>
                <p className="text-xs md:text-sm text-emerald-200 mt-0.5">
                  Áp dụng: <strong>{incident.options.find(o => o.id === incident.selectedOption)?.title || 'PA2: Đổi chuyến bay đêm JL758 + Bù lạnh'}</strong> · Vị trí xe: <strong>{currentLocation}</strong>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-black/50 backdrop-blur-md rounded-2xl px-5 py-3 border border-emerald-500/40 flex flex-col items-end shadow-inner">
                <span className="text-xs text-emerald-300 font-bold uppercase tracking-wider">GIÁ TRỊ BẢO TOÀN</span>
                <span className="text-xl md:text-2xl font-black text-emerald-400 font-mono tracking-wide">
                  +{formatVND(incident.options.find(o => o.id === incident.selectedOption)?.preservedValueVND || 170000000)}
                </span>
                <span className="text-[10px] text-emerald-300">Bảo toàn 82-85% giá trị hợp đồng</span>
              </div>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => setIsDispatchModalOpen(true)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-lg hover:scale-105 transition-all"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Xem Lệnh Điều Chuyển</span>
                </button>
                <button
                  onClick={() => setPage('incident')}
                  className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-[11px] rounded-xl flex items-center justify-center gap-1 border border-slate-700"
                >
                  <span>Mở Phòng Sự Cố AI</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3 THẺ CHỈ SỐ THEO HÌNH 2.2 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Thẻ 1 */}
        <div className="bg-[#0b1120] rounded-2xl p-4 md:p-5 border border-slate-800 shadow-xl flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center justify-center flex-shrink-0 font-bold">
            🌸
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">THÔNG TIN LÔ HÀNG & XE</span>
            <p className="font-black text-white text-base truncate mt-0.5">{lot.lotCode}</p>
            <p className="text-xs text-slate-400 truncate mt-0.5">
              Lan Hồ Điệp ({lot.exportMarket.split('(')[0].trim()}) · <strong className="text-indigo-400">{formatVND(lot.contractValueVND)}</strong>
            </p>
          </div>
        </div>

        {/* Thẻ 2 */}
        <div className={`rounded-2xl p-4 md:p-5 border shadow-xl flex items-start gap-3.5 ${
          isApproved
            ? 'bg-emerald-950/30 border-emerald-800/80'
            : currentTemp > 15
            ? 'bg-red-950/40 border-red-800/80'
            : 'bg-[#0b1120] border-slate-800'
        }`}>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 font-bold ${
            isApproved
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
              : currentTemp > 15
              ? 'bg-red-500/20 text-red-400 border border-red-500/40 animate-pulse'
              : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
          }`}>
            <Thermometer className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ĐỒNG HỒ ĐO THÙNG XE LẠNH</span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <p className={`font-black text-xl font-mono ${
                isApproved
                  ? 'text-emerald-400'
                  : currentTemp > 15
                  ? 'text-red-400'
                  : 'text-emerald-400'
              }`}>
                {currentTemp}°C
              </p>
              {isApproved ? (
                <span className="text-xs font-bold text-emerald-300 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                  ✔ Đang bù lạnh (13-14°C)
                </span>
              ) : currentTemp > 15 ? (
                <span className="text-xs font-bold text-red-400 bg-red-950 px-2 py-0.5 rounded border border-red-800">
                  (+{(currentTemp - 14).toFixed(1)}°C)
                </span>
              ) : null}
            </div>
            <p className="text-xs text-slate-400 truncate mt-0.5">
              Dải an toàn: 13-15°C · Độ ẩm: <strong className="text-white">{iot.humidityCurrent}%</strong>
            </p>
          </div>
        </div>

        {/* Thẻ 3 */}
        <div className={`rounded-2xl p-4 md:p-5 border shadow-xl flex items-start gap-3.5 ${
          isApproved
            ? 'bg-emerald-950/30 border-emerald-800/80'
            : rosaClock.financialLossVND > 0
            ? 'bg-amber-950/30 border-amber-800/80'
            : 'bg-[#0b1120] border-slate-800'
        }`}>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 font-bold ${
            isApproved
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
              : rosaClock.financialLossVND > 0
              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
              : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
          }`}>
            <Activity className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">SINH HỌC ROSA CLOCK</span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <p className={`font-black text-xl font-mono ${
                isApproved
                  ? 'text-emerald-400'
                  : rosaClock.financialLossVND > 0
                  ? 'text-amber-400'
                  : 'text-emerald-400'
              }`}>
                {isApproved
                  ? 'Bảo toàn 85% tuổi thọ'
                  : rosaClock.financialLossVND > 0
                  ? '-22% tuổi thọ'
                  : 'Tuổi thọ đạt 98%'}
              </p>
            </div>
            <p className="text-xs text-slate-400 truncate mt-0.5">
              {isApproved
                ? 'Đã khống chế suy kiệt tế bào thành công'
                : rosaClock.financialLossVND > 0
                ? 'Nguy cơ hoa bung nở trước hạn khi giao'
                : 'Độ nở ổn định ở chuẩn BSI Level 2'}
            </p>
          </div>
        </div>
      </div>

      {/* MA TRẬN RA QUYẾT ĐỊNH KINH TẾ (AI ENGINE ĐỀ XUẤT) - Chỉ hiện khi có sự cố và chưa duyệt */}
      {isIncident && !isApproved && (
        <div className="bg-[#0b1120] rounded-3xl border-2 border-slate-700 shadow-2xl overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="p-5 md:p-6 bg-[#070b14] border-b border-slate-800 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center border border-purple-400/30">
                <Zap className="w-5 h-5 text-yellow-300" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-black text-base md:text-lg text-white tracking-wide">
                    MA TRẬN RA QUYẾT ĐỊNH KINH TẾ (AI ENGINE ĐỀ XUẤT)
                  </h2>
                  <span className="text-[10px] bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded-full font-bold border border-cyan-400/30">
                    TÍNH TOÁN THEO THỜI GIAN THỰC
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Lượng hóa rủi ro thành tiền mặt VNĐ và xếp hạng phương án bảo toàn giá trị cao nhất
                </p>
              </div>
            </div>
            <span className="text-xs font-mono text-emerald-400 bg-emerald-950/80 px-3 py-1.5 rounded-xl border border-emerald-700">
              ⚡ Thuật toán Q₁₀ Biokinetics: <strong>Động lực học phản ứng</strong>
            </span>
          </div>

          {/* 3 Columns side-by-side using dynamic incident.options */}
          <div className="p-5 md:p-6 grid grid-cols-1 md:grid-cols-3 gap-5 bg-[#090e1c]">
            {(incident?.options || BASE_OPTIONS).map((opt) => {
              const isSelected = incident.selectedOption === opt.id;
              const isBest = opt.id === 'PA2' || opt.isAiRecommended;

              return (
                <div
                  key={opt.id}
                  className={`rounded-2xl p-5 border flex flex-col justify-between transition-all relative ${
                    isSelected
                      ? 'bg-gradient-to-b from-emerald-950/80 to-[#0c1a26] border-2 border-emerald-400 shadow-2xl ring-2 ring-emerald-500/30'
                      : isBest
                      ? 'bg-gradient-to-b from-emerald-950/40 to-[#0c1a26] border-2 border-emerald-500/70 shadow-xl'
                      : 'bg-[#0e1628] border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {isBest && !isSelected && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-[10px] font-black px-3.5 py-0.5 rounded-full shadow-lg uppercase tracking-wide flex items-center gap-1 border border-emerald-400">
                      <Sparkles className="w-3.5 h-3.5" /> AI ĐỀ XUẤT TỐI ƯU
                    </div>
                  )}

                  {isSelected && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-500 text-white text-[10px] font-black px-3.5 py-0.5 rounded-full shadow-lg uppercase tracking-wide flex items-center gap-1 border border-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" /> ✔ ĐÃ ĐƯỢC DUYỆT ÁP DỤNG
                    </div>
                  )}

                  <div>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                      opt.id === 'PA1'
                        ? 'text-red-400 bg-red-950/80 border-red-800'
                        : opt.id === 'PA2'
                        ? 'text-emerald-300 bg-emerald-900/80 border-emerald-600'
                        : 'text-amber-400 bg-amber-950/80 border-amber-800'
                    }`}>
                      {opt.title}
                    </span>
                    <p className="text-xs text-slate-300 mt-3 leading-relaxed">
                      {opt.actionSummary}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-800 space-y-2 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Chi phí xử lý:</span>
                      <span className="font-bold text-red-400 text-sm font-mono">{formatVND(opt.additionalCostVND)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className={isBest || isSelected ? 'text-emerald-300 font-bold' : 'text-slate-400'}>
                        Giá trị bảo toàn:
                      </span>
                      <span className={`font-black text-base font-mono ${
                        isBest || isSelected ? 'text-emerald-400 text-lg' : 'text-white'
                      }`}>
                        {formatVND(opt.preservedValueVND)}
                      </span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mt-1">
                      <div
                        className={`h-full ${
                          opt.id === 'PA1' ? 'bg-red-500' : opt.id === 'PA2' ? 'bg-emerald-500' : 'bg-amber-500'
                        }`}
                        style={{ width: `${Math.min(100, Math.round((opt.preservedValueVND / lot.contractValueVND) * 100))}%` }}
                      />
                    </div>
                    <p className={`text-[10px] text-right ${isBest || isSelected ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>
                      {opt.id === 'PA1'
                        ? 'Chỉ bảo toàn 42% giá trị'
                        : opt.id === 'PA2'
                        ? 'Bảo toàn 82 - 85% giá trị hợp đồng'
                        : 'Thu hồi 65% vốn tiền mặt'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Action Footer */}
          <div className="p-4 md:p-5 bg-[#070b14] border-t border-slate-800 flex items-center justify-between flex-wrap gap-4">
            <p className="text-xs text-slate-400 italic">
              * Thuật toán tối ưu hóa đa mục tiêu: Q10 Biokinetics × Chi phí phát sinh × Hạn ngạch hàng không Cut-off.
            </p>

            <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap">
              <button
                onClick={() => setPage('incident')}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs md:text-sm font-bold transition-all shadow"
              >
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span>Mở Phòng Sự Cố AI (Chi Tiết)</span>
              </button>

              {isApproved ? (
                <button
                  onClick={() => setIsDispatchModalOpen(true)}
                  className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs md:text-sm font-black transition-all shadow-xl shadow-emerald-600/30 hover:scale-[1.02]"
                >
                  <CheckCircle2 className="w-5 h-5 text-white" />
                  <span>XEM LỆNH ĐIỀU CHUYỂN ĐÃ DUYỆT ({incident.selectedOption})</span>
                </button>
              ) : (
                <button
                  onClick={handleApprovePA2}
                  disabled={!canApprove}
                  className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs md:text-sm font-black transition-all shadow-xl shadow-emerald-600/30 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02]"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>PHÊ DUYỆT PHƯƠNG ÁN 2 (MỘT CHẠM)</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Grid: Interactive Map & Rosa Clock */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RouteMap
          locationName={currentLocation}
          hasIncident={isIncident}
          isApproved={isApproved}
          approvedOption={incident.selectedOption || undefined}
          checkpoints={checkpoints}
          activeCheckpoint={activeCheckpoint}
        />

        <RosaClockDial
          remainingPct={rosaClock.remainingLifePct}
          agingRate={isApproved ? 1.0 : rosaClock.agingRateMultiplier}
          financialLoss={rosaClock.financialLossVND}
          q10={rosaClock.q10Factor}
          isApproved={isApproved}
          approvedOption={incident.selectedOption || undefined}
        />
      </div>

      {/* Temperature Telemetry History AreaChart */}
      <div className="bg-[#0b1120] rounded-3xl border border-slate-800 p-5 md:p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/20 font-bold">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-black text-white text-sm">Biểu Đồ Nhiệt Độ Thùng Xe Lạnh Toàn Trình</h3>
              <p className="text-[11px] text-slate-400">Giám sát vi khí hậu thời gian thực đến {formatShortTime(liveClock)} (Cập nhật liên tục)</p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="flex items-center gap-1.5"><span className="w-3 h-1 bg-emerald-400 rounded" /> Ngưỡng an toàn (13-15°C)</span>
            <span className="flex items-center gap-1.5">
              <span className={`w-3 h-1 ${isApproved ? 'bg-emerald-400' : (isIncident ? 'bg-red-400' : 'bg-cyan-400')} rounded`} />
              {isApproved ? 'Nhiệt độ đã hạ về dải an toàn' : 'Nhiệt độ thực tế'}
            </span>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="chartTempGrad" x1="0%" y1="0%" x2="0%" y2="1">
                <stop offset="5%" stopColor={isApproved ? '#10B981' : (isIncident ? '#EF4444' : '#06B6D4')} stopOpacity={0.4} />
                <stop offset="95%" stopColor={isApproved ? '#10B981' : (isIncident ? '#EF4444' : '#06B6D4')} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748B' }} />
            <YAxis domain={[10, 26]} tick={{ fontSize: 11, fill: '#64748B' }} unit="°C" />
            <Tooltip contentStyle={{ backgroundColor: '#070b14', borderColor: '#334155', borderRadius: '12px', color: '#fff' }} formatter={(v: unknown) => [`${v}°C`, 'Nhiệt độ']} />
            <ReferenceLine y={15} stroke="#10B981" strokeDasharray="4 2" label={{ value: 'Max 15°C', position: 'right', fontSize: 10, fill: '#10B981' }} />
            <ReferenceLine y={13} stroke="#10B981" strokeDasharray="4 2" label={{ value: 'Min 13°C', position: 'right', fontSize: 10, fill: '#10B981' }} />
            <Area
              type="monotone" dataKey="temp"
              stroke={isApproved ? '#10B981' : (isIncident ? '#EF4444' : '#06B6D4')}
              fill="url(#chartTempGrad)"
              strokeWidth={3}
              dot={{ fill: isApproved ? '#10B981' : (isIncident ? '#EF4444' : '#06B6D4'), r: 4 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* BẢNG LẬP LỊCH NGƯỢC TƯƠNG TÁC HEURISTIC (BACKWARD LOGISTICS SCHEDULER) */}
      <div className="bg-[#0b1120] rounded-3xl border border-slate-800 p-5 md:p-6 shadow-xl space-y-4">
        {/* Header & Controls */}
        <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-white text-base">Bảng Lập Lịch Ngược Heuristic (Interactive Backward Scheduler)</h3>
              <p className="text-xs text-slate-400">
                Thu thập giờ bay thực tế &bull; Tính lùi chính xác giờ cắt cành tối ưu tại Trại Mát
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowConfigPanel(!showConfigPanel)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
                showConfigPanel
                  ? 'bg-indigo-600 text-white border-indigo-500'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{showConfigPanel ? 'Đóng Tham Số' : 'Tùy Chỉnh Tham Số (Sliders)'}</span>
            </button>
          </div>
        </div>

        {/* Thông báo áp dụng lịch Toast */}
        {schedulerSavedToast && (
          <div className="bg-emerald-950/90 border border-emerald-500 text-emerald-200 px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-between animate-fadeIn">
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400" />
              {schedulerSavedToast}
            </span>
            <button onClick={() => setSchedulerSavedToast(null)} className="text-slate-400 hover:text-white text-xs">✕</button>
          </div>
        )}

        {/* 1. Bộ Chọn Chuyến Bay Thực Tế (Live Flight Selector) */}
        <div>
          <div className="flex items-center justify-between text-xs font-bold text-slate-300 mb-2">
            <span className="flex items-center gap-1.5 text-cyan-400">
              <Plane className="w-4 h-4" />
              Chọn Chuyến Bay Xuất Khẩu Tại Tân Sơn Nhất (SGN Air Cargo):
            </span>
            <span className="text-[11px] text-slate-400">Giờ bay cất cánh (STD): <strong className="text-white font-mono">{flightDeparture}</strong></span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {FLIGHT_OPTIONS.map((flight) => {
              const isSelected = selectedFlightNumber === flight.flightNumber;
              return (
                <button
                  key={flight.flightNumber}
                  type="button"
                  onClick={() => {
                    setSelectedFlightNumber(flight.flightNumber);
                    setFlightDeparture(flight.departureTime);
                    setAirportBuffer(flight.defaultCutoffHours);
                  }}
                  className={`p-3 rounded-2xl border text-left transition-all relative overflow-hidden ${
                    isSelected
                      ? 'bg-indigo-950/50 border-indigo-500 text-indigo-200 shadow-lg ring-1 ring-indigo-500/50'
                      : 'bg-[#070b14] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between font-black font-mono text-sm">
                    <span className="text-white">{flight.flightNumber}</span>
                    <span className="text-xs text-cyan-400 font-bold">{flight.departureTime}</span>
                  </div>
                  <div className="text-[10px] text-slate-300 font-medium truncate mt-0.5">{flight.route}</div>
                  <div className="text-[9px] text-slate-500 truncate mt-0.5">{flight.airline}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Bảng Tham Số Điều Chỉnh (Interactive Parameter Sliders) */}
        {showConfigPanel && (
          <div className="bg-[#070b14] rounded-2xl p-4 border border-slate-800 space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
                Cấu Hình Đệm An Toàn Chuỗi Lạnh Tuyến QL20:
              </span>
              <button
                type="button"
                onClick={() => {
                  setTransitHours(6.0);
                  setPassRiskBuffer(90);
                  setPrecoolingHours(2.0);
                  setPackagingHours(1.0);
                  setAirportBuffer(3.0);
                }}
                className="text-[11px] text-slate-400 hover:text-cyan-400 underline"
              >
                Đặt lại mặc định
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              {/* Slider 1: Thời gian vận chuyển QL20 */}
              <div className="space-y-1.5">
                <div className="flex justify-between font-medium">
                  <span className="text-slate-400">Thời gian chạy xe QL20:</span>
                  <span className="font-bold text-white font-mono">{transitHours} giờ</span>
                </div>
                <input
                  type="range"
                  min="4.5"
                  max="8.5"
                  step="0.5"
                  value={transitHours}
                  onChange={(e) => setTransitHours(Number(e.target.value))}
                  className="w-full accent-cyan-500"
                />
              </div>

              {/* Slider 2: Đệm kẹt đèo Bảo Lộc */}
              <div className="space-y-1.5">
                <div className="flex justify-between font-medium">
                  <span className="text-slate-400">Đệm rủi ro đèo Bảo Lộc:</span>
                  <span className="font-bold text-amber-400 font-mono">+{passRiskBuffer} phút</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="180"
                  step="15"
                  value={passRiskBuffer}
                  onChange={(e) => setPassRiskBuffer(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              {/* Slider 3: Tiền làm lạnh Pre-cooling */}
              <div className="space-y-1.5">
                <div className="flex justify-between font-medium">
                  <span className="text-slate-400">Thời gian sơ lạnh Pre-cooling:</span>
                  <span className="font-bold text-blue-400 font-mono">{precoolingHours} giờ</span>
                </div>
                <input
                  type="range"
                  min="1.0"
                  max="4.0"
                  step="0.5"
                  value={precoolingHours}
                  onChange={(e) => setPrecoolingHours(Number(e.target.value))}
                  className="w-full accent-blue-500"
                />
              </div>

              {/* Slider 4: Đóng gói niêm phong */}
              <div className="space-y-1.5">
                <div className="flex justify-between font-medium">
                  <span className="text-slate-400">Thời gian đóng gói niêm phong:</span>
                  <span className="font-bold text-purple-400 font-mono">{packagingHours} giờ</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="2.5"
                  step="0.5"
                  value={packagingHours}
                  onChange={(e) => setPackagingHours(Number(e.target.value))}
                  className="w-full accent-purple-500"
                />
              </div>

              {/* Slider 5: Đệm tiếp nhận kho TCS */}
              <div className="space-y-1.5">
                <div className="flex justify-between font-medium">
                  <span className="text-slate-400">Cut-off trước giờ bay (TCS):</span>
                  <span className="font-bold text-emerald-400 font-mono">{airportBuffer} giờ</span>
                </div>
                <input
                  type="range"
                  min="2.0"
                  max="5.0"
                  step="0.5"
                  value={airportBuffer}
                  onChange={(e) => setAirportBuffer(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* 3. Kết Quả Tính Toán Lùi 5 Giai Đoạn (Calculated 5-Step Phase Cards) */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
          {/* Bước 1: Giờ cắt hoa */}
          <div className="p-3.5 rounded-2xl border border-emerald-800/80 bg-emerald-950/40 text-emerald-300 flex flex-col justify-between relative shadow-lg">
            <span className="text-[9px] font-black uppercase tracking-wider bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-500/30 self-center">
              Bước 1: Giờ Vàng Cắt Hoa
            </span>
            <p className="text-2xl font-black font-mono my-2 text-white">{computedSchedule.harvestTime}</p>
            <p className="text-[10px] text-emerald-200">Tại vườn Trại Mát (16-18°C mát mẻ)</p>
          </div>

          {/* Bước 2: Sơ lạnh Pre-cooling */}
          <div className="p-3.5 rounded-2xl border border-blue-800/80 bg-blue-950/40 text-blue-300 flex flex-col justify-between relative shadow-lg">
            <span className="text-[9px] font-black uppercase tracking-wider bg-blue-500/20 px-2 py-0.5 rounded-full border border-blue-500/30 self-center">
              Bước 2: Sơ Lạnh Pre-Cooling
            </span>
            <p className="text-2xl font-black font-mono my-2 text-white">{computedSchedule.precoolingStart}</p>
            <p className="text-[10px] text-blue-200">{precoolingHours}h hạ nhiệt về 14°C tiêu chuẩn</p>
          </div>

          {/* Bước 3: Xe 3PL nhận hàng */}
          <div className="p-3.5 rounded-2xl border border-purple-800/80 bg-purple-950/40 text-purple-300 flex flex-col justify-between relative shadow-lg">
            <span className="text-[9px] font-black uppercase tracking-wider bg-purple-500/20 px-2 py-0.5 rounded-full border border-purple-500/30 self-center">
              Bước 3: Xe Xuất Bến QL20
            </span>
            <p className="text-2xl font-black font-mono my-2 text-white">{computedSchedule.departureFromFarm}</p>
            <p className="text-[10px] text-purple-200">Bốc xếp Zero-Wait niêm phong lạnh</p>
          </div>

          {/* Bước 4: Giờ Cut-off Sân Bay */}
          <div className="p-3.5 rounded-2xl border border-amber-800/80 bg-amber-950/40 text-amber-300 flex flex-col justify-between relative shadow-lg">
            <span className="text-[9px] font-black uppercase tracking-wider bg-amber-500/20 px-2 py-0.5 rounded-full border border-amber-500/30 self-center">
              Bước 4: Cut-Off Kho TCS
            </span>
            <p className="text-2xl font-black font-mono my-2 text-white">{computedSchedule.cutoffTime}</p>
            <p className="text-[10px] text-amber-200">Đã cộng +{passRiskBuffer}p đệm đèo Bảo Lộc</p>
          </div>

          {/* Bước 5: Cất cánh */}
          <div className="p-3.5 rounded-2xl border border-indigo-800/80 bg-indigo-950/40 text-indigo-300 flex flex-col justify-between relative shadow-lg">
            <span className="text-[9px] font-black uppercase tracking-wider bg-indigo-500/20 px-2 py-0.5 rounded-full border border-indigo-500/30 self-center">
              Bước 5: Cất Cánh Máy Bay
            </span>
            <p className="text-2xl font-black font-mono my-2 text-white">{flightDeparture}</p>
            <p className="text-[10px] text-indigo-200">Chuyến {selectedFlightNumber} đi quốc tế</p>
          </div>
        </div>

        {/* Nút Áp Dụng Lịch Thu Hoạch Lên Hệ Thống */}
        <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-slate-800 text-xs">
          <span className="text-slate-400">
            Khuyến nghị kỹ thuật: Giờ cắt cành tối ưu tính toán được là <strong className="text-emerald-400 font-mono">{computedSchedule.harvestTime}</strong> (đảm bảo hoa tươi lâu nhất).
          </span>
          <button
            type="button"
            onClick={() => {
              setSchedulerSavedToast(`✔ Đã cập nhật lịch thu hoạch: Giờ cắt cành ${computedSchedule.harvestTime} & xuất bến ${computedSchedule.departureFromFarm} cho chuyến ${selectedFlightNumber}`);
              setTimeout(() => setSchedulerSavedToast(null), 3500);
            }}
            className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl shadow-md flex items-center gap-1.5 active:scale-95 transition-all"
          >
            <Check className="w-4 h-4" />
            <span>Áp Dụng Lịch Thu Hoạch Này Sang Lô Hoa</span>
          </button>
        </div>
      </div>

      {/* Modals */}
      <DispatchOrderModal
        isOpen={isDispatchModalOpen}
        onClose={() => setIsDispatchModalOpen(false)}
        approvedOption={incident.selectedOption || 'PA2'}
        approvedBy={currentUser.name}
        approvedAt={incident.approvedAt || new Date().toLocaleTimeString('vi-VN')}
      />
    </div>
  );
}
