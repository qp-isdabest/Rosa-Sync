'use client';
import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { formatVND, BASE_OPTIONS } from '@/lib/mockData';
import type { IncidentOption } from '@/types';
import DispatchOrderModal from './DispatchOrderModal';
import {
  AlertTriangle, CheckCircle2, XCircle, ThumbsUp,
  TrendingUp, TrendingDown, Clock, Zap, ChevronDown, ChevronUp,
  Sparkles, ShieldCheck, ArrowRight, Activity, RotateCcw,
  Thermometer, Radio, Truck, Plane, ShieldAlert, AlertCircle
} from 'lucide-react';

function CounterAnimation({ target, duration = 1200 }: { target: number; duration?: number }) {
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [target, duration]);
  return <>{current}</>;
}

export default function IncidentRoom() {
  const {
    currentUser,
    incident,
    lot,
    iot,
    rosaClock,
    scenario,
    isAiAnalyzing,
    approveIncident,
    triggerIncident,
    resetIncident,
    generateAiIncidentOptions,
    setPage
  } = useApp();

  const [isDispatchModalOpen, setIsDispatchModalOpen] = useState(false);

  if (!currentUser) return null;

  const isApproved = !!incident.selectedOption;
  const canApprove = currentUser.role === 'ADMIN' || currentUser.role === 'COORDINATOR';

  const handleApprove = (optId: IncidentOption) => {
    approveIncident(optId);
    setIsDispatchModalOpen(true);
  };

  // =========================================================================
  // GIAO DIỆN TRẠNG THÁI BÌNH THƯỜNG (KHI CHƯA CÓ SỰ CỐ GÌ XẢY RA)
  // =========================================================================
  if (!incident.isActive) {
    return (
      <div className="max-w-screen-xl mx-auto px-4 md:px-6 py-6 space-y-6">
        {/* All-Clear Normal State Header */}
        <div className="bg-gradient-to-r from-emerald-950/80 via-slate-900 to-emerald-950/80 rounded-3xl p-6 md:p-8 text-white shadow-2xl border border-emerald-500/30 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0 border border-emerald-500/40 shadow-inner">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="bg-emerald-500/20 text-emerald-300 text-xs font-bold px-3 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    CHẾ ĐỘ GIÁM SÁT AN TOÀN
                  </span>
                  <span className="text-xs text-slate-400">Cập nhật thời gian thực</span>
                </div>
                <h1 className="text-xl md:text-2xl font-black mt-1.5 text-white">
                  KHÔNG CÓ SỰ CỐ ĐANG HOẠT ĐỘNG — CHUỖI LẠNH THÔNG SUỐT
                </h1>
                <p className="text-xs md:text-sm text-slate-300 mt-1 leading-relaxed">
                  Lô hoa <strong>{lot.lotCode}</strong> đang được kiểm soát tối ưu trong dải nhiệt độ <strong>13°C – 15°C</strong>. Toàn bộ xe lạnh và chuyến bay vận hành đúng lịch trình.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setPage('tower')}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all border border-slate-700 flex items-center gap-1.5 shadow"
              >
                <Radio className="w-4 h-4 text-cyan-400" />
                <span>Xem Control Tower</span>
              </button>
            </div>
          </div>
        </div>

        {/* 4 Normal Operational Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#0b1120] rounded-2xl p-4 border border-slate-800 shadow-xl">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-xs font-semibold">Nhiệt độ thùng xe 3PL</span>
              <Thermometer className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-black text-emerald-400 font-mono">14.1°C</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Dải an toàn tiêu chuẩn 13°C – 15°C</p>
          </div>

          <div className="bg-[#0b1120] rounded-2xl p-4 border border-slate-800 shadow-xl">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-xs font-semibold">Độ ẩm tương đối</span>
              <Activity className="w-4 h-4 text-cyan-400" />
            </div>
            <p className="text-2xl font-black text-cyan-400 font-mono">87%</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Đạt chuẩn sinh lý Lan Hồ Điệp</p>
          </div>

          <div className="bg-[#0b1120] rounded-2xl p-4 border border-slate-800 shadow-xl">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-xs font-semibold">Hành trình & Giờ đến (ETA)</span>
              <Truck className="w-4 h-4 text-purple-400" />
            </div>
            <p className="text-2xl font-black text-purple-400 font-mono">19:15</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Kịp giờ cắt máng (Cut-off 20:00)</p>
          </div>

          <div className="bg-[#0b1120] rounded-2xl p-4 border border-slate-800 shadow-xl">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-xs font-semibold">Giá trị bảo toàn</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-black text-emerald-400 font-mono">100%</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Bảo toàn {formatVND(lot.contractValueVND)}</p>
          </div>
        </div>

        {/* Real-time Telemetry & Incident Listener Info Card */}
        <div className="bg-[#0b1120] rounded-3xl p-6 md:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 bg-emerald-500/10 text-emerald-300 px-3 py-1 rounded-full text-xs font-bold border border-emerald-500/20">
                <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                <span>HỆ THỐNG GIÁM SÁT SỰ CỐ TỰ ĐỘNG (24/7)</span>
              </div>
              <h2 className="text-lg md:text-xl font-black text-white">
                Đang Lắng Nghe Dữ Liệu Vi Khí Hậu & Báo Cáo Thực Địa Từ Xe 3PL
              </h2>
              <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                Hệ thống AI Decision Engine liên tục theo dõi dữ liệu thùng xe lạnh <strong>49C-188.42</strong> và cổng trực tuyến của tài xế 3PL. Ngay khi phát hiện biến động nhiệt độ vượt ngưỡng 15°C hoặc có báo cáo sự cố thực địa, hệ thống sẽ tự động kích hoạt phòng xử lý khẩn cấp và đề xuất 3 phương án kinh tế tối ưu.
              </p>
            </div>

            <div className="bg-[#070b14] p-4 rounded-2xl border border-slate-800 flex flex-col gap-2 min-w-[240px]">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">TRẠNG THÁI HỆ THỐNG THỰC TẾ</span>
              <div className="flex items-center gap-2 text-xs text-emerald-400 font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>Đồng hồ đo thùng xe: Kết nối trực tuyến</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-cyan-400 font-bold">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                <span>Cổng Tài Xế: Sẵn sàng nhận tin</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-purple-400 font-bold">
                <span className="w-2 h-2 rounded-full bg-purple-400" />
                <span>AI Gemini: Trực chiến phân tích</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // GIAO DIỆN PHÒNG TÌNH HUỐNG KHẨN CẤP (KHI SỰ CỐ ĐANG HOẠT ĐỘNG)
  // =========================================================================
  return (
    <div className="max-w-screen-xl mx-auto px-4 md:px-6 py-6 space-y-6">
      {/* Top Alert / Resolved Header Banner */}
      <div className={`rounded-3xl p-6 text-white shadow-xl border-2 relative overflow-hidden transition-all ${
        isApproved
          ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 border-emerald-400/40'
          : 'bg-gradient-to-r from-red-600 via-rose-600 to-red-700 border-red-400/40'
      }`}>
        <div className="flex items-start md:items-center justify-between flex-wrap gap-4 relative z-10">
          <div className="flex items-start gap-4">
            <div className={`w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0 ${isApproved ? '' : 'animate-pulse'}`}>
              {isApproved ? (
                <CheckCircle2 className="w-8 h-8 text-white" />
              ) : (
                <AlertTriangle className="w-8 h-8 text-yellow-300" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${isApproved ? 'bg-white/20 text-emerald-100' : 'bg-white/20 text-yellow-200'}`}>
                  {isApproved ? `✔ ĐÃ PHÊ DUYỆT ĐIỀU PHỐI (${incident.selectedOption})` : 'PHÒNG TÌNH HUỐNG KHẨN CẤP'}
                </span>
                <span className={`text-xs ${isApproved ? 'text-emerald-100' : 'text-red-100'}`}>
                  {isApproved ? `Ký duyệt lúc ${incident.approvedAt}` : `Kích hoạt lúc ${incident.triggeredAt || 'Thời gian thực'}`}
                </span>
              </div>
              <h1 className="text-xl md:text-2xl font-black mt-1">
                {isApproved
                  ? `TÌNH HUỐNG ĐÃ ĐƯỢC XỬ LÝ — LỆNH ĐIỀU PHỐI ${incident.selectedOption} ĐANG THỰC THI`
                  : `SỰ CỐ: ${incident.driverReport?.reason || 'ĐỨT GÃY CHUỖI LẠNH & NGUY CƠ TRỄ CUT-OFF'} (${incident.driverReport?.tempCurrent ?? incident.tempSpike ?? 22.5}°C)`
                }
              </h1>
              <p className={`text-xs md:text-sm mt-0.5 ${isApproved ? 'text-emerald-100' : 'text-red-100'}`}>
                {isApproved
                  ? `✔ Admin ${incident.approvedBy || 'Nguyễn Nhật Lập'} đã phê duyệt phương án · Đã đồng bộ lệnh điều chuyển điện tử xuống xe lạnh của tài xế`
                  : `Vị trí: ${incident.driverReport?.location || incident.incidentLocation || 'Km 112, Đèo Bảo Lộc'} · Trễ +${incident.driverReport?.delayMinutes ?? incident.delayMinutes ?? 45} phút · Nguy cơ trễ chuyến bay xuất khẩu JL752`
                }
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={resetIncident}
              className="flex items-center gap-2 px-4 py-2.5 bg-black/40 hover:bg-black/60 text-white rounded-xl text-xs font-bold transition-all border border-white/20"
              title="Khôi phục trạng thái an toàn bình thường ban đầu"
            >
              <RotateCcw className="w-4 h-4 text-emerald-400" />
              <span>Thiết Lập Lại Bình Thường</span>
            </button>
          </div>
        </div>
      </div>

      {/* Driver SOS Report Card */}
      <div className={`bg-[#0b1120] border-2 rounded-3xl p-5 shadow-2xl relative overflow-hidden transition-all ${
        isApproved ? 'border-emerald-500/60' : 'border-red-500/60'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 border ${
              isApproved
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                : 'bg-red-500/20 text-red-400 border-red-500/30'
            }`}>
              <Truck className={`w-6 h-6 ${isApproved ? '' : 'animate-pulse'}`} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-bold text-white px-2 py-0.5 rounded-full uppercase tracking-wider ${
                  isApproved ? 'bg-emerald-600' : 'bg-red-500'
                }`}>
                  {isApproved ? '✔ ĐÃ ĐIỀU PHỐI XỬ LÝ XONG' : 'BÁO CÁO KHẨN CẤP TỪ TÀI XẾ 3PL'}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {incident.driverReport?.reportedAt || incident.triggeredAt || 'Thời gian thực'}
                </span>
              </div>
              <h3 className="text-base font-black text-white mt-1">
                Tài xế Phan Thế Quân · Xe lạnh 49C-188.42 (QL20 Tuyến Đà Lạt – Tân Sơn Nhất)
              </h3>
              <p className={`text-xs mt-0.5 ${isApproved ? 'text-emerald-300' : 'text-red-300'}`}>
                📍 Vị trí: <strong>{incident.driverReport?.location || incident.incidentLocation || 'Km 112, Đèo Bảo Lộc'}</strong> · Sự cố: <strong>{incident.driverReport?.reason || 'Trục trặc máy lạnh'}</strong> (Nhiệt độ: <strong>{incident.driverReport?.tempCurrent ?? incident.tempSpike ?? 22.5}°C</strong>, Chậm trễ: <strong>+{incident.driverReport?.delayMinutes ?? incident.delayMinutes ?? 45}p</strong>)
              </p>
              <div className="bg-[#070b14] border border-slate-800 rounded-xl p-3 mt-2 text-xs text-slate-200">
                <p>💬 <strong>Lời nhắn thực tế của tài xế:</strong> &ldquo;{incident.driverReport?.driverNote || 'Xe bị tắc cứng trên đèo Bảo Lộc, máy lạnh gặp sự cố nhiệt độ thùng tăng lên 22.5°C, nguy cơ trễ Cut-off 20:00. Xin Giám đốc chỉ đạo khẩn cấp!'}&rdquo;</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Real-time Loss Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#0b1120] rounded-2xl p-4 border border-slate-800 shadow-xl text-center">
          <p className="text-xs text-slate-400 font-semibold">Tổn thất tài chính ước tính</p>
          <p className="text-2xl font-black text-red-500 mt-1">
            -{formatVND(rosaClock.financialLossVND || 44_000_000)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Dựa trên giá trị hợp đồng 200 tr VNĐ</p>
        </div>
        <div className="bg-[#0b1120] rounded-2xl p-4 border border-slate-800 shadow-xl text-center">
          <p className="text-xs text-slate-400 font-semibold">Suy giảm tuổi thọ sinh học</p>
          <p className="text-2xl font-black text-amber-500 mt-1">-22% tuổi thọ</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Hệ số nhạy nhiệt Arrhenius Q₁₀ = 2.2</p>
        </div>
        <div className="bg-[#0b1120] rounded-2xl p-4 border border-slate-800 shadow-xl text-center">
          <p className="text-xs text-slate-400 font-semibold">Thời gian phản hồi AI</p>
          <p className="text-2xl font-black text-emerald-400 mt-1">{incident.aiAnalysisTimeSeconds || 3.8} giây</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Đề xuất tức thì 3 phương án kinh tế</p>
        </div>
      </div>

      {/* AI Decision Intelligence Panel */}
      <div className="bg-gradient-to-r from-indigo-950/70 via-slate-900 to-indigo-950/70 rounded-3xl p-5 border-2 border-indigo-500/40 shadow-2xl space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
              <Sparkles className="w-4 h-4 text-cyan-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-sm text-white">Gemini 3 Flash AI Decision Engine</span>
                <span className="text-[10px] bg-cyan-500/20 text-cyan-300 font-bold px-2 py-0.5 rounded-full border border-cyan-500/30">
                  LIVE API
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Lượng hóa sinh học Q₁₀ & mô hình kinh tế dòng tiền theo đúng nội dung tài xế báo cáo
              </p>
            </div>
          </div>

          <button
            onClick={() => generateAiIncidentOptions()}
            disabled={isAiAnalyzing}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isAiAnalyzing ? 'animate-spin' : ''}`} />
            <span>{isAiAnalyzing ? 'AI đang lượng hóa...' : '⚡ AI Phân Tích Lại'}</span>
          </button>
        </div>

        {isAiAnalyzing ? (
          <div className="bg-[#070b14] border border-indigo-500/40 rounded-2xl p-4 flex items-center justify-center gap-3 text-cyan-300 text-xs animate-pulse">
            <Sparkles className="w-4 h-4 animate-spin text-cyan-400" />
            <span>Đang đọc báo cáo thực tế của tài xế và tính toán 3 phương án kinh tế tối ưu...</span>
          </div>
        ) : (
          <div className="bg-[#070b14] border border-slate-800 rounded-2xl p-3.5 text-xs text-slate-200 leading-relaxed space-y-1.5">
            <p>
              🤖 <strong>Đánh giá của AI Decision Engine:</strong> &ldquo;{incident.aiAnalysisSummary || `Dựa trên dữ liệu tài xế báo cáo (${incident.tempSpike || 22.5}°C tại ${incident.incidentLocation || 'Đèo Bảo Lộc'}), tốc độ lão hóa hoa Lan tăng gấp 2.8 lần. AI khuyến nghị kích hoạt ngay Phương án 2 để bảo toàn tối đa giá trị hợp đồng xuất khẩu.`}&rdquo;
            </p>
            <div className="flex items-center gap-4 text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
              <span>⏱️ Thời gian phản hồi AI: <strong className="text-emerald-400">{incident.aiAnalysisTimeSeconds || 3.8}s</strong></span>
              <span>🌡️ Nhiệt độ đánh giá: <strong className="text-red-400">{incident.tempSpike || 22.5}°C</strong></span>
              <span>📍 Vị trí: <strong className="text-cyan-400">{incident.incidentLocation || 'Đèo Bảo Lộc'}</strong></span>
            </div>
          </div>
        )}
      </div>

      {/* KHI ĐÃ DUYỆT PHƯƠNG ÁN: ẨN MA TRẬN 3 LỰA CHỌN, HIỂN THỊ LỆNH ĐIỀU CHUYỂN CHÍNH THỨC */}
      {isApproved ? (
        <div className="bg-gradient-to-r from-emerald-950/80 via-slate-900 to-emerald-950/80 rounded-3xl p-6 md:p-8 border-2 border-emerald-500 shadow-2xl relative overflow-hidden animate-fadeIn">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 px-3.5 py-1 rounded-full text-xs font-black border border-emerald-500/30">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>LỆNH ĐIỀU PHỐI ĐÃ PHÊ DUYỆT & ĐANG THI HÀNH</span>
              </div>
              <h2 className="text-xl md:text-2xl font-black text-white">
                {incident.options.find(o => o.id === incident.selectedOption)?.title || 'PA 2: Đổi chuyến bay đêm + Bù lạnh'}
              </h2>
              <p className="text-sm text-emerald-100 leading-relaxed font-medium">
                {incident.options.find(o => o.id === incident.selectedOption)?.actionSummary}
              </p>
              {incident.options.find(o => o.id === incident.selectedOption)?.logisticsDetail && (
                <div className="bg-slate-950/80 rounded-2xl p-4 border border-emerald-900/60 text-xs text-slate-300">
                  <span className="text-emerald-400 font-bold block mb-1">📍 Chỉ thị điều phối gửi tới xe 49C-188.42:</span>
                  {incident.options.find(o => o.id === incident.selectedOption)?.logisticsDetail}
                </div>
              )}
              <div className="flex items-center gap-4 text-xs text-slate-300 pt-1 flex-wrap">
                <span>Ký duyệt bởi: <strong className="text-white">{incident.approvedBy || currentUser.name}</strong></span>
                <span>Thời gian: <strong className="text-emerald-400">{incident.approvedAt || '14:35'}</strong></span>
                <span>Bảo toàn: <strong className="text-emerald-400">{formatVND(incident.options.find(o => o.id === incident.selectedOption)?.preservedValueVND || 170000000)}</strong></span>
              </div>
            </div>

            <div className="flex flex-col gap-3 min-w-[240px]">
              <button
                onClick={() => setIsDispatchModalOpen(true)}
                className="w-full py-3.5 px-5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-2xl font-black text-xs md:text-sm shadow-xl shadow-emerald-600/30 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Xem Lệnh Điều Chuyển Điện Tử</span>
              </button>
              <button
                onClick={resetIncident}
                className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5 text-emerald-400" />
                <span>Hoàn Tất & Đặt Lại Bình Thường</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* 3 Decision Cards Side-by-side (CHỈ HIỂN THỊ KHI CHƯA DUYỆT) */
        <div>
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-400" />
              <h2 className="text-lg font-black text-white">
                Ma Trận 3 Phương Án Ứng Cứu (AI Decision Matrix)
              </h2>
            </div>
            <span className="text-xs text-slate-400">
              {canApprove ? '👑 Bạn có quyền Phê duyệt 1-chạm (Admin / Điều phối viên)' : '👁️ Bạn đang ở chế độ xem / trình duyệt'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {(incident?.options || BASE_OPTIONS).map(opt => (
              <div
                key={opt.id}
                className={`rounded-3xl p-5 border-2 flex flex-col justify-between transition-all relative ${
                  opt.isAiRecommended
                    ? 'bg-gradient-to-b from-[#0b1d1e] to-[#0b1120] border-emerald-500 shadow-2xl md:-translate-y-1'
                    : 'bg-[#0b1120] border-slate-800 shadow-xl hover:border-slate-700'
                }`}
              >
                {opt.isAiRecommended && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-[10px] font-black px-3 py-0.5 rounded-full shadow-md uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> AI KHUYÊN DÙNG
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-bold text-white">{opt.title}</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed mb-2.5">
                    {opt.actionSummary}
                  </p>
                  {opt.logisticsDetail && (
                    <div className="bg-slate-900/80 rounded-xl p-2.5 mb-3 border border-slate-800 text-[11px] text-slate-300 leading-relaxed">
                      <span className="text-cyan-400 font-bold block mb-0.5">📍 Lộ trình điều phối:</span>
                      {opt.logisticsDetail}
                    </div>
                  )}

                  <div className="bg-[#070b14] rounded-2xl p-3 border border-slate-800 text-xs space-y-1.5 mb-4">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Giá trị bảo toàn:</span>
                      <span className="font-black text-sm" style={{ color: opt.color }}>
                        {formatVND(opt.preservedValueVND)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Tỷ lệ bảo toàn:</span>
                      <span className="font-bold text-xs" style={{ color: opt.color }}>
                        <CounterAnimation target={opt.preservedValuePct} />%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Chi phí phát sinh:</span>
                      <span className="font-semibold text-slate-300">
                        {opt.additionalCostVND > 0 ? formatVND(opt.additionalCostVND) : '0 Đ'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1 text-[11px] mb-4">
                    <p className="font-bold text-emerald-400">Ưu điểm:</p>
                    {opt.pros.map((p, i) => (
                      <p key={i} className="text-slate-300 pl-2">· {p}</p>
                    ))}
                    <p className="font-bold text-red-400 mt-2">Nhược điểm:</p>
                    {opt.cons.map((c, i) => (
                      <p key={i} className="text-slate-400 pl-2">· {c}</p>
                    ))}
                  </div>
                </div>

                {/* Approve Button */}
                <div>
                  {canApprove ? (
                    <button
                      onClick={() => handleApprove(opt.id as IncidentOption)}
                      className="w-full py-3 px-4 rounded-xl text-white font-bold text-xs md:text-sm transition-all shadow-md flex items-center justify-center gap-1.5 hover:scale-[1.02] active:scale-95"
                      style={{ backgroundColor: opt.color }}
                    >
                      <ThumbsUp className="w-4 h-4" />
                      Phê duyệt {opt.id} (Một chạm)
                    </button>
                  ) : (
                    <button
                      disabled
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-800 text-slate-500 font-semibold text-xs text-center cursor-not-allowed border border-slate-700/60"
                    >
                      Yêu cầu tài khoản Admin / Điều phối viên duyệt
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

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
