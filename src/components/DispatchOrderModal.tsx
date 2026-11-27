'use client';
import React from 'react';
import { CheckCircle2, Printer, X, ShieldCheck, Download, Plane, Snowflake, MapPin } from 'lucide-react';
import { formatVND } from '@/lib/mockData';

interface DispatchOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  approvedOption: string;
  approvedBy: string;
  approvedAt: string;
}

export default function DispatchOrderModal({
  isOpen,
  onClose,
  approvedOption,
  approvedBy,
  approvedAt
}: DispatchOrderModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-2xl bg-white text-slate-800 rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-white/80 hover:text-white p-1 rounded-full hover:bg-white/10 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shadow-inner">
              <ShieldCheck className="w-7 h-7 text-white" />
            </div>
            <div>
              <span className="text-xs bg-emerald-500/40 text-emerald-100 font-bold px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                LỆNH ĐIỀU PHỐI KHẨN CẤP · DISPATCH ORDER #DO-2026-089
              </span>
              <h2 className="text-xl font-black mt-1">Phê Duyệt Phương Án Ứng Cứu Chuỗi Lạnh</h2>
              <p className="text-xs text-emerald-100">Hệ thống Điều phối Thông minh RosaSync · HCM-UTE</p>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-sm">
          {/* Status banner */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 flex-shrink-0" />
              <div>
                <p className="font-bold text-emerald-900">
                  {approvedOption === 'PA2' ? 'Phương Án 2: Đổi Chuyến Bay Đêm JL758 + Bù Lạnh Cấp Tốc' : `Phương Án Đã Phê Duyệt: ${approvedOption}`}
                </p>
                <p className="text-xs text-emerald-700 mt-0.5">
                  Người phê duyệt: <strong>{approvedBy}</strong> · Thời gian: <strong>{approvedAt}</strong>
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-300">
              TRẠNG THÁI: ĐANG THỰC THI (ACTIVE)
            </span>
          </div>

          {/* Key Dispatch Instructions */}
          <div className="border border-slate-200 rounded-2xl p-4 space-y-3 bg-slate-50/50">
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider text-slate-500">
              Chi tiết Chỉ Lệnh Điều Phối Đa Phương Thức
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="bg-white p-3 rounded-xl border border-slate-200/80 space-y-1">
                <p className="text-slate-500 flex items-center gap-1.5 font-semibold">
                  <Plane className="w-4 h-4 text-indigo-600" /> Hàng Không (Chuyến bay mới)
                </p>
                <p className="font-bold text-slate-800 text-sm">Japan Airlines · JL758</p>
                <p className="text-slate-600">Cut-off time: <strong>23:30</strong> (Gốc: 20:00)</p>
                <p className="text-slate-600">Giờ cất cánh: <strong>02:00 sáng mai</strong></p>
              </div>

              <div className="bg-white p-3 rounded-xl border border-slate-200/80 space-y-1">
                <p className="text-slate-500 flex items-center gap-1.5 font-semibold">
                  <Snowflake className="w-4 h-4 text-cyan-600" /> Kho Lạnh Cấp Tốc (Tân Sơn Nhất)
                </p>
                <p className="font-bold text-slate-800 text-sm">Kho TCS Cargo Tân Sơn Nhất</p>
                <p className="text-slate-600">Dải nhiệt hạ cấp tốc: <strong>12°C – 14°C</strong></p>
                <p className="text-slate-600">Thời gian làm lạnh bù: <strong>1.5 – 2 giờ</strong></p>
              </div>
            </div>
          </div>

          {/* Financial summary */}
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl p-4">
            <h4 className="font-bold text-emerald-950 text-xs uppercase tracking-wider mb-2">
              Chỉ Số Kinh Tế Sau Phê Duyệt
            </h4>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-white p-2.5 rounded-xl border border-emerald-100 shadow-sm">
                <p className="text-[11px] text-slate-500">Chi phí phát sinh</p>
                <p className="font-bold text-red-600 text-sm mt-0.5">{formatVND(14000000)}</p>
                <p className="text-[10px] text-slate-400">Đổi vé & thuê kho</p>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-emerald-100 shadow-sm">
                <p className="text-[11px] text-slate-500">Giá trị bảo toàn</p>
                <p className="font-bold text-emerald-700 text-sm mt-0.5">{formatVND(170000000)}</p>
                <p className="text-[10px] text-slate-400">Tỷ lệ: 82 - 85%</p>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-emerald-100 shadow-sm">
                <p className="text-[11px] text-slate-500">Bảo toàn so với PA1</p>
                <p className="font-bold text-indigo-700 text-sm mt-0.5">+{formatVND(100000000)}</p>
                <p className="text-[10px] text-slate-400">Tránh mất 130 tr</p>
              </div>
            </div>
          </div>

          {/* Electronic signatures */}
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100 text-xs">
            <div>
              <p className="text-slate-500">Người ra quyết định (Admin):</p>
              <p className="font-bold text-slate-800 text-sm mt-1">{approvedBy}</p>
              <p className="text-[10px] text-emerald-600 font-mono">Đã ký điện tử e-Sign SHA-256</p>
            </div>
            <div className="text-right">
              <p className="text-slate-500">Đơn vị tiếp nhận vận hành:</p>
              <p className="font-bold text-slate-800 text-sm mt-1">Đội xe lạnh 3PL · Xe 49C-188.42</p>
              <p className="text-[10px] text-slate-500">Đã gửi SMS & Notification cho Tài xế</p>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex justify-between items-center gap-3">
          <span className="text-xs text-slate-500 hidden sm:inline">
            Lệnh được lưu trữ an toàn trên máy chủ RosaSync Supabase.
          </span>
          <div className="flex gap-2 w-full sm:w-auto">
            <button
              onClick={() => window.print()}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-100 transition-all shadow-sm"
            >
              <Printer className="w-4 h-4" /> In Lệnh
            </button>
            <button
              onClick={onClose}
              className="flex-1 sm:flex-none px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm shadow-emerald-600/20"
            >
              Đóng & Tiếp tục Giám sát
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
