'use client';
import React, { useState, useEffect } from 'react';
import { Phone, PhoneOff, Mic, MicOff, Volume2, VolumeX, User, ShieldCheck } from 'lucide-react';

interface PhoneCallModalProps {
  isOpen: boolean;
  onClose: () => void;
  driverName?: string;
  driverPhone?: string;
  vehicleId?: string;
}

export default function PhoneCallModal({
  isOpen,
  onClose,
  driverName = 'Phan Thế Quân',
  driverPhone = '0912-345-678',
  vehicleId = 'DL-79B'
}: PhoneCallModalProps) {
  const [callDuration, setCallDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(true);
  const [callState, setCallState] = useState<'CONNECTING' | 'CONNECTED'>('CONNECTING');

  useEffect(() => {
    if (!isOpen) {
      setCallDuration(0);
      setCallState('CONNECTING');
      return;
    }
    const connectTimer = setTimeout(() => {
      setCallState('CONNECTED');
    }, 1800);

    const interval = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);

    return () => {
      clearTimeout(connectTimer);
      clearInterval(interval);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-sm bg-gradient-to-b from-slate-900 via-slate-800 to-slate-950 text-white rounded-3xl p-6 shadow-2xl border border-slate-700/60 relative overflow-hidden flex flex-col items-center">
        {/* Signal indicator */}
        <div className="w-full flex justify-between items-center text-xs text-slate-400 mb-6">
          <span className="flex items-center gap-1.5 font-mono text-[11px]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            VoIP Encrypted · 3PL Channel
          </span>
          <span className="bg-slate-800/80 px-2 py-0.5 rounded text-[10px] text-slate-300">Xe {vehicleId}</span>
        </div>

        {/* Avatar */}
        <div className="relative mb-4">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center shadow-lg border-2 border-white/20">
            <User className="w-12 h-12 text-white" />
          </div>
          {callState === 'CONNECTING' && (
            <div className="absolute inset-0 rounded-full border-4 border-emerald-400/40 animate-ping" />
          )}
        </div>

        {/* Driver info */}
        <h3 className="text-xl font-bold text-white tracking-wide">{driverName}</h3>
        <p className="text-xs text-slate-400 mt-0.5">Tài xế Xe Lạnh Tuyến Đà Lạt - TSN</p>
        <p className="text-sm font-mono text-emerald-400 mt-1">{driverPhone}</p>

        {/* Call status / timer */}
        <div className="my-6">
          {callState === 'CONNECTING' ? (
            <p className="text-sm text-amber-300 animate-pulse font-medium">Đang kết nối tới xe DL-79B...</p>
          ) : (
            <div className="flex flex-col items-center gap-1">
              <span className="text-2xl font-mono font-bold text-white tracking-wider">
                {formatTimer(callDuration)}
              </span>
              <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Cuộc gọi khẩn cấp đã kết nối
              </span>
            </div>
          )}
        </div>

        {/* Live Audio Waves Simulation */}
        <div className="flex items-center gap-1.5 h-8 mb-6">
          {[40, 75, 90, 50, 100, 65, 80, 45, 95, 60, 30].map((height, i) => (
            <div
              key={i}
              className="w-1 bg-emerald-400/80 rounded-full transition-all duration-300"
              style={{
                height: callState === 'CONNECTED' ? `${height}%` : '20%',
                animation: callState === 'CONNECTED' ? `pulse 1.${i}s infinite alternate` : 'none'
              }}
            />
          ))}
        </div>

        {/* Telemetry quick note */}
        <div className="w-full bg-slate-800/80 border border-slate-700/60 rounded-xl p-3 text-xs text-slate-300 mb-6 space-y-1">
          <p className="font-semibold text-amber-300 flex items-center gap-1">
            📍 Vị trí: Km 112, Đèo Bảo Lộc (Đang dừng)
          </p>
          <p className="text-[11px] text-slate-400">
            Nhiệt độ thùng xe: <strong>22.5°C</strong> · Đang chờ chỉ thị rẽ nhánh hoặc chờ đèo thông.
          </p>
        </div>

        {/* Control Buttons */}
        <div className="grid grid-cols-3 gap-4 w-full mb-4">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`p-3 rounded-2xl flex flex-col items-center gap-1 text-xs transition-all ${
              isMuted ? 'bg-red-500/20 text-red-400 border border-red-500/40' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            <span>{isMuted ? 'Tắt mic' : 'Mic'}</span>
          </button>

          <button
            onClick={() => setIsSpeaker(!isSpeaker)}
            className={`p-3 rounded-2xl flex flex-col items-center gap-1 text-xs transition-all ${
              isSpeaker ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {isSpeaker ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            <span>Loa ngoài</span>
          </button>

          <button
            onClick={onClose}
            className="p-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white flex flex-col items-center gap-1 text-xs transition-all shadow-lg shadow-red-600/30"
          >
            <PhoneOff className="w-5 h-5" />
            <span>Kết thúc</span>
          </button>
        </div>
      </div>
    </div>
  );
}
