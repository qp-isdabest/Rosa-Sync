'use client';
import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  QrCode, MapPin, Thermometer, CheckCircle2, Package, Truck,
  Info, ShieldCheck, Lock, AlertTriangle, Send,
  Clock, Navigation, ShieldAlert, Check, RotateCcw, AlertCircle, Activity
} from 'lucide-react';

function QRDisplaySmall({ value }: { value: string }) {
  return (
    <div className="bg-white p-3 rounded-2xl border border-slate-300 inline-flex flex-col items-center gap-1.5 shadow-md">
      <svg width="100" height="100" viewBox="0 0 120 120">
        <rect width="120" height="120" fill="white" />
        <rect x="8" y="8" width="30" height="30" fill="black" rx="2" />
        <rect x="12" y="12" width="22" height="22" fill="white" rx="1" />
        <rect x="16" y="16" width="14" height="14" fill="black" rx="1" />
        <rect x="82" y="8" width="30" height="30" fill="black" rx="2" />
        <rect x="86" y="12" width="22" height="22" fill="white" rx="1" />
        <rect x="90" y="16" width="14" height="14" fill="black" rx="1" />
        <rect x="8" y="82" width="30" height="30" fill="black" rx="2" />
        <rect x="12" y="86" width="22" height="22" fill="white" rx="1" />
        <rect x="16" y="90" width="14" height="14" fill="black" rx="1" />
        {[0, 1, 0, 1, 1, 0, 1].map((v, i) => v ? <rect key={i} x={46 + i * 7} y={8} width="5" height="5" fill="black" /> : null)}
        {[1, 0, 0, 1, 0, 1, 0, 1, 0, 1].map((v, i) => v ? <rect key={i} x={8 + i * 11} y={48} width="8" height="5" fill="black" /> : null)}
      </svg>
      <span className="text-[11px] font-mono font-bold text-slate-900">{value}</span>
    </div>
  );
}

export default function GuestPortal() {
  const {
    currentUser,
    lot,
    iot,
    incident,
    scenario,
    reportDriverIncident,
    confirmDriverOrder,
    resetIncident,
    updateContainerClimate,
    checkpoints,
    activeCheckpoint,
    checkInCheckpoint,
    fleet,
    selectedVehicleId,
    setSelectedVehicleId,
    activeVehicle
  } = useApp();

  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [driverLocation, setDriverLocation] = useState('Km 112, Đèo Bảo Lộc — Điểm sạt lở');
  const [driverTemp, setDriverTemp] = useState<number>(22.5);
  const [driverDelay, setDriverDelay] = useState<number>(45);
  const [driverReason, setDriverReason] = useState('Trục trặc lốc máy nén lạnh thùng xe + Kẹt xe sạt lở đèo Bảo Lộc');
  const [driverNote, setDriverNote] = useState(
    'Xe bị tắc cứng trên đèo Bảo Lộc do sạt lở, máy lạnh gặp sự cố báo lỗi quá nhiệt 22.5°C, nguy cơ trễ Cut-off 20:00. Xin Giám đốc chỉ đạo khẩn cấp!'
  );
  const [isSending, setIsSending] = useState(false);
  const [hasConfirmed, setHasConfirmed] = useState(false);

  // Điều chỉnh nhiệt độ & độ ẩm thùng xe trực tiếp từ tài xế
  const [editTemp, setEditTemp] = useState<number>(iot.tempCurrent);
  const [editHumidity, setEditHumidity] = useState<number>(iot.humidityCurrent);
  const [isSavedClimate, setIsSavedClimate] = useState<boolean>(false);
  const [isConfirmClimateModalOpen, setIsConfirmClimateModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  React.useEffect(() => {
    setEditTemp(iot.tempCurrent);
    setEditHumidity(iot.humidityCurrent);
  }, [iot.tempCurrent, iot.humidityCurrent]);

  const handleConfirmSaveClimate = async () => {
    await updateContainerClimate(Number(editTemp), Number(editHumidity), selectedVehicleId);
    setIsSavedClimate(true);
    setIsConfirmClimateModalOpen(false);
    setToastMessage(`Đã cập nhật thùng xe ${activeVehicle.plateNumber}: ${editTemp}°C / ${editHumidity}%`);
    setTimeout(() => {
      setIsSavedClimate(false);
      setToastMessage(null);
    }, 3500);
  };

  const handleRevertStandard = async () => {
    setEditTemp(14.0);
    setEditHumidity(88);
    await updateContainerClimate(14.0, 88, selectedVehicleId);
    setToastMessage(`Đã hoàn tác về nhiệt độ chuẩn 14.0°C / 88% cho xe ${activeVehicle.plateNumber}`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  if (!currentUser) return null;

  const isV01 = selectedVehicleId === 'v01';
  const isIncident = isV01 && incident.isActive;
  const isApproved = isV01 && !!incident.selectedOption;

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    try {
      await reportDriverIncident({
        location: driverLocation,
        tempCurrent: Number(driverTemp),
        delayMinutes: Number(driverDelay),
        reason: driverReason,
        driverNote: driverNote
      });
      setIsReportModalOpen(false);
    } catch (err) {
      console.error('Error reporting incident:', err);
    } finally {
      setIsSending(false);
    }
  };

  const handleConfirmOrder = () => {
    confirmDriverOrder();
    setHasConfirmed(true);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      {/* Bộ Chọn Ca Trực Tài Xế & Xe Vận Tải (Multi-Fleet Driver Portal) */}
      <div className="bg-[#0b1120] border border-slate-800 rounded-3xl p-4 shadow-xl space-y-2.5">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <span className="flex items-center gap-1.5">
            <Truck className="w-4 h-4 text-emerald-400" />
            Chọn Ca Trực Tài Xế &amp; Xe Vận Tải Lạnh:
          </span>
          <span className="text-[11px] text-cyan-400 font-normal">Đội xe chuyên dụng RosaCold</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {fleet.map((v) => {
            const isSelected = selectedVehicleId === v.id;
            return (
              <button
                key={v.id}
                onClick={() => setSelectedVehicleId(v.id)}
                className={`p-2.5 rounded-2xl border text-left text-xs transition-all ${
                  isSelected
                    ? 'bg-emerald-950/40 border-emerald-500 text-emerald-200 shadow-md ring-1 ring-emerald-500/50'
                    : 'bg-[#070b14] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span className="text-white">{v.plateNumber}</span>
                  {isSelected && <span className="text-[10px] text-emerald-400 font-extrabold">● ĐANG TRỰC</span>}
                </div>
                <div className="text-[11px] truncate mt-0.5 text-slate-300 font-medium">{v.driverName}</div>
                <div className="text-[10px] text-slate-500 truncate">{v.tripId}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Header */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 text-white border border-slate-800 shadow-2xl">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 bg-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center border border-emerald-500/30">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-black text-white">Cổng Đối Tác 3PL &amp; Tài Xế Xe Lạnh</h1>
              <p className="text-slate-400 text-xs">
                Tài xế: <strong className="text-white">{activeVehicle.driverName}</strong> (SĐT: {activeVehicle.driverPhone}) · Xe <strong className="text-cyan-400">{activeVehicle.plateNumber}</strong>
              </p>
            </div>
          </div>

          {isIncident && (
            <button
              onClick={resetIncident}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold flex items-center gap-1 border border-slate-700"
              title="Đặt lại trạng thái ban đầu"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Thiết lập lại</span>
            </button>
          )}
        </div>

        <div className="bg-[#070b14]/70 rounded-2xl p-3 border border-slate-800 text-xs flex items-center justify-between">
          <div>
            <p className="text-slate-400 text-[11px]">Nhiệm vụ phân công:</p>
            <p className="font-bold text-white text-sm mt-0.5">
              {activeVehicle.tripId} · {activeVehicle.cargoVolume} (Bay: {activeVehicle.flightNumber.split('·')[0]})
            </p>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all ${isIncident && !isApproved
            ? 'bg-red-500/20 text-red-300 border-red-500/40 animate-pulse'
            : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
            }`}>
            {isIncident && !isApproved
              ? '🚨 Chờ Admin Duyệt'
              : isApproved
                ? `✔ Đã Có Lệnh Điều Chuyển (${incident.selectedOption})`
                : '✔ Hành Trình Bình Thường'
            }
          </span>
        </div>
      </div>

      {/* =========================================================================
          TRƯỜNG HỢP 1: TÀI XẾ CHƯA BÁO CÁO SỰ CỐ -> CÓ NÚT BÁO CÁO KHẨN CẤP
         ========================================================================= */}
      {!isIncident && (
        <div className="bg-[#0b1120] rounded-3xl border border-slate-800 p-5 shadow-xl text-center space-y-3">
          <div className="flex items-center justify-between text-left border-b border-slate-800/80 pb-3">
            <div>
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-yellow-400" />
                Báo Cáo Sự Cố Dọc Đường (Phát Hiện Bất Thường)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Nếu xe gặp trục trặc máy lạnh hoặc kẹt xe đèo Bảo Lộc, hãy bấm báo cáo ngay để Giám đốc xử lý.
              </p>
            </div>
          </div>

          <div className="pt-1">
            <button
              onClick={() => setIsReportModalOpen(true)}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-red-600 via-rose-600 to-red-600 hover:from-red-500 hover:to-rose-500 text-white rounded-2xl font-black text-xs sm:text-sm shadow-xl shadow-red-600/30 transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-95"
            >
              <AlertTriangle className="w-5 h-5 text-yellow-300 animate-bounce" />
              <span>🚨 BÁO CÁO SỰ CỐ KHẨN CẤP VỀ TRUNG TÂM (TÀI XẾ GỬI SOS)</span>
            </button>
          </div>
        </div>
      )}

      {/* =========================================================================
          TRƯỜNG HỢP 2: TÀI XẾ ĐÃ GỬI BÁO CÁO -> ĐANG CHỜ ADMIN PHÊ DUYỆT
         ========================================================================= */}
      {isIncident && !isApproved && (
        <div className="bg-red-950/70 border-2 border-red-500 rounded-3xl p-5 text-red-100 shadow-2xl animate-fadeIn space-y-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-yellow-300 flex-shrink-0 mt-0.5 animate-pulse" />
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="bg-red-500/30 text-yellow-200 text-[10px] font-bold px-2 py-0.5 rounded-full border border-red-400/40">
                  TÍN HIỆU SOS ĐÃ PHÁT
                </span>
                <span className="text-[11px] text-red-200">Gửi lúc {incident.driverReport?.reportedAt || incident.triggeredAt}</span>
              </div>
              <p className="font-black text-white text-base">
                ĐÃ BÁO CÁO SỰ CỐ VỀ TRUNG TÂM — ĐANG CHỜ ADMIN PHÊ DUYỆT
              </p>
              <p className="text-xs text-red-200 leading-relaxed">
                Tín hiệu sự cố của xe <strong>{iot.vehicleId}</strong> (Nhiệt độ: <strong>{incident.driverReport?.tempCurrent ?? incident.tempSpike ?? 22.5}°C</strong>, vị trí: <strong>{incident.driverReport?.location || incident.incidentLocation || 'Km 112 Đèo Bảo Lộc'}</strong>, trễ: <strong>+{incident.driverReport?.delayMinutes ?? incident.delayMinutes ?? 45} phút</strong>) đã hiển thị trực tiếp trên màn hình của <strong>Giám đốc Nguyễn Nhật Lập</strong> và <strong>Điều phối viên Phạm Hữu Thọ</strong>.
              </p>
            </div>
          </div>

          <div className="bg-[#070b14]/80 rounded-2xl p-3 border border-red-800/80 text-xs text-slate-300 space-y-1.5">
            <p><strong>Lý do / Sự cố:</strong> <span className="text-yellow-300">{incident.driverReport?.reason || 'Trục trặc lốc máy nén lạnh'}</span></p>
            <p><strong>Nội dung báo cáo:</strong> &ldquo;{incident.driverReport?.driverNote || 'Hỏng máy nén điều hòa + Tắc đường đèo Bảo Lộc'}&rdquo;</p>
            <p className="text-yellow-300 text-[11px] pt-1 border-t border-slate-800">👉 <strong>Chỉ đạo cho tài xế:</strong> Vui lòng theo dõi Cổng Tài Xế để nhận lệnh điều phối điện tử tự động từ trung tâm.</p>
          </div>
        </div>
      )}

      {/* =========================================================================
          TRƯỜNG HỢP 3: ADMIN ĐÃ DUYỆT PHƯƠNG ÁN -> TÀI XẾ NHẬN LỆNH ĐIỀU CHUYỂN
         ========================================================================= */}
      {isIncident && isApproved && (
        <div className="bg-emerald-950/70 border-2 border-emerald-500 text-emerald-200 rounded-3xl p-5 shadow-2xl animate-fadeIn space-y-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                LỆNH ĐIỀU CHUYỂN ĐÃ ĐƯỢC GIÁM ĐỐC DUYỆT
              </span>
              <p className="font-black text-white text-base mt-1">
                Lệnh Điều Chuyển: {incident.selectedOption} — Thực Hiện Ngay!
              </p>
              <p className="text-xs text-emerald-200 mt-0.5">
                Phê duyệt bởi: <strong>{incident.approvedBy}</strong> lúc <strong>{incident.approvedAt}</strong>
              </p>
            </div>
          </div>

          <div className="bg-[#070b14]/80 rounded-2xl p-4 border border-emerald-500/40 text-xs text-emerald-100 space-y-2">
            <p>📍 <strong>Điểm đích mới:</strong> Kho Lạnh Cấp Tốc TCS Tân Sơn Nhất (Gate B2)</p>
            <p>❄️ <strong>Yêu cầu nhiệt độ:</strong> Kích hoạt chế độ bù lạnh về <strong>10°C</strong> để hãm độ nở của hoa</p>
            <p>⏰ <strong>Hạn bàn giao:</strong> Trước 21:15 tối nay</p>
            <p>✈️ <strong>Chuyến bay chuyển tiếp:</strong> JL758 (Cut-off 23:30 · Cất cánh 02:00 sáng)</p>
          </div>

          <div>
            {hasConfirmed || incident.driverReport?.isConfirmedByDriver ? (
              <div className="bg-emerald-500/20 text-emerald-300 p-3 rounded-2xl text-center text-xs font-bold flex items-center justify-center gap-1.5 border border-emerald-500/40">
                <Check className="w-4 h-4 text-emerald-400" />
                <span>TÀI XẾ ĐÃ XÁC NHẬN NHẬN LỆNH & ĐANG DI CHUYỂN ĐẾN KHO TCS</span>
              </div>
            ) : (
              <button
                onClick={handleConfirmOrder}
                className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-black text-xs transition-all shadow-md flex items-center justify-center gap-1.5 active:scale-95"
              >
                <Check className="w-4 h-4" />
                <span>Xác Nhận Đã Nhận Lệnh & Bắt Đầu Chuyển Hướng Xe</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* BẢNG CHECK-IN TIẾN ĐỘ TRẠM MỐC QL20 (DÀNH CHO TÀI XẾ 3PL - KHÔNG CẦN GPS) */}
      <div className="bg-[#0b1120] rounded-3xl border border-slate-800 shadow-xl overflow-hidden">
        <div className="px-5 pt-5 pb-4 border-b border-slate-800 flex items-center justify-between text-white flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Navigation className="w-5 h-5 text-emerald-400" />
            <h2 className="font-black text-sm">Tiến Độ Trạm Mốc QL20 (Check-in Tài Xế 3PL)</h2>
          </div>
          <span className="text-[10px] bg-cyan-500/10 text-cyan-300 px-2.5 py-0.5 rounded-full border border-cyan-500/20 font-bold">
            Theo dõi điểm dừng thực địa (Không cần GPS)
          </span>
        </div>

        <div className="p-5 space-y-4">
          {/* Active Station Card */}
          <div className="bg-[#080d19] rounded-2xl p-4 border border-slate-800 flex items-center justify-between flex-wrap gap-3">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Trạm mốc xe đang dừng / vừa qua</span>
              <h3 className="text-base font-black text-white flex items-center gap-2 mt-0.5">
                <span>📍 {activeCheckpoint.name}</span>
                <span className="text-xs font-mono text-cyan-400">({activeCheckpoint.sub})</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Khoảng cách còn lại: <strong className="text-emerald-400">{activeCheckpoint.kmRemaining} km</strong> đến Cảng TSN
              </p>
            </div>

            {/* Next Milestone Action Button */}
            {(() => {
              const curIdx = checkpoints.findIndex(c => c.id === activeCheckpoint.id);
              const nextCp = checkpoints[curIdx + 1];

              if (!nextCp) {
                return (
                  <span className="bg-emerald-500/20 text-emerald-300 text-xs font-bold px-3.5 py-2 rounded-xl border border-emerald-500/40 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ĐÃ ĐẾN ĐÍCH: SÂN BAY TÂN SƠN NHẤT
                  </span>
                );
              }

              return (
                <button
                  onClick={async () => {
                    setIsCheckingIn(true);
                    await checkInCheckpoint(nextCp.id);
                    setTimeout(() => setIsCheckingIn(false), 500);
                  }}
                  disabled={isCheckingIn}
                  className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-xl text-xs font-black transition-all shadow-lg shadow-emerald-600/20 flex items-center gap-2 active:scale-95 disabled:opacity-50"
                >
                  <MapPin className="w-4 h-4" />
                  <span>{isCheckingIn ? 'Đang check-in...' : `Bấm Check-in Trạm Kế Tiếp: ${nextCp.name} →`}</span>
                </button>
              );
            })()}
          </div>

          {/* Timeline of all checkpoints */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            {checkpoints.map((cp) => (
              <div
                key={cp.id}
                className={`p-3 rounded-xl border transition-all text-xs flex flex-col justify-between ${
                  cp.isCurrent
                    ? (isIncident && !isApproved ? 'bg-red-950/40 border-red-500/80 shadow-md' : 'bg-emerald-950/40 border-emerald-500/80 shadow-md')
                    : cp.isPassed
                    ? 'bg-slate-900/80 border-slate-800 text-slate-300'
                    : 'bg-[#070b14] border-slate-800/60 text-slate-500 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold flex items-center gap-1">
                    <span>{cp.isPassed ? '✓' : cp.isCurrent ? '🚚' : '○'}</span>
                    <span>{cp.name}</span>
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {cp.kmRemaining > 0 ? `${cp.kmRemaining}km` : 'Đích'}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 truncate">
                  {cp.checkedInTime ? `Check-in: ${cp.checkedInTime}` : cp.sub.split('·')[0]}
                </span>
              </div>
            ))}
          </div>

          <div className="bg-[#070b14] rounded-xl p-3 border border-slate-800/80 text-[11px] text-slate-400 flex items-start gap-2">
            <Info className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
            <span>
              <strong>Hướng dẫn nghiệp vụ:</strong> Tuyến đường đèo núi QL20 thường mất sóng GPS. Mỗi khi xe qua trạm thu phí hoặc ngã ba trọng điểm, tài xế bấm nút <strong>Check-in</strong> để cập nhật tiến độ về Trung tâm điều phối tức thời.
            </span>
          </div>
        </div>
      </div>

      {/* BẢNG ĐIỀU CHỈNH & GIÁM SÁT THÔNG SỐ THÙNG XE LẠNH DÀNH CHO TÀI XẾ */}
      <div className="bg-[#0b1120] rounded-3xl border border-slate-800 shadow-xl overflow-hidden">
        <div className="px-5 pt-5 pb-4 border-b border-slate-800 flex items-center justify-between text-white flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Thermometer className="w-5 h-5 text-cyan-400" />
            <h2 className="font-black text-sm">Đồng Hồ Đo & Điều Chỉnh Thông Số Thùng Xe {iot.vehicleId}</h2>
          </div>
          <span className="text-[10px] bg-emerald-500/10 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/20 font-bold">
            Tài xế nhập trực tiếp
          </span>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* 1. Nhiệt độ thùng */}
            <div className={`rounded-2xl p-4 border transition-all ${
              editTemp > 15 && !isApproved
                ? 'bg-red-950/40 border-red-500/60'
                : 'bg-[#080d19] border-slate-800'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Thermometer className="w-4 h-4 text-emerald-400" />
                  <span>Nhiệt độ thùng (°C)</span>
                </span>
                <span className="text-[10px] text-slate-400">Chuẩn: 13-15°C</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditTemp(prev => Math.max(5, Number((prev - 0.5).toFixed(1))))}
                  className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-black text-base flex items-center justify-center border border-slate-700 active:scale-95"
                >
                  -
                </button>
                <div className="flex-1 relative">
                  <input
                    type="number"
                    step="0.1"
                    value={editTemp}
                    onChange={(e) => setEditTemp(Number(e.target.value))}
                    className={`w-full text-center text-2xl font-black font-mono py-1 rounded-xl bg-[#040810] border focus:outline-none transition-colors ${
                      editTemp > 15 && !isApproved
                        ? 'text-red-400 border-red-500'
                        : 'text-emerald-400 border-slate-700 focus:border-emerald-500'
                    }`}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 font-bold">°C</span>
                </div>
                <button
                  type="button"
                  onClick={() => setEditTemp(prev => Math.min(35, Number((prev + 0.5).toFixed(1))))}
                  className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-black text-base flex items-center justify-center border border-slate-700 active:scale-95"
                >
                  +
                </button>
              </div>

              {/* Nút chọn nhanh nhiệt độ */}
              <div className="flex gap-1.5 mt-2.5">
                {[
                  { label: '14.0°C (Chuẩn)', val: 14.0 },
                  { label: '18.0°C (Ấm)', val: 18.0 },
                  { label: '22.5°C (Sự cố)', val: 22.5 }
                ].map(item => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setEditTemp(item.val)}
                    className={`flex-1 py-1 rounded-lg text-[10px] font-bold border transition-all ${
                      editTemp === item.val
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                        : 'bg-slate-800/80 text-slate-400 border-slate-700/80 hover:text-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Độ ẩm thùng */}
            <div className="bg-[#080d19] rounded-2xl p-4 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  <span>Độ ẩm thùng (%)</span>
                </span>
                <span className="text-[10px] text-slate-400">Chuẩn: 85-90%</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditHumidity(prev => Math.max(30, prev - 1))}
                  className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-black text-base flex items-center justify-center border border-slate-700 active:scale-95"
                >
                  -
                </button>
                <div className="flex-1 relative">
                  <input
                    type="number"
                    step="1"
                    value={editHumidity}
                    onChange={(e) => setEditHumidity(Number(e.target.value))}
                    className="w-full text-center text-2xl font-black font-mono py-1 rounded-xl bg-[#040810] text-cyan-400 border border-slate-700 focus:border-cyan-500 focus:outline-none"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 font-bold">%</span>
                </div>
                <button
                  type="button"
                  onClick={() => setEditHumidity(prev => Math.min(100, prev + 1))}
                  className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-black text-base flex items-center justify-center border border-slate-700 active:scale-95"
                >
                  +
                </button>
              </div>

              {/* Nút chọn nhanh độ ẩm */}
              <div className="flex gap-1.5 mt-2.5">
                {[
                  { label: '88% (Chuẩn)', val: 88 },
                  { label: '75% (Khô)', val: 75 },
                  { label: '92% (Ẩm)', val: 92 }
                ].map(item => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setEditHumidity(item.val)}
                    className={`flex-1 py-1 rounded-lg text-[10px] font-bold border transition-all ${
                      editHumidity === item.val
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                        : 'bg-slate-800/80 text-slate-400 border-slate-700/80 hover:text-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Thông báo cập nhật nhanh dạng Toast */}
          {toastMessage && (
            <div className="bg-emerald-950/90 border border-emerald-500 text-emerald-200 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between animate-fadeIn shadow-lg">
              <span className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400" />
                {toastMessage}
              </span>
              <button onClick={() => setToastMessage(null)} className="text-slate-400 hover:text-white text-xs">✕</button>
            </div>
          )}

          {/* Nút Cập Nhật & Nút Hoàn Tác & Cảnh báo vượt ngưỡng */}
          <div className="flex items-center justify-between flex-wrap gap-2.5 pt-2 border-t border-slate-800">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setIsConfirmClimateModalOpen(true)}
                className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2 active:scale-95 transition-all"
              >
                <Check className="w-4 h-4" />
                <span>{isSavedClimate ? '✔ Đã Đồng Bộ' : 'Cập Nhật Lên Trung Tâm'}</span>
              </button>

              <button
                type="button"
                onClick={handleRevertStandard}
                className="px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs rounded-xl border border-slate-700 flex items-center gap-1.5 active:scale-95 transition-all"
                title="Bấm để hoàn tác nếu bạn chỉnh nhầm"
              >
                <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
                <span>Hoàn Tác Về Chuẩn (14°C)</span>
              </button>
            </div>

            {editTemp > 15 && !isIncident && (
              <button
                type="button"
                onClick={() => {
                  setDriverTemp(editTemp);
                  setIsReportModalOpen(true);
                }}
                className="px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2 animate-bounce transition-all"
              >
                <AlertTriangle className="w-4 h-4" />
                <span>Nhiệt độ cao ({editTemp}°C) · Báo cáo ngay</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Modal Xác Nhận Điều Chỉnh Vi Khí Hậu Để Tránh Tài Xế Bấm Nhầm */}
      {isConfirmClimateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#0b1120] border border-cyan-500/40 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
                <Thermometer className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-white">Xác Nhận Cập Nhật Thùng Xe</h3>
                <p className="text-xs text-slate-400">Kiểm tra thông số trước khi truyền tín hiệu về Trung tâm điều hành</p>
              </div>
            </div>

            <div className="bg-[#070b14] rounded-2xl p-4 border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Xe chuyên dụng:</span>
                <span className="font-bold text-cyan-400 font-mono">{activeVehicle.plateNumber} ({activeVehicle.driverName})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Nhiệt độ gửi lên:</span>
                <span className={`font-black font-mono text-sm ${editTemp > 15 ? 'text-red-400' : 'text-emerald-400'}`}>
                  {editTemp}°C {editTemp > 15 ? '(VƯỢT NGƯỠNG AN TOÀN)' : '(ĐẠT CHUẨN)'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Độ ẩm gửi lên:</span>
                <span className="font-bold font-mono text-cyan-400">{editHumidity}%</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 italic">
              * Dữ liệu này được mã hóa và đồng bộ thời gian thực theo QCVN sang tài khoản Giám đốc &amp; Điều phối viên.
            </p>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleConfirmSaveClimate}
                className="flex-1 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-1.5 active:scale-95 transition-all"
              >
                <Check className="w-4 h-4" />
                <span>Xác Nhận Lưu Thông Số</span>
              </button>
              <button
                type="button"
                onClick={() => setIsConfirmClimateModalOpen(false)}
                className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl border border-slate-700 active:scale-95 transition-all"
              >
                Hủy / Chỉnh lại
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Certificate with Privacy Protection */}
      <div className="bg-[#0b1120] rounded-3xl border border-slate-800 shadow-xl overflow-hidden">
        <div className="px-5 pt-5 pb-4 border-b border-slate-800 flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-purple-400" />
            <h2 className="font-black text-sm">Chứng Thư Chất Lượng Lô Hoa</h2>
          </div>
          <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full flex items-center gap-1 border border-slate-700">
            <Lock className="w-3 h-3 text-emerald-400" /> Ẩn thông tin giá trị tiền
          </span>
        </div>
        <div className="p-5 flex flex-col md:flex-row items-center gap-6">
          <QRDisplaySmall value={lot.qrLotId} />
          <div className="flex-1 space-y-2 w-full text-xs text-slate-300">
            {[
              { label: 'Mã lô hàng', value: lot.lotCode },
              { label: 'Giống hoa', value: `${lot.flowerVariety} (Xuất khẩu Nhật)` },
              { label: 'Tiêu chuẩn BSI', value: 'Level 2 - Nụ chớm xòe lưỡi ✓' },
              { label: 'Số lượng', value: `${lot.quantityStems.toLocaleString('vi-VN')} cành` },
              { label: 'Nguồn gốc', value: lot.farmLocation },
              { label: 'Giá trị hợp đồng', value: '🔒 [BẢO MẬT THEO NGHỊ ĐỊNH 13/2023]' },
            ].map(item => (
              <div key={item.label} className="flex justify-between gap-2 py-1.5 border-b border-slate-800/80 last:border-0">
                <span className="text-slate-400">{item.label}</span>
                <span className={`font-semibold text-right ${item.label === 'Giá trị hợp đồng' ? 'text-amber-400 font-mono text-[10px]' : 'text-white'}`}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* MODAL: BÁO CÁO SỰ CỐ KHẨN CẤP CỦA TÀI XẾ */}
      {isReportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-md bg-[#0b1120] text-white rounded-3xl p-6 shadow-2xl border-2 border-red-500/60 space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-black text-sm text-white">Gửi Báo Cáo Sự Cố Về Trung Tâm</h3>
                <p className="text-[11px] text-slate-400">Tài xế {currentUser.name} · Xe {iot.vehicleId}</p>
              </div>
            </div>

            <form onSubmit={handleSubmitReport} className="space-y-3.5 text-xs">
              {/* Vị trí xe */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-300 font-bold flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-red-400" />
                    <span>Vị trí xe hiện tại</span>
                  </label>
                  <span className="text-[10px] text-slate-400 font-normal">Tự do chỉnh sửa</span>
                </div>
                <input
                  type="text"
                  value={driverLocation}
                  onChange={(e) => setDriverLocation(e.target.value)}
                  required
                  placeholder="Nhập vị trí hoặc km cụ thể..."
                  className="w-full bg-[#070b14] border border-slate-700 focus:border-red-500 rounded-xl py-2 px-3 text-white font-medium text-xs transition-colors"
                />
                {/* Gợi ý vị trí nhanh */}
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {[
                    'Km 112, Đèo Bảo Lộc — Điểm sạt lở',
                    'Đèo Prenn — Đà Lạt',
                    'QL20 — Huyện Định Quán',
                    'Cao tốc Dầu Giây - Long Thành'
                  ].map(loc => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => setDriverLocation(loc)}
                      className={`text-[10px] px-2 py-0.5 rounded-lg border transition-all ${driverLocation === loc
                        ? 'bg-red-500/20 text-red-300 border-red-500/50 font-bold'
                        : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
                        }`}
                    >
                      {loc.split('—')[0].trim()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Nhiệt độ và thời gian chậm trễ */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-300 font-bold flex items-center gap-1">
                      <Thermometer className="w-3.5 h-3.5 text-red-400" />
                      <span>Nhiệt độ (°C)</span>
                    </label>
                    <span className="text-[10px] text-red-400 font-mono font-bold">Chuẩn 13-15°</span>
                  </div>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="45"
                    value={driverTemp}
                    onChange={(e) => setDriverTemp(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full bg-[#070b14] border border-red-800/80 focus:border-red-500 text-red-400 font-bold font-mono rounded-xl py-2 px-3 text-sm"
                  />
                  <div className="flex gap-1 mt-1">
                    {[18.5, 20.0, 22.5, 25.0].map(t => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setDriverTemp(t)}
                        className={`flex-1 text-[10px] py-0.5 rounded border font-mono ${driverTemp === t
                          ? 'bg-red-500/20 text-red-300 border-red-500/50 font-bold'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}
                      >
                        {t}°
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-300 font-bold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-yellow-400" />
                      <span>Trễ dự kiến</span>
                    </label>
                    <span className="text-[10px] text-yellow-400 font-mono font-bold">(phút)</span>
                  </div>
                  <input
                    type="number"
                    step="5"
                    min="0"
                    max="300"
                    value={driverDelay}
                    onChange={(e) => setDriverDelay(parseInt(e.target.value) || 0)}
                    required
                    className="w-full bg-[#070b14] border border-yellow-800/80 focus:border-yellow-500 text-yellow-300 font-bold font-mono rounded-xl py-2 px-3 text-sm"
                  />
                  <div className="flex gap-1 mt-1">
                    {[30, 45, 60, 90].map(m => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setDriverDelay(m)}
                        className={`flex-1 text-[10px] py-0.5 rounded border font-mono ${driverDelay === m
                          ? 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50 font-bold'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}
                      >
                        +{m}p
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Nguyên nhân chính */}
              <div>
                <label className="block text-slate-300 font-bold mb-1">
                  Nguyên nhân chính / Loại sự cố
                </label>
                <select
                  value={driverReason}
                  onChange={(e) => setDriverReason(e.target.value)}
                  className="w-full bg-[#070b14] border border-slate-700 focus:border-red-500 rounded-xl py-2 px-3 text-xs text-white"
                >
                  <option value="Trục trặc lốc máy nén lạnh thùng xe + Kẹt xe sạt lở đèo Bảo Lộc">
                    Trục trặc lốc máy nén lạnh thùng xe + Kẹt xe sạt lở đèo Bảo Lộc (Sự cố kép)
                  </option>
                  <option value="Hỏng hoàn toàn hệ thống làm lạnh thùng xe (Nhiệt độ tăng nhanh)">
                    Hỏng hoàn toàn hệ thống làm lạnh thùng xe (Nhiệt độ tăng nhanh)
                  </option>
                  <option value="Tắc đường nghiêm trọng do sạt lở đất đèo Bảo Lộc (Xe đứng yên)">
                    Tắc đường nghiêm trọng do sạt lở đất đèo Bảo Lộc (Xe đứng yên)
                  </option>
                  <option value="Tai nạn giao thông cản đường trên Quốc Lộ 20">
                    Tai nạn giao thông cản đường trên Quốc Lộ 20
                  </option>
                  <option value="Mất nguồn điện điều hòa và hỏng máy nén thùng xe">
                    Mất nguồn điện điều hòa và hỏng máy nén thùng xe
                  </option>
                </select>
              </div>

              {/* Lời nhắn chi tiết */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-300 font-bold">
                    Mô tả tình hình thực tế & Lời nhắn gửi Giám Đốc
                  </label>
                  <span className="text-[10px] text-slate-400">Tùy ý soạn nội dung</span>
                </div>
                <textarea
                  rows={3}
                  value={driverNote}
                  onChange={(e) => setDriverNote(e.target.value)}
                  required
                  placeholder="Nhập thông tin thực tế tại hiện trường, tình trạng hoa, đề xuất hỗ trợ..."
                  className="w-full bg-[#070b14] border border-slate-700 focus:border-red-500 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="submit"
                  disabled={isSending}
                  className="flex-1 py-3 px-4 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white rounded-xl font-black text-xs shadow-lg shadow-red-600/30 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSending ? 'Đang gửi SOS...' : 'Gửi Báo Cáo SOS Về Admin'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsReportModalOpen(false)}
                  className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold text-xs"
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
