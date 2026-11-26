'use client';
import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { formatVND } from '@/lib/mockData';
import DispatchOrderModal from './DispatchOrderModal';
import {
  Thermometer, MapPin, Clock, AlertTriangle, CheckCircle2,
  Navigation, Zap, ArrowRight, ShieldCheck,
  Sparkles, ChevronRight, Activity, Radio, Cpu, RefreshCw
} from 'lucide-react';
import {
  XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine,
  ResponsiveContainer, Area, AreaChart
} from 'recharts';

function RouteMap({
  locationName,
  hasIncident,
  speed,
  isApproved,
  approvedOption
}: {
  locationName: string;
  hasIncident: boolean;
  speed: number;
  isApproved?: boolean;
  approvedOption?: string;
}) {
  const waypoints = [
    { x: 45, y: 35, label: 'Đà Lạt (Trại Mát)', sub: 'Cao độ 1,500m', type: 'start' },
    { x: 80, y: 75, label: 'Đèo Prenn', sub: 'Km 230', type: 'pass' },
    { x: 130, y: 130, label: 'Di Linh', sub: 'Km 150 QL20', type: 'town' },
    { x: 195, y: 190, label: 'Đèo Bảo Lộc', sub: '⚠️ Nút nghẽn Km 112', type: 'risk' },
    { x: 260, y: 240, label: 'Madaguôi', sub: 'Km 68', type: 'town' },
    { x: 330, y: 285, label: 'Nút Dầu Giây', sub: 'Cao tốc', type: 'junction' },
    { x: 400, y: 295, label: 'Long Thành', sub: 'TP.HCM', type: 'junction' },
    { x: 455, y: 270, label: 'Sân bay TSN', sub: 'Cut-off 20:00', type: 'end' },
  ];

  const truckX = hasIncident ? 195 : 260;
  const truckY = hasIncident ? 190 : 240;

  return (
    <div className="relative bg-[#0b1120] text-white rounded-3xl border border-slate-800 shadow-2xl overflow-hidden flex flex-col justify-between">
      {/* Header */}
      <div className="p-4 md:p-5 border-b border-slate-800/80 flex items-center justify-between flex-wrap gap-2 bg-[#0d1527]/60">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center border border-cyan-500/20 shadow-inner">
            <Navigation className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-black text-white text-sm tracking-wide">Bản Đồ Hành Trình Đà Lạt – TSN</h3>
            <p className="text-[11px] text-slate-400">Định vị GPS Xe Lạnh 3PL Tuyến QL20 (280 km)</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] bg-slate-800/90 text-cyan-300 px-3 py-1 rounded-full border border-slate-700 font-mono font-bold">
            Vận tốc: {speed} km/h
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
                : 'Sự Cố Kẹt Đèo Bảo Lộc'
              : 'Hành Trình Thông Suốt'}
          </span>
        </div>
      </div>

      {/* SVG Map */}
      <div className="relative p-2 md:p-4">
        <svg viewBox="0 0 500 320" className="w-full h-64 md:h-76 drop-shadow-lg" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="routeGradientDark" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="45%" stopColor={hasIncident && !isApproved ? '#EF4444' : '#10B981'} />
              <stop offset="100%" stopColor="#818CF8" />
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

          {/* Route path glow */}
          <polyline
            points={waypoints.map(w => `${w.x},${w.y}`).join(' ')}
            fill="none"
            stroke="url(#routeGradientDark)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="filter drop-shadow-[0_0_8px_rgba(6,182,212,0.4)]"
          />

          {/* Pulsing incident beacon at Bao Loc */}
          {hasIncident && (
            <g transform="translate(195, 190)">
              <circle cx="0" cy="0" r="30" fill="url(#radarDarkGlow)">
                <animate attributeName="r" values="10;36;10" dur="2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.9;0;0.9" dur="2s" repeatCount="indefinite" />
              </circle>
              <circle cx="0" cy="0" r="14" fill={isApproved ? '#10B981' : '#EF4444'} opacity="0.5" />
            </g>
          )}

          {/* Waypoints */}
          {waypoints.map((wp, i) => {
            const isRisk = wp.type === 'risk';
            const isStart = wp.type === 'start';
            const isEnd = wp.type === 'end';
            return (
              <g key={i}>
                <circle
                  cx={wp.x} cy={wp.y} r={isRisk ? 7 : 5}
                  fill={isStart ? '#10B981' : isEnd ? '#818CF8' : isRisk ? (hasIncident ? (isApproved ? '#10B981' : '#EF4444') : '#F59E0B') : '#38BDF8'}
                  stroke="#0b1120" strokeWidth="2"
                />
                <text
                  x={wp.x} y={wp.y - 10}
                  textAnchor="middle"
                  fontSize="9.5"
                  fill="#F1F5F9"
                  fontWeight={isRisk || isEnd || isStart ? 'bold' : 'normal'}
                >
                  {wp.label}
                </text>
                <text x={wp.x} y={wp.y + 13} textAnchor="middle" fontSize="7.5" fill="#64748B">
                  {wp.sub}
                </text>
              </g>
            );
          })}

          {/* Truck vehicle icon */}
          <g transform={`translate(${truckX - 14}, ${truckY - 26})`} className="filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
            <rect
              width="28" height="18" rx="5"
              fill={hasIncident ? (isApproved ? '#059669' : '#DC2626') : '#2563EB'}
              stroke="#FFFFFF" strokeWidth="1.5"
            />
            <text x="14" y="13" textAnchor="middle" fontSize="10" fill="white">🚚</text>
          </g>
        </svg>

        {/* Bottom bar */}
        <div className="mt-2 bg-[#080d19]/90 rounded-2xl p-3 border border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <MapPin className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>Vị trí xe: <strong className="text-white">{locationName}</strong></span>
          </div>
          <span className="text-[11px] font-mono text-cyan-400 hidden sm:inline">GPS Lock: 12 Satellites</span>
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
    setPage
  } = useApp();

  const [isDispatchModalOpen, setIsDispatchModalOpen] = useState(false);

  if (!currentUser) return null;

  const isIncident = scenario === 'TC02' || incident.isActive;
  const isApproved = !!incident.selectedOption;
  const canApprove = currentUser.role === 'ADMIN';

  const currentTemp = incident.driverReport?.tempCurrent ?? (isIncident ? (isApproved ? 13.5 : incident.tempSpike ?? 22.5) : iot.tempCurrent);
  const currentLocation = incident.driverReport?.location || (isIncident ? incident.incidentLocation || 'Km 112, Đèo Bảo Lộc' : iot.locationName);
  const currentDelay = incident.driverReport?.delayMinutes ?? (isIncident ? incident.delayMinutes ?? 45 : 0);
  const incidentReason = incident.driverReport?.reason || 'Trục trặc lốc máy nén lạnh thùng xe';
  const driverNote = incident.driverReport?.driverNote;

  const handleApprovePA2 = () => {
    approveIncident('PA2');
    setIsDispatchModalOpen(true);
  };

  // Temperature chart data incorporating recovery cooling if approved
  const chartData = isApproved
    ? [...rosaClock.tempHistory, { time: '14:45', temp: 15.2 }, { time: '15:00', temp: 13.5 }]
    : rosaClock.tempHistory;

  return (
    <div className="max-w-screen-2xl mx-auto px-4 md:px-6 py-6 space-y-6">
      {/* Operations Header */}
      <div className="bg-[#0b1120] border border-slate-800 rounded-3xl p-5 md:p-6 flex items-center justify-between flex-wrap gap-4 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-white p-1.5 shadow-md flex items-center justify-center flex-shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="RosaSync" className="w-full h-full object-contain" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-white font-extrabold text-base md:text-lg">Trung Tâm Điều Hành Chuỗi Lạnh</h2>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 font-bold px-2 py-0.5 rounded-full border border-emerald-500/20">
                IoT TELEMETRY ACTIVE
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Hành trình giám sát: HTX Hoa Đà Lạt (Trại Mát) → Cảng hàng không Quốc tế Tân Sơn Nhất (SGN)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setScenario(scenario === 'TC02' ? 'TC01' : 'TC02')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border flex items-center gap-2 ${
              scenario === 'TC02'
                ? isApproved
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-md'
                  : 'bg-red-500/20 text-red-300 border-red-500/50 shadow-md'
                : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-600'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${
              scenario === 'TC02'
                ? isApproved
                  ? 'bg-emerald-400'
                  : 'bg-red-400 animate-ping'
                : 'bg-emerald-400'
            }`} />
            <span>
              {scenario === 'TC02'
                ? isApproved
                  ? `Sự cố đã xử lý xong (${incident.selectedOption})`
                  : 'Đang bật: Kịch bản Sự cố đèo (Hình 2.2)'
                : 'Giả lập tình huống sự cố'}
            </span>
          </button>
        </div>
      </div>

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
                  <span className="text-xs text-red-200">Ghi nhận lúc 14:30 · Cảm biến IoT xe {iot.vehicleId}</span>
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
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">CẢM BIẾN IOT THÙNG XE</span>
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

      {/* MA TRẬN RA QUYẾT ĐỊNH KINH TẾ (AI ENGINE ĐỀ XUẤT) - HÌNH 2.2 */}
      {isIncident && (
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
            {incident.options.map((opt) => {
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
          speed={isApproved ? 55 : (isIncident ? 0 : iot.vehicleSpeed)}
          isApproved={isApproved}
          approvedOption={incident.selectedOption || undefined}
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
              <p className="text-[11px] text-slate-400">Giám sát vi khí hậu thời gian thực từ Đà Lạt xuống TP.HCM</p>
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

      {/* Backward Scheduling Timeline (Bottom) */}
      <div className="bg-[#0b1120] rounded-3xl border border-slate-800 p-5 md:p-6 shadow-xl">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-5 h-5 text-indigo-400" />
          <h3 className="font-black text-white text-sm">Bảng Lập Lịch Ngược Heuristic (Backward Timeline)</h3>
          <span className="text-xs text-slate-400 ml-auto hidden sm:inline">
            {isApproved ? 'Đã điều chuyển sang chuyến bay JL758 (Cut-off 23:30)' : 'Tính lùi từ giờ bay JL752 (23:00)'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
          {[
            { step: '1. Khung giờ vàng cắt hoa', time: '06:30', note: 'Tại vườn Trại Mát', color: 'border-emerald-800/80 bg-emerald-950/40 text-emerald-300' },
            { step: '2. Sơ lạnh Pre-cooling', time: '08:00', note: '2h hạ nhiệt về 14°C', color: 'border-blue-800/80 bg-blue-950/40 text-blue-300' },
            { step: '3. Xe 3PL nhận hàng', time: '10:30', note: 'Bốc xếp Zero-Wait', color: 'border-purple-800/80 bg-purple-950/40 text-purple-300' },
            {
              step: isApproved ? '4. Cut-off Chuyến Đêm (JL758)' : '4. Giờ Cut-off TSN (JL752)',
              time: isApproved ? '23:30' : '20:00',
              note: isApproved ? '✔ Kịp Cut-off sau điều chuyển' : '+90p buffer kẹt đèo',
              color: isApproved ? 'border-emerald-800/80 bg-emerald-950/40 text-emerald-300' : 'border-amber-800/80 bg-amber-950/40 text-amber-300'
            },
            {
              step: isApproved ? '5. Cất cánh JL758' : '5. Cất cánh JL752',
              time: isApproved ? '01:15' : '23:00',
              note: 'Bay đi Tokyo Narita',
              color: 'border-indigo-800/80 bg-indigo-950/40 text-indigo-300'
            },
          ].map((item, idx) => (
            <div key={idx} className={`p-3.5 rounded-2xl border ${item.color} flex flex-col justify-between`}>
              <p className="text-[10px] font-bold uppercase tracking-wider opacity-75">{item.step}</p>
              <p className="text-xl font-black font-mono my-1">{item.time}</p>
              <p className="text-[10px] opacity-75">{item.note}</p>
            </div>
          ))}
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
