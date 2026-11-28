'use client';
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import type { FlowerAnalysisResult } from '@/types';
import {
  Camera, Upload, CheckCircle2, XCircle, AlertTriangle, QrCode,
  Printer, RefreshCw, FileCheck, ShieldAlert,
  Leaf, Trash2, ArrowUpRight, HelpCircle, SwitchCamera, Video, VideoOff
} from 'lucide-react';
import { TEST_SAMPLES_MADR } from '@/lib/agricultureDataset';

function QRPrintModal({
  isOpen,
  onClose,
  lotCode,
  analysis
}: {
  isOpen: boolean;
  onClose: () => void;
  lotCode: string;
  analysis: FlowerAnalysisResult | null;
}) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-md bg-white text-slate-800 rounded-3xl p-6 shadow-2xl border border-slate-200">
        <div className="text-center mb-4">
          <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-300">
            CHỨNG THƯ & TEM QR KIỂM DỊCH THỰC VẬT XUẤT KHẨU
          </span>
          <h3 className="text-xl font-black text-slate-900 mt-2 font-mono">{lotCode}</h3>
          <p className="text-xs text-slate-500">Chuẩn xuất khẩu Sân bay Tokyo Narita (JL752)</p>
        </div>

        {/* QR Ticket Sticker Design */}
        <div className="bg-gradient-to-b from-emerald-50 to-white border-2 border-dashed border-emerald-400 rounded-2xl p-5 my-4 text-center space-y-3">
          <div className="flex justify-between items-center text-[10px] text-slate-500 border-b border-emerald-200 pb-2">
            <span className="font-bold text-slate-700">ROSASYNC COLD CHAIN LOGISTICS</span>
            <span className="font-black text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
              BSI LEVEL 2 · PASS
            </span>
          </div>

          {/* SVG QR */}
          <div className="bg-white p-3 rounded-2xl border border-slate-200 inline-block shadow-md">
            <svg width="130" height="130" viewBox="0 0 120 120">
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
              {[0,1,0,1,1,0,1].map((v,i) => v ? <rect key={i} x={46+i*7} y={8} width="5" height="5" fill="black" /> : null)}
              {[1,0,1,0,1,1,0].map((v,i) => v ? <rect key={i} x={46+i*7} y={16} width="5" height="5" fill="black" /> : null)}
              {[1,1,0,1,0,1,1].map((v,i) => v ? <rect key={i} x={46+i*7} y={24} width="5" height="5" fill="black" /> : null)}
              {[0,1,1,0,1,0,1,0,1,1].map((v,i) => v ? <rect key={i} x={8+i*11} y={48} width="8" height="5" fill="black" /> : null)}
              {[1,0,1,1,0,1,0,1,0,1].map((v,i) => v ? <rect key={i} x={8+i*11} y={58} width="8" height="5" fill="black" /> : null)}
              {[1,0,0,1,0,1,1,0].map((v,i) => v ? <rect key={i} x={46+i*9} y={82} width="6" height="5" fill="black" /> : null)}
              {[0,1,1,0,1,0,0,1].map((v,i) => v ? <rect key={i} x={46+i*9} y={92} width="6" height="5" fill="black" /> : null)}
            </svg>
            <p className="font-mono font-bold text-xs text-slate-900 mt-1">{lotCode}</p>
          </div>

          <div className="text-left text-xs space-y-1 bg-white p-3 rounded-xl border border-slate-200">
            <p><strong>Giống hoa:</strong> Lan Hồ Điệp (Phalaenopsis Class A)</p>
            <p><strong>Nguồn gốc:</strong> HTX Hoa Đà Lạt - Lô 04, Trại Mát</p>
            <p><strong>Độ nở BSI:</strong> Level 2 (Góc mở {analysis?.petalAngleDegree || 18.5}° · Tin cậy {analysis?.bsiConfidence || 94.6}%)</p>
            <p><strong>Kiểm dịch:</strong> {analysis?.disease.nameVi || 'Sạch bệnh 100%'}</p>
            <p><strong>Tiêu chuẩn:</strong> QCVN 01-19:2010/BNNPTNT & TCCS 08:2020</p>
            <p><strong>Làm lạnh sơ bộ:</strong> 13°C – 15°C trong 2.0 giờ</p>
            <p><strong>Phương tiện:</strong> Xe lạnh 3PL 49C-188.42 → Sân bay TSN</p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => window.print()}
            className="flex-1 flex items-center justify-center gap-1.5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-600/30"
          >
            <Printer className="w-4 h-4" /> In Tem Nhãn Dán Thùng Xốp
          </button>
          <button
            onClick={onClose}
            className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}

export default function FarmApp() {
  const { lot } = useApp();
  
  // State ảnh tải lên & phân tích
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<FlowerAnalysisResult | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  // State Camera thực địa
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [cameraFacing, setCameraFacing] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [showAiGuide, setShowAiGuide] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mở luồng Camera WebRTC (Camera sau/trước)
  const startCamera = async (facing: 'environment' | 'user' = cameraFacing) => {
    setCameraError(null);
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCameraActive(true);
      setCameraFacing(facing);
      setUploadedImage(null);
    } catch (err: any) {
      console.error('Camera access error:', err);
      setCameraError('Không thể mở camera thiết bị (Vui lòng cấp quyền truy cập máy ảnh hoặc sử dụng tính năng tải ảnh).');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
    setCameraError(null);
  };

  const switchCamera = () => {
    const nextFacing = cameraFacing === 'environment' ? 'user' : 'environment';
    startCamera(nextFacing);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const base64 = canvas.toDataURL('image/jpeg', 0.92);
    setUploadedImage(base64);
    const timeCode = new Date().toLocaleTimeString('vi-VN').replace(/:/g, '-');
    const photoName = `LiveCam_LanHoDiep_${timeCode}.jpg`;
    setUploadedFileName(photoName);
    stopCamera();
    analyzeFlowerImage(base64, photoName);
  };

  // Dọn dẹp stream camera khi thoát component
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, []);

  // Gọi API AI phân tích ảnh
  const analyzeFlowerImage = useCallback(async (imageBase64: string, fileName: string) => {
    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/ai/flower-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          fileName
        })
      });
      const data = await res.json();
      if (data.success && data.data) {
        setAnalysisResult(data.data);
      }
    } catch (err) {
      console.error('Flower analysis API error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  // Chạy mẫu thử nghiệm chuẩn từ Bộ NN&PTNT
  const handleSelectSample = async (sampleId: string) => {
    stopCamera();
    setIsAnalyzing(true);
    setUploadedFileName(`Mau_Thu_Nghiem_${sampleId}.png`);
    try {
      const res = await fetch('/api/ai/flower-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sampleId })
      });
      const data = await res.json();
      if (data.success && data.data) {
        setAnalysisResult(data.data);
        if (data.data.imageUrl) {
          setUploadedImage(data.data.imageUrl);
        }
      }
    } catch (err) {
      console.error('Sample run error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Xử lý khi người dùng chọn file ảnh từ máy tính hoặc điện thoại
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      stopCamera();
      processSelectedFile(file);
    }
  };

  const processSelectedFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setUploadedImage(base64);
      setUploadedFileName(file.name);
      analyzeFlowerImage(base64, file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    stopCamera();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      processSelectedFile(file);
    }
  };

  const handleClearImage = () => {
    stopCamera();
    setUploadedImage(null);
    setUploadedFileName(null);
    setAnalysisResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const isExportEligible = analysisResult?.decision === 'EXPORT_PASS';
  const isQuarantineReject = analysisResult?.decision === 'QUARANTINE_REJECT';
  const isDomesticDowngrade = analysisResult?.decision === 'DOMESTIC_DOWNGRADE';

  const farmContent = (
    <div className="bg-[#070b14] text-white rounded-[40px] p-4 md:p-6 shadow-2xl border-4 border-slate-800 relative overflow-hidden flex flex-col justify-between max-w-sm sm:max-w-md mx-auto min-h-[760px]">
      {/* Top Mobile Status Bar */}
      <div className="flex justify-between items-center text-[11px] text-slate-400 mb-2 px-2">
        <span className="font-semibold text-white">09:41</span>
        <div className="w-24 h-3.5 bg-slate-900 rounded-full mx-auto" />
        <div className="flex items-center gap-1.5 font-mono text-[10px]">
          <span>5G</span>
          <span>100%</span>
        </div>
      </div>

      {/* App Header */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-slate-900 border border-cyan-500/30 p-0.5 shadow-md flex items-center justify-center overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="RosaSync" className="w-full h-full object-cover rounded-lg" />
          </div>
          <div>
            <span className="font-black text-white text-base tracking-wide block leading-none">RosaFarm</span>
            <span className="text-[9px] text-slate-400 font-medium">Giám Sát & Đánh Giá Nụ Hoa</span>
          </div>
        </div>
        <span className="text-[10px] bg-emerald-500/10 text-emerald-400 font-bold px-2 py-0.5 rounded-full border border-emerald-500/20">
          HTX Đà Lạt • Lô 04
        </span>
      </div>

      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />

      {/* Camera Error Alert */}
      {cameraError && (
        <div className="mb-2 bg-red-950/80 border border-red-700/80 text-red-200 rounded-2xl p-2.5 text-[11px] flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
            {cameraError}
          </span>
          <button onClick={() => setCameraError(null)} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {/* Upload Zone / Live Camera Viewfinder */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative rounded-3xl bg-[#0b1120] border-2 transition-all p-3 overflow-hidden mb-3 shadow-inner ${
          isDragging ? 'border-blue-500 bg-blue-950/20' : 'border-slate-800'
        }`}
      >
        {/* Top Header inside frame */}
        <div className="flex items-center justify-between mb-2">
          <span className="bg-emerald-950/80 text-emerald-400 font-mono font-bold text-[10px] tracking-wider uppercase px-2.5 py-0.5 rounded-full border border-emerald-800/80 inline-flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            {isCameraActive ? 'LIVE WEBRTC CAMERA' : 'AI TARGET: NỤ GỐC SỐ 1'}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAiGuide(true)}
              className="text-[10px] text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1 underline underline-offset-2"
              title="Tìm hiểu cách AI nhận diện và tiêu chuẩn Bộ NN&PTNT"
            >
              <HelpCircle className="w-3 h-3" />
              <span>Cơ chế AI?</span>
            </button>
            {uploadedFileName && !isCameraActive && (
              <span className="text-[10px] text-slate-400 font-mono truncate max-w-[100px]">
                {uploadedFileName}
              </span>
            )}
          </div>
        </div>

        {/* Viewport: Live Camera Feed or Upload Box or Image Display */}
        <div className="relative w-full h-56 bg-[#050811] rounded-2xl flex items-center justify-center overflow-hidden border border-slate-800/80">
          {isCameraActive ? (
            /* Live Camera Stream */
            <div className="relative w-full h-full bg-black">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              {/* Camera Overlays */}
              <div className="absolute top-2 right-2 flex items-center gap-1.5 z-10">
                <button
                  type="button"
                  onClick={switchCamera}
                  className="p-1.5 rounded-xl bg-black/60 text-white hover:bg-black/90 border border-slate-700 backdrop-blur-md"
                  title="Đổi camera trước / sau"
                >
                  <SwitchCamera className="w-4 h-4 text-cyan-400" />
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="p-1.5 rounded-xl bg-black/60 text-white hover:bg-black/90 border border-slate-700 backdrop-blur-md"
                  title="Đóng camera"
                >
                  <VideoOff className="w-4 h-4 text-red-400" />
                </button>
              </div>

              {/* Shutter Button floating inside camera */}
              <div className="absolute bottom-3 inset-x-0 flex justify-center z-10">
                <button
                  type="button"
                  onClick={capturePhoto}
                  className="px-5 py-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black text-xs shadow-xl flex items-center gap-2 active:scale-95 transition-transform"
                >
                  <Camera className="w-4 h-4" />
                  <span>Chụp &amp; Phân Tích Ngay</span>
                </button>
              </div>
            </div>
          ) : uploadedImage ? (
            <div className="relative w-full h-full flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={uploadedImage}
                alt="Ảnh nụ hoa đã tải lên"
                className={`w-full h-full object-contain transition-all duration-300 ${
                  analysisResult && !analysisResult.imageQualityOk ? 'blur-sm opacity-50' : ''
                }`}
              />

              {/* Angle Tag if detected */}
              {analysisResult && (
                <div className="absolute top-2 right-2 bg-black/80 backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-mono text-yellow-400 font-bold border border-yellow-400/40">
                  GÓC: {analysisResult.petalAngleDegree}°
                </div>
              )}
            </div>
          ) : (
            /* Upload / Camera Choices */
            <div className="flex flex-col items-center justify-center p-4 text-center w-full h-full gap-2">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => startCamera('environment')}
                  className="w-12 h-12 rounded-2xl bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 hover:scale-110 transition-transform shadow-md"
                  title="Bật camera chụp ảnh hoa trực tiếp"
                >
                  <Camera className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400 hover:scale-110 transition-transform shadow-md"
                  title="Chọn file ảnh từ máy"
                >
                  <Upload className="w-6 h-6" />
                </button>
              </div>
              <p className="font-bold text-xs text-white">
                Chụp ảnh nụ hoa bằng Camera hoặc Tải file lên
              </p>
              <p className="text-[10px] text-slate-400">
                AI sẽ tự động kiểm tra đối tượng, đo góc nụ BSI &amp; rà soát bệnh hại kiểm dịch
              </p>
            </div>
          )}

          {/* 4 Viewfinder Target Brackets */}
          <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-emerald-400 pointer-events-none" />
          <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-emerald-400 pointer-events-none" />
          <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-emerald-400 pointer-events-none" />
          <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-emerald-400 pointer-events-none" />

          {/* Scanning Line Animation */}
          {isAnalyzing && (
            <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-pulse top-1/2 -translate-y-1/2 shadow-lg shadow-emerald-400/50" />
          )}

          {/* Bottom tag inside viewfinder */}
          {analysisResult && !isCameraActive && (
            <div className="absolute bottom-2 inset-x-2 flex justify-between items-center text-[10px] px-1 pointer-events-none">
              <span className="text-slate-300 font-mono bg-black/70 px-1.5 py-0.5 rounded">
                BSI CẤP {analysisResult.bsiLevel}
              </span>
              <span className={`font-bold px-2 py-0.5 rounded border ${
                isExportEligible
                  ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/40'
                  : isQuarantineReject
                  ? 'bg-red-950/90 text-red-300 border-red-500/40'
                  : 'bg-amber-950/90 text-amber-300 border-amber-500/40'
              }`}>
                TIN CẬY {analysisResult.bsiConfidence}%
              </span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 mt-2.5">
          <button
            type="button"
            onClick={() => {
              if (isCameraActive) capturePhoto();
              else startCamera('environment');
            }}
            className="flex-1 py-2.5 px-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 active:scale-95"
          >
            <Camera className="w-4 h-4" />
            <span>{isCameraActive ? 'Chụp Ngay' : 'Mở Camera Trực Tiếp'}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 py-2.5 px-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 active:scale-95"
          >
            <Upload className="w-4 h-4" />
            <span>Tải Ảnh Từ File</span>
          </button>

          {uploadedImage && (
            <>
              <button
                type="button"
                onClick={() => {
                  if (uploadedImage && uploadedFileName) {
                    analyzeFlowerImage(uploadedImage, uploadedFileName);
                  }
                }}
                disabled={isAnalyzing}
                className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all border border-slate-700 flex items-center justify-center gap-1.5 disabled:opacity-50"
                title="Quét lại"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${isAnalyzing ? 'animate-spin' : ''}`} />
              </button>

              <button
                type="button"
                onClick={handleClearImage}
                className="py-2.5 px-3 bg-slate-800 hover:bg-red-950/70 text-slate-400 hover:text-red-400 rounded-xl text-xs font-bold transition-all border border-slate-700"
                title="Xóa ảnh"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Bộ Ảnh Thử Nghiệm Chuẩn Bộ NN&PTNT (1 Chạm Đánh Giá Nhanh) */}
      <div className="mb-3 bg-[#0b1120] rounded-2xl p-3 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <span className="flex items-center gap-1.5 text-cyan-400">
            <Leaf className="w-3.5 h-3.5" />
            Mẫu Thử Nghiệm Kiểm Định Nhanh:
          </span>
          <span className="text-[10px] text-slate-400 font-normal">Bấm để kiểm tra AI</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {[
            {
              id: 'sample-bsi2-pass',
              icon: '🌸',
              title: 'BSI 2 (18.5°)',
              sub: 'Nụ hé chuẩn xuất khẩu',
              badge: 'ĐẠT CHUẨN',
              badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
              btnColor: 'bg-emerald-950/40 border-emerald-500/40 hover:bg-emerald-900/50 hover:border-emerald-400'
            },
            {
              id: 'sample-botrytis-fail',
              icon: '🍄',
              title: 'Nấm Botrytis',
              sub: 'Mốc xám đốm nụ hoa',
              badge: 'CÁCH LY',
              badgeColor: 'bg-red-500/20 text-red-300 border-red-500/30',
              btnColor: 'bg-red-950/40 border-red-500/40 hover:bg-red-900/50 hover:border-red-400'
            },
            {
              id: 'sample-anthracnose-fail',
              icon: '🍂',
              title: 'Thán Thư',
              sub: 'Colletotrichum hoại tử',
              badge: 'TỪ CHỐI',
              badgeColor: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
              btnColor: 'bg-orange-950/40 border-orange-500/40 hover:bg-orange-900/50 hover:border-orange-400'
            },
            {
              id: 'sample-budblast-downgrade',
              icon: '🍁',
              title: 'Vàng Nụ Sốc Nhiệt',
              sub: 'Bán sỉ kênh nội địa',
              badge: 'HẠ CẤP',
              badgeColor: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
              btnColor: 'bg-yellow-950/40 border-yellow-500/40 hover:bg-yellow-900/50 hover:border-yellow-400'
            },
            {
              id: 'sample-bsi3-open',
              icon: '🌺',
              title: 'Nở Bung (34°)',
              sub: 'Quá độ nở vận chuyển',
              badge: 'QUÁ NỞ',
              badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
              btnColor: 'bg-purple-950/40 border-purple-500/40 hover:bg-purple-900/50 hover:border-purple-400'
            },
            {
              id: 'sample-non-orchid',
              icon: '❌',
              title: 'Ảnh Không Phải Hoa',
              sub: 'Người, xe, vật thể lạ',
              badge: 'TỪ CHỐI AI',
              badgeColor: 'bg-slate-700/50 text-slate-300 border-slate-600',
              btnColor: 'bg-slate-900/80 border-slate-700 hover:bg-slate-800 hover:border-slate-600'
            }
          ].map(s => (
            <button
              key={s.id}
              type="button"
              onClick={() => handleSelectSample(s.id)}
              className={`p-2.5 rounded-2xl border text-left transition-all flex flex-col justify-between group active:scale-[0.98] ${s.btnColor}`}
            >
              <div className="flex items-start justify-between gap-1">
                <span className="text-sm">{s.icon}</span>
                <span className={`text-[9px] font-mono font-extrabold px-1.5 py-0.5 rounded-full border ${s.badgeColor}`}>
                  {s.badge}
                </span>
              </div>
              <div className="mt-1.5">
                <p className="text-[11px] font-black text-white leading-tight">{s.title}</p>
                <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">{s.sub}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Modal Giải Thích Cơ Chế AI & Quy Chuẩn Kiểm Định Thực Vật */}
      {showAiGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#0b1120] border border-cyan-500/50 rounded-3xl p-6 max-w-lg w-full shadow-2xl text-xs space-y-3.5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">🔬</span>
                <h3 className="text-sm font-black text-white">Cơ Chế Nhận Diện AI &amp; Tiêu Chuẩn Xuất Khẩu</h3>
              </div>
              <button onClick={() => setShowAiGuide(false)} className="text-slate-400 hover:text-white text-base">✕</button>
            </div>

            <div className="space-y-3 text-slate-300 leading-relaxed">
              <div className="bg-[#070b14] p-3 rounded-2xl border border-slate-800">
                <p className="font-bold text-cyan-400 mb-1">1. Tầng 1 — Lọc Đối Tượng &amp; Phân Đoạn Cánh (YOLOv8-Seg):</p>
                <p className="text-[11px]">
                  Kiểm định xem hình ảnh có thực sự là nụ hoa Lan Hồ Điệp (Phalaenopsis) không. Nếu người dùng tải lên hình con người, xe cộ, đồ vật linh tinh hoặc ảnh mờ dưới ngưỡng (blur &lt; 0.70), AI sẽ <strong>TỪ CHỐI NHẬN DIỆN</strong> và không cấp mã QR xuất khẩu.
                </p>
              </div>

              <div className="bg-[#070b14] p-3 rounded-2xl border border-slate-800">
                <p className="font-bold text-emerald-400 mb-1">2. Tầng 2 — Đo Góc Nụ BSI (Bud Size Index Cấp 1–5):</p>
                <p className="text-[11px]">
                  Bóc tách đường bao cánh hoa của nụ gốc số 1 để tính góc mở &theta;. Độ chín thu hoạch tối ưu xuất khẩu đi Nhật Bản (Tokyo Narita / Haneda) là <strong>BSI Cấp 2 (15° – 25°)</strong>. Lúc này nụ vừa hé vàng, chuyển hóa năng lượng hô hấp chậm nhất, bảo quản lạnh 14°C tối ưu nhất suốt chuyến bay 12h.
                </p>
              </div>

              <div className="bg-[#070b14] p-3 rounded-2xl border border-slate-800">
                <p className="font-bold text-red-400 mb-1">3. Tầng 3 — Kiểm Dịch Thực Vật (QCVN 01-19:2010/BNNPTNT):</p>
                <p className="text-[11px]">
                  Mô hình ResNet50-MADR / Gemini 3 Flash Vision quét từng vi điểm cánh hoa để phát hiện vết nấm <em>Botrytis cinerea</em> (mốc xám), <em>Colletotrichum</em> (thán thư) hoặc thối nhũn vi khuẩn. Nếu phát hiện vi phạm, hệ thống tự động gắn cờ <strong>CÁCH LY KIỂM DỊCH</strong> và đình chỉ xuất hàng.
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowAiGuide(false)}
              className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl text-xs"
            >
              Đã Hiểu
            </button>
          </div>
        </div>
      )}

      {/* Result Section */}
      {analysisResult ? (
        <div className="space-y-2 mb-3 animate-fadeIn">
          {/* Decision Banner */}
          <div className={`rounded-2xl p-3 border shadow-md transition-all ${
            isExportEligible
              ? 'bg-emerald-950/80 border-emerald-500/70 text-emerald-100'
              : isQuarantineReject
              ? 'bg-red-950/80 border-red-500/70 text-red-100'
              : 'bg-amber-950/80 border-amber-500/70 text-amber-100'
          }`}>
            <div className="flex items-start gap-2">
              {isExportEligible && <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />}
              {isQuarantineReject && <ShieldAlert className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />}
              {isDomesticDowngrade && <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />}
              <div>
                <p className="font-black text-xs tracking-tight">
                  {analysisResult.decisionTitle}
                </p>
                <p className="text-[11px] mt-1 leading-snug opacity-90">
                  {analysisResult.decisionDetail}
                </p>
              </div>
            </div>
          </div>

          {/* Plant Pathology & MADR Regulations Card */}
          <div className="bg-[#0b1120] rounded-2xl border border-slate-800 p-3 text-xs space-y-1.5">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-1.5">
              <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                <FileCheck className="w-3.5 h-3.5 text-blue-400" />
                TIÊU CHUẨN BỘ NÔNG NGHIỆP & PTNT
              </span>
              <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                QCVN 01-19:2010
              </span>
            </div>

            <div className="space-y-1 pt-0.5 text-[11px]">
              <div className="flex items-start justify-between gap-2">
                <span className="text-slate-400">Tình trạng bệnh:</span>
                <span className="font-bold text-right" style={{ color: analysisResult.disease.color }}>
                  {analysisResult.disease.nameVi}
                </span>
              </div>
              <div className="flex items-start justify-between gap-2">
                <span className="text-slate-400">Tên khoa học:</span>
                <span className="font-mono italic text-slate-300 text-right text-[10px]">
                  {analysisResult.disease.nameScientific}
                </span>
              </div>
              <div className="flex items-start justify-between gap-2">
                <span className="text-slate-400">Kiểm dịch thực vật:</span>
                <span className={`font-bold text-right text-[10px] px-1.5 py-0.5 rounded ${
                  analysisResult.disease.quarantineRisk
                    ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                }`}>
                  {analysisResult.disease.quarantineRisk ? '⚠️ ĐỐI TƯỢNG KIỂM DỊCH' : '✔ AN TOÀN KIỂM DỊCH'}
                </span>
              </div>
              <div className="flex items-start justify-between gap-2">
                <span className="text-slate-400">Khuyến nghị xử lý:</span>
                <span className="text-slate-300 text-right text-[10px] max-w-[200px] leading-tight">
                  {analysisResult.disease.actionRecommendation}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Empty State Hint */
        <div className="bg-[#0b1120] rounded-2xl border border-slate-800 p-4 text-center mb-3">
          <p className="text-xs text-slate-400">
            Chưa có hình ảnh nụ hoa. Vui lòng bấm <strong>Tải Ảnh Hoa Lên</strong> để hệ thống AI tự động phân tích độ nở BSI và kiểm tra bệnh hại thực vật.
          </p>
        </div>
      )}

      {/* Backward Schedule */}
      <div className="bg-[#0b1120] rounded-2xl border border-slate-800 p-3 mb-3 text-xs space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800 pb-1">
          <span>LẬP LỊCH NGƯỢC (BAY JL752 23:00)</span>
          <span className="text-yellow-400 font-mono">BUFFER +90P</span>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded">06:30</span>
            <span className="text-slate-300 font-medium">Cắt hoa tại ruộng Đà Lạt</span>
            <span className="text-[10px] text-slate-500">BSI Cấp 2</span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-mono text-blue-400 font-bold bg-blue-500/10 px-2 py-0.5 rounded">08:00</span>
            <span className="text-slate-300 font-medium">Làm lạnh sơ bộ (Precooling)</span>
            <span className="text-[10px] text-slate-500">14°C trong 2h</span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-mono text-purple-400 font-bold bg-purple-500/10 px-2 py-0.5 rounded">10:30</span>
            <span className="text-slate-300 font-medium">Xe lạnh 3PL nhận hàng</span>
            <span className="text-[10px] text-emerald-400 font-bold">Zero-Wait</span>
          </div>
        </div>
      </div>

      {/* QR Lot ID Button */}
      <div>
        {isExportEligible ? (
          <button
            onClick={() => setIsQrModalOpen(true)}
            className="w-full py-3 px-4 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-2xl font-black text-xs md:text-sm tracking-wide shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-95"
          >
            <QrCode className="w-5 h-5" />
            <span>In Tem QR Lot ID Xuất Khẩu: {lot.lotCode}</span>
          </button>
        ) : (
          <button
            disabled
            className="w-full py-3 px-4 bg-slate-800 text-slate-500 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 cursor-not-allowed border border-slate-700/60"
          >
            <XCircle className="w-4 h-4 text-red-400" />
            <span>
              {analysisResult 
                ? 'Khóa In Mã QR — Hoa Không Đạt Chuẩn Xuất Khẩu' 
                : 'Vui Lòng Tải Ảnh Lên Để Đánh Giá'}
            </span>
          </button>
        )}
      </div>

      <QRPrintModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        lotCode={lot.lotCode}
        analysis={analysisResult}
      />
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      {/* Top Banner */}
      <div className="bg-[#0b1120] rounded-2xl p-4 border border-slate-800 shadow-xl">
        <h2 className="text-base font-black text-white flex items-center gap-2">
          <span>RosaFarm — AI Vision & Chẩn Đoán Bệnh Hoa Lan Hồ Điệp</span>
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Tiêu chuẩn kiểm dịch thực vật <strong>Bộ Nông nghiệp & PTNT Việt Nam (QCVN 01-19:2010)</strong>
        </p>
      </div>

      {/* Main Farm Interface Rendering */}
      <div className="py-2 flex justify-center">
        {farmContent}
      </div>
    </div>
  );
}
