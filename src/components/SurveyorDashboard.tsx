'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { formatVND } from '@/lib/mockData';
import {
  formatTime,
  formatShortTime,
  formatDate,
  generateRealtimeTelemetry,
  generateAuditLogs,
  AuditDataRow
} from '@/lib/realtime';
import {
  Database,
  FileSpreadsheet,
  Download,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Thermometer,
  Activity,
  Truck,
  Calendar,
  Search,
  Filter,
  ShieldCheck,
  FileText,
  Printer,
  RefreshCw,
  SlidersHorizontal,
  ChevronRight,
  TrendingDown,
  Layers,
  MapPin,
  Package,
  Award
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine
} from 'recharts';

export default function SurveyorDashboard() {
  const {
    currentUser,
    lot,
    allLots,
    selectedLotId,
    setSelectedLotId,
    schedule,
    iot,
    incident,
    rosaClock,
    activeCheckpoint,
    fleet,
    selectedVehicleId,
    setSelectedVehicleId,
    activeVehicle
  } = useApp();

  // Clock state: Ticking every second
  const [liveNow, setLiveNow] = useState<Date>(new Date());
  useEffect(() => {
    const timer = setInterval(() => setLiveNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const [activeTab, setActiveTab] = useState<'master' | 'timeseries' | 'incidents' | 'certificate'>('timeseries');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SAFE' | 'WARNING'>('ALL');
  const [isExporting, setIsExporting] = useState(false);

  const isIncident = incident.isActive;
  const isApproved = !!incident.selectedOption;
  const currentTemp = iot.tempCurrent;
  const currentHumidity = iot.humidityCurrent;

  // Real-time Telemetry Data up to the exact current time
  const chartTelemetry = useMemo(() => {
    return generateRealtimeTelemetry(currentTemp, currentHumidity, isApproved, isIncident, liveNow);
  }, [currentTemp, currentHumidity, isApproved, isIncident, liveNow]);

  // Real-time Audit Table Logs
  const auditLogs = useMemo(() => {
    return generateAuditLogs(currentTemp, currentHumidity, isApproved, isIncident, liveNow);
  }, [currentTemp, currentHumidity, isApproved, isIncident, liveNow]);

  // Filtered Logs
  const filteredLogs = useMemo(() => {
    return auditLogs.filter(row => {
      const matchSearch = row.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          row.timestamp.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          row.statusText.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchSearch) return false;
      if (statusFilter === 'SAFE') return row.statusType === 'success' || row.statusType === 'info';
      if (statusFilter === 'WARNING') return row.statusType === 'danger';
      return true;
    });
  }, [auditLogs, searchQuery, statusFilter]);

  // CSV Export handler
  const handleExportCSV = () => {
    setIsExporting(true);
    const headers = ['Mã Log', 'Mốc Thời Gian', 'Ngày', 'Nhiệt Độ (°C)', 'Độ Ẩm (%)', 'Vận Tốc (km/h)', 'Vị Trí', 'Trạng Thái', 'Nguồn Báo Cáo'];
    const rows = filteredLogs.map(r => [
      r.id,
      r.timestamp,
      r.date,
      r.temp,
      r.humidity,
      r.vehicleSpeed,
      `"${r.location}"`,
      `"${r.statusText}"`,
      `"${r.reportedBy}"`
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `RosaSync_AuditData_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => setIsExporting(false), 800);
  };

  return (
    <div className="max-w-screen-2xl mx-auto px-4 md:px-6 py-6 space-y-6 text-slate-100">
      {/* =========================================================================
          EXECUTIVE AUDIT HEADER & REAL-TIME STATUS
         ========================================================================= */}
      <div className="bg-[#0b1120] border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="bg-amber-500/10 text-amber-300 text-xs font-bold px-3 py-1 rounded-full border border-amber-500/20 flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-amber-400" />
                CỔNG KIỂM ĐỊNH & QUẢN TRỊ DỮ LIỆU
              </span>
              <span className="bg-emerald-500/10 text-emerald-300 text-xs font-mono font-bold px-3 py-1 rounded-full border border-emerald-500/20 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                LIVE TIME: {formatTime(liveNow)}
              </span>
              <span className="text-xs text-slate-400 hidden sm:inline">
                {formatDate(liveNow)}
              </span>
            </div>

            <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">
              Sổ Cái Dữ Liệu Vi Khí Hậu & Giám Sát Chuỗi Lạnh
            </h1>
            <p className="text-xs text-slate-400">
              Chuyên viên kiểm định: <strong className="text-white">{currentUser?.name || 'Nguyễn Thành Lâm'}</strong> · {currentUser?.unit || 'Ban Giám sát & Quản trị Rủi ro Chuỗi Lạnh'}
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={handleExportCSV}
              disabled={isExporting}
              className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-emerald-600/20 flex items-center gap-2 hover:scale-[1.02] active:scale-95"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>{isExporting ? 'Đang xuất File...' : 'Xuất Dữ Liệu Excel / CSV'}</span>
            </button>
            <button
              onClick={() => setActiveTab('certificate')}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all border border-slate-700 flex items-center gap-2"
            >
              <Award className="w-4 h-4 text-purple-400" />
              <span>Chứng Thư Chuỗi Lạnh</span>
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          4 DATA KPI METRICS CARDS
         ========================================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="bg-[#0b1120] rounded-2xl p-4 border border-slate-800 shadow-xl">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-semibold">Dữ liệu vi khí hậu thu thập</span>
            <Database className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-2xl font-black text-white font-mono">{auditLogs.length * 184 + 20} <span className="text-xs font-normal text-slate-400">bản ghi</span></p>
          <p className="text-[11px] text-emerald-400 mt-0.5">● Toàn vẹn 100% thời gian thực</p>
        </div>

        {/* KPI 2 */}
        <div className={`rounded-2xl p-4 border shadow-xl ${
          currentTemp > 15 && !isApproved ? 'bg-red-950/30 border-red-800' : 'bg-[#0b1120] border-slate-800'
        }`}>
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-semibold">Nhiệt độ thùng xe lúc này</span>
            <Thermometer className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <p className={`text-2xl font-black font-mono ${currentTemp > 15 && !isApproved ? 'text-red-400' : 'text-emerald-400'}`}>
              {currentTemp}°C
            </p>
            <span className="text-[11px] text-slate-400">· Ẩm: {currentHumidity}%</span>
          </div>
          <p className="text-[11px] mt-0.5">
            {isApproved
              ? <span className="text-emerald-300 font-bold">✔ Đang bù lạnh (13-14°C)</span>
              : currentTemp > 15
                ? <span className="text-red-400 font-bold">⚠️ Vượt dải xuất khẩu 13-15°C</span>
                : <span className="text-emerald-400 font-medium">Chuẩn xuất khẩu Narita</span>}
          </p>
        </div>

        {/* KPI 3 */}
        <div className={`rounded-2xl p-4 border shadow-xl ${
          isIncident && !isApproved ? 'bg-amber-950/30 border-amber-800' : 'bg-[#0b1120] border-slate-800'
        }`}>
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-semibold">Nhật ký sự cố & xử lý</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-white font-mono">
            {isIncident ? (isApproved ? '1 Đã giải quyết' : '1 Đang xử lý') : '0 Không có sự cố'}
          </p>
          <p className="text-[11px] mt-0.5">
            {isIncident
              ? <span className="text-amber-300">Biên bản: Đèo Bảo Lộc Km 112</span>
              : <span className="text-slate-400">Toàn tuyến thông suốt</span>}
          </p>
        </div>

        {/* KPI 4 */}
        <div className="bg-[#0b1120] rounded-2xl p-4 border border-slate-800 shadow-xl">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-semibold">Tỷ lệ bảo toàn giá trị</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-emerald-400 font-mono">
            {isApproved ? '85%' : isIncident ? '42%' : '100%'}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Giá trị bảo lưu: <strong className="text-white">{formatVND(isApproved ? 170000000 : (isIncident ? 70000000 : lot.contractValueVND))}</strong>
          </p>
        </div>
      </div>

      {/* =========================================================================
          DATA SUB-NAVIGATION TABS
         ========================================================================= */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 flex-wrap">
        {[
          { key: 'timeseries' as const, label: 'Nhật Ký Đo Lạnh & Độ Ẩm (Time-Series)', icon: Activity },
          { key: 'master' as const, label: 'Dữ Liệu Lô Hàng & Xe Lạnh 3PL', icon: Truck },
          { key: 'incidents' as const, label: 'Hồ Sơ Sự Cố & Tổn Thất Thực Tế', icon: AlertTriangle },
          { key: 'certificate' as const, label: 'Báo Cáo Kiểm Định Xuất Khẩu Narita', icon: FileText }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/30'
                  : 'bg-[#0b1120] text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* =========================================================================
          TAB 1: TIME-SERIES CLIMATE TELEMETRY LOGS (THỜI GIAN THỰC)
         ========================================================================= */}
      {activeTab === 'timeseries' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Live AreaChart up to the exact current time */}
          <div className="bg-[#0b1120] rounded-3xl border border-slate-800 p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="font-black text-sm text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  <span>Đồ Thị Vi Khí Hậu Chạy Tới Mốc Thời Gian Thực ({formatShortTime(liveNow)})</span>
                </h3>
                <p className="text-[11px] text-slate-400">
                  Dữ liệu nhiệt độ và độ ẩm thùng xe ghi nhận liên tục theo hành trình thực tế
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span className="flex items-center gap-1.5"><span className="w-3 h-1 bg-emerald-400 rounded" /> Ngưỡng an toàn (13-15°C)</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-1 bg-cyan-400 rounded" /> Nhiệt độ thùng</span>
              </div>
            </div>

            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={chartTelemetry}>
                <defs>
                  <linearGradient id="surveyorTempGrad" x1="0%" y1="0%" x2="0%" y2="1">
                    <stop offset="5%" stopColor={isApproved ? '#10B981' : (isIncident ? '#EF4444' : '#06B6D4')} stopOpacity={0.4} />
                    <stop offset="95%" stopColor={isApproved ? '#10B981' : (isIncident ? '#EF4444' : '#06B6D4')} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis domain={[10, 26]} tick={{ fontSize: 11, fill: '#64748B' }} unit="°C" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#070b14', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '11px' }}
                  formatter={(val: unknown) => [`${val}°C`, 'Nhiệt độ']}
                />
                <ReferenceLine y={15} stroke="#10B981" strokeDasharray="4 2" label={{ value: 'Max 15°C', position: 'right', fontSize: 10, fill: '#10B981' }} />
                <ReferenceLine y={13} stroke="#10B981" strokeDasharray="4 2" label={{ value: 'Min 13°C', position: 'right', fontSize: 10, fill: '#10B981' }} />
                <Area
                  type="monotone"
                  dataKey="temp"
                  stroke={isApproved ? '#10B981' : (isIncident ? '#EF4444' : '#06B6D4')}
                  fill="url(#surveyorTempGrad)"
                  strokeWidth={3}
                  dot={{ fill: isApproved ? '#10B981' : (isIncident ? '#EF4444' : '#06B6D4'), r: 4 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Data Filter Bar & Table */}
          <div className="bg-[#0b1120] rounded-3xl border border-slate-800 p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm theo vị trí, mốc giờ, trạng thái..."
                  className="w-full bg-[#070b14] border border-slate-700 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5" /> Lọc:
                </span>
                {(['ALL', 'SAFE', 'WARNING'] as const).map(f => (
                  <button
                    key={f}
                    onClick={() => setStatusFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      statusFilter === f
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {f === 'ALL' ? 'Tất cả' : f === 'SAFE' ? 'Đạt chuẩn' : 'Cảnh báo'}
                  </button>
                ))}
              </div>
            </div>

            {/* Log Table */}
            <div className="overflow-x-auto rounded-2xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#070b14] text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Mã Log</th>
                    <th className="py-3 px-4">Mốc Thời Gian Thực</th>
                    <th className="py-3 px-4">Vị Trí Xe</th>
                    <th className="py-3 px-4 text-center">Nhiệt Độ (°C)</th>
                    <th className="py-3 px-4 text-center">Độ Ẩm (%)</th>
                    <th className="py-3 px-4 text-center">Vận Tốc (km/h)</th>
                    <th className="py-3 px-4">Đánh Giá Kiểm Định</th>
                    <th className="py-3 px-4">Người Xác Nhận</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 font-medium">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 font-mono text-slate-400 text-[11px]">{log.id}</td>
                      <td className="py-3 px-4 font-mono font-bold text-white">{log.timestamp}</td>
                      <td className="py-3 px-4 text-slate-200">{log.location}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`font-mono font-black text-sm px-2 py-0.5 rounded ${
                          log.temp > 15
                            ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                            : 'bg-emerald-500/10 text-emerald-400'
                        }`}>
                          {log.temp}°C
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center font-mono text-cyan-300 font-bold">{log.humidity}%</td>
                      <td className="py-3 px-4 text-center font-mono text-slate-300">{log.vehicleSpeed} km/h</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          log.statusType === 'danger'
                            ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                            : log.statusType === 'info'
                            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                            : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            log.statusType === 'danger' ? 'bg-red-400' : log.statusType === 'info' ? 'bg-cyan-400' : 'bg-emerald-400'
                          }`} />
                          {log.statusText}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-400 text-[11px]">{log.reportedBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: MASTER DATA LÔ HÀNG & XE LẠNH 3PL
         ========================================================================= */}
      {activeTab === 'master' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Bộ Chọn Danh Mục Lô Hoa Xuất Khẩu (Multi-Lot Directory) */}
          <div className="bg-[#0b1120] rounded-3xl border border-slate-800 p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">🌸</span>
                <div>
                  <h3 className="font-black text-white text-sm">Danh Mục &amp; Bộ Chọn Lô Hoa Xuất Khẩu (Master Lot Directory)</h3>
                  <p className="text-[11px] text-slate-400">Bấm chọn lô hoa để xem toàn bộ hồ sơ chất lượng, chỉ số BSI, vi khí hậu và xe phụ trách</p>
                </div>
              </div>
              <span className="text-[11px] bg-purple-500/10 text-purple-300 font-bold px-3 py-1 rounded-full border border-purple-500/20">
                4 Lô Hoa Đang Vận Hành Chuỗi Lạnh
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {allLots.map((item) => {
                const isSelected = selectedLotId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedLotId(item.id)}
                    className={`p-3 rounded-2xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                      isSelected
                        ? 'bg-purple-950/40 border-purple-500 text-purple-200 shadow-lg ring-1 ring-purple-500/50'
                        : 'bg-[#070b14] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono font-bold text-xs mb-1">
                        <span className={isSelected ? 'text-white' : 'text-slate-300'}>{item.lotCode}</span>
                        {isSelected && (
                          <span className="text-[9px] bg-purple-500 text-slate-950 font-black px-1.5 py-0.2 rounded-full uppercase">
                            Đang xem
                          </span>
                        )}
                      </div>
                      <p className="font-bold text-xs text-white truncate">{item.flowerVariety}</p>
                      <p className="text-[10px] text-slate-400 truncate mt-0.5">{item.exportMarket.split('(')[0]}</p>
                    </div>
                    <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px]">
                      <span className="text-cyan-400 font-bold">{item.quantityStems.toLocaleString('vi-VN')} cành</span>
                      <span className="font-mono text-emerald-400 font-bold">{formatVND(item.contractValueVND)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Lô hàng Master Data */}
            <div className="bg-[#0b1120] rounded-3xl border border-slate-800 p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
              <div className="w-10 h-10 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-black">
                🌸
              </div>
              <div>
                <h3 className="font-black text-white text-base">Hồ Sơ Master Lô Hoa Lan Hồ Điệp</h3>
                <p className="text-[11px] text-slate-400">Mã định danh hệ thống: {lot.lotCode}</p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs text-slate-300">
              {[
                { label: 'Giống hoa', value: `${lot.flowerVariety} (${lot.flowerVarietyEn})` },
                { label: 'Số lượng hợp đồng', value: `${lot.quantityStems.toLocaleString('vi-VN')} cành` },
                { label: 'Thị trường xuất khẩu', value: lot.exportMarket },
                { label: 'Giá trị hợp đồng xuất khẩu', value: formatVND(lot.contractValueVND), highlight: 'text-indigo-400 font-mono font-bold' },
                { label: 'Tiêu chuẩn BSI xuất khẩu', value: 'Level 2 - Nụ chớm hé xòe lưỡi (15° - 25°)', highlight: 'text-emerald-400 font-bold' },
                { label: 'Độ tin cậy AI Vision', value: `${(lot.bsiConfidence).toFixed(1)}% (Mô hình YOLOv8-Seg)` },
                { label: 'Vườn sản xuất & Thu hoạch', value: `${lot.farmOwner} · ${lot.farmLocation}` },
                { label: 'Khung giờ vàng thu hoạch', value: `${lot.harvestTime} (Nhiệt độ mát ban mai)` },
                { label: 'Nhiệt độ sơ lạnh Pre-cooling', value: `${lot.precoolingTargetTempMin}°C – ${lot.precoolingTargetTempMax}°C (${lot.precoolingDurationHours}h)` }
              ].map(item => (
                <div key={item.label} className="flex justify-between py-2 border-b border-slate-800/80 last:border-0">
                  <span className="text-slate-400">{item.label}</span>
                  <span className={`text-right ${item.highlight || 'text-white font-medium'}`}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Xe lạnh Master Data */}
          <div className="bg-[#0b1120] rounded-3xl border border-slate-800 p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
              <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-white text-base">Hồ Sơ Xe Container Lạnh 3PL Đang Khảo Sát</h3>
                <p className="text-[11px] text-slate-400">Đơn vị vận tải đối tác tuyến QL20 · Xe {activeVehicle.plateNumber}</p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs text-slate-300">
              {[
                { label: 'Biển số xe lạnh', value: activeVehicle.plateNumber, highlight: 'font-mono font-black text-cyan-300' },
                { label: 'Tài xế phụ trách', value: activeVehicle.driverName },
                { label: 'Số điện thoại liên hệ', value: activeVehicle.driverPhone },
                { label: 'Mã chuyến vận tải', value: activeVehicle.tripId, highlight: 'font-mono text-purple-400 font-bold' },
                { label: 'Hàng hóa ký gửi', value: activeVehicle.cargoVolume },
                { label: 'Loại thùng làm lạnh', value: 'Thùng Thermo King cách nhiệt PU foam 100mm' },
                { label: 'Dải nhiệt độ tiêu chuẩn', value: `${iot.tempSafeMin}°C – ${iot.tempSafeMax}°C (Độ ẩm 85 – 90%)` },
                { label: 'Chuyến bay xuất khẩu kết nối', value: activeVehicle.flightNumber },
                { label: 'Trạm mốc check-in thực tế', value: `${activeVehicle.currentLocationName}` },
                { label: 'Tình trạng thùng lạnh hiện thời', value: activeVehicle.tempCurrent > 15 && activeVehicle.status === 'incident' ? '⚠️ Cảnh báo nhiệt độ' : '✔ Đạt chuẩn xuất khẩu', highlight: activeVehicle.tempCurrent > 15 && activeVehicle.status === 'incident' ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold' }
              ].map(item => (
                <div key={item.label} className="flex justify-between py-2 border-b border-slate-800/80 last:border-0">
                  <span className="text-slate-400">{item.label}</span>
                  <span className={`text-right ${item.highlight || 'text-white font-medium'}`}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bảng Giám Sát Toàn Bộ Đội Xe (Multi-Fleet Verification Matrix) */}
          <div className="md:col-span-2 bg-[#0b1120] rounded-3xl border border-slate-800 p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold">
                  🚛
                </div>
                <div>
                  <h3 className="font-black text-white text-base">Bảng Kiểm Định Đa Đội Xe Chuỗi Lạnh (Multi-Fleet Matrix)</h3>
                  <p className="text-[11px] text-slate-400">Theo dõi đồng bộ trạng thái kiểm định vi khí hậu toàn bộ các xe tải lạnh trong đội</p>
                </div>
              </div>
              <span className="text-xs bg-indigo-500/10 text-indigo-300 font-bold px-3 py-1 rounded-full border border-indigo-500/30">
                3 Xe Đang Vận Hành Tuyến QL20
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] text-slate-400 uppercase tracking-wider bg-slate-900/50">
                    <th className="py-3 px-4">Mã Xe</th>
                    <th className="py-3 px-4">Biển Số Xe</th>
                    <th className="py-3 px-4">Tài Xế Phụ Trách</th>
                    <th className="py-3 px-4">Số Điện Thoại</th>
                    <th className="py-3 px-4">Mã Chuyến &amp; Bay</th>
                    <th className="py-3 px-4">Lô Hàng Ký Gửi</th>
                    <th className="py-3 px-4">Trạm Mốc Hiện Tại</th>
                    <th className="py-3 px-4 text-center">Nhiệt Độ / Độ Ẩm</th>
                    <th className="py-3 px-4 text-center">Trạng Thái</th>
                    <th className="py-3 px-4 text-right">Thao Tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium">
                  {fleet.map((v) => {
                    const isSelected = selectedVehicleId === v.id;
                    const isCurrentIncident = v.status === 'incident';
                    const isCurrentLoading = v.status === 'loading';

                    return (
                      <tr
                        key={v.id}
                        className={`transition-colors ${
                          isSelected ? 'bg-cyan-950/30' : 'hover:bg-slate-900/40'
                        }`}
                      >
                        <td className="py-3 px-4 font-mono font-bold text-slate-400">{v.id.toUpperCase()}</td>
                        <td className="py-3 px-4 font-mono font-bold text-white">{v.plateNumber}</td>
                        <td className="py-3 px-4 text-slate-200">{v.driverName}</td>
                        <td className="py-3 px-4 font-mono text-slate-400">{v.driverPhone}</td>
                        <td className="py-3 px-4">
                          <span className="font-mono text-purple-300 font-bold block">{v.tripId}</span>
                          <span className="text-[10px] text-slate-400">{v.flightNumber.split('·')[0]}</span>
                        </td>
                        <td className="py-3 px-4 text-slate-300 max-w-[180px] truncate">{v.cargoVolume}</td>
                        <td className="py-3 px-4 text-slate-300">{v.currentLocationName}</td>
                        <td className="py-3 px-4 text-center">
                          <span className={`font-mono font-bold px-2 py-0.5 rounded ${
                            v.tempCurrent > 15
                              ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                              : 'bg-emerald-500/10 text-emerald-400'
                          }`}>
                            {v.tempCurrent.toFixed(1)}°C
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono ml-1">({v.humidityCurrent}%)</span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            isCurrentIncident
                              ? 'bg-red-500/20 text-red-300 border-red-500/40 animate-pulse'
                              : isCurrentLoading
                              ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                              : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          }`}>
                            {isCurrentIncident ? '🚨 SỰ CỐ' : isCurrentLoading ? '🔵 BỐC HÀNG' : '🟢 AN TOÀN'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => setSelectedVehicleId(v.id)}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                              isSelected
                                ? 'bg-cyan-500 text-slate-950 font-black'
                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                            }`}
                          >
                            {isSelected ? 'Đang chọn' : 'Khảo sát'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        </div>
      )}

      {/* =========================================================================
          TAB 3: SỔ THEO DÕI SỰ CỐ, TỔN THẤT & PHƯƠNG ÁN XỬ LÝ (AUDIT TRAIL)
         ========================================================================= */}
      {activeTab === 'incidents' && (
        <div className="space-y-6 animate-fadeIn">
          {isIncident ? (
            <div className="bg-[#0b1120] rounded-3xl border border-slate-800 p-6 shadow-xl space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4 flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] bg-red-500/20 text-red-300 font-mono font-bold px-2 py-0.5 rounded border border-red-500/30">
                      SỰ CỐ #INC-2026-DL79B-01
                    </span>
                    <h3 className="font-black text-white text-base mt-1">
                      Đứt Gãy Chuỗi Lạnh Đèo Bảo Lộc & Trễ Giờ Cut-off Hàng Không
                    </h3>
                  </div>
                </div>

                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                  isApproved
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-red-500/20 text-red-300 border-red-500/40 animate-pulse'
                }`}>
                  {isApproved ? `✔ ĐÃ ĐIỀU PHỐI XONG (${incident.selectedOption})` : '🚨 ĐANG CHỜ PHÊ DUYỆT'}
                </span>
              </div>

              {/* 3 Columns Audit Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-[#070b14] p-4 rounded-2xl border border-slate-800">
                  <p className="text-[11px] text-slate-400">Thời gian báo cáo thực tế</p>
                  <p className="text-base font-black text-white font-mono mt-0.5">{incident.driverReport?.reportedAt || incident.triggeredAt || formatTime(liveNow)}</p>
                  <p className="text-[10px] text-slate-500 mt-1">Bởi: Tài xế Phan Thế Quân</p>
                </div>
                <div className="bg-[#070b14] p-4 rounded-2xl border border-slate-800">
                  <p className="text-[11px] text-slate-400">Nhiệt độ đỉnh điểm & Độ trễ</p>
                  <p className="text-base font-black text-red-400 font-mono mt-0.5">
                    {incident.driverReport?.tempCurrent ?? incident.tempSpike ?? 22.5}°C · +{incident.driverReport?.delayMinutes ?? incident.delayMinutes ?? 45} phút
                  </p>
                  <p className="text-[10px] text-red-300 mt-1">Tốc độ lão hóa Q₁₀ ×2.8 lần</p>
                </div>
                <div className="bg-[#070b14] p-4 rounded-2xl border border-slate-800">
                  <p className="text-[11px] text-slate-400">Tổn thất sinh học dự báo</p>
                  <p className="text-base font-black text-amber-400 font-mono mt-0.5">
                    -44.000.000 Đ (-22% tuổi thọ)
                  </p>
                  <p className="text-[10px] text-slate-500 mt-1">Lượng hóa theo mô hình Arrhenius</p>
                </div>
              </div>

              {/* Chi tiết nội dung báo cáo & phương án đã chọn */}
              <div className="space-y-3 text-xs bg-[#070b14] p-4 rounded-2xl border border-slate-800">
                <p>📍 <strong>Vị trí ghi nhận:</strong> <span className="text-cyan-300">{incident.driverReport?.location || incident.incidentLocation || 'Km 112, Đèo Bảo Lộc'}</span></p>
                <p>⚠️ <strong>Lý do tài xế báo cáo:</strong> <span className="text-yellow-300">{incident.driverReport?.reason || 'Trục trặc lốc máy nén lạnh thùng xe'}</span></p>
                <p>💬 <strong>Lời nhắn tài xế:</strong> &ldquo;{incident.driverReport?.driverNote || 'Xe bị tắc cứng trên đèo Bảo Lộc do sạt lở, máy lạnh gặp sự cố nhiệt độ thùng tăng lên 22.5°C!'}&rdquo;</p>
              </div>

              {isApproved && (
                <div className="bg-emerald-950/40 p-4 rounded-2xl border border-emerald-500/50 space-y-2 text-xs">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="font-bold text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      Phương án xử lý đã phê duyệt: {incident.selectedOption}
                    </span>
                    <span className="text-slate-400 text-[11px]">
                      Ký duyệt bởi: <strong className="text-white">{incident.approvedBy || 'Admin'}</strong> lúc {incident.approvedAt}
                    </span>
                  </div>
                  <p className="text-slate-200">
                    {incident.options.find(o => o.id === incident.selectedOption)?.actionSummary}
                  </p>
                  <div className="flex items-center gap-4 text-[11px] pt-1 text-slate-300 border-t border-emerald-800/60">
                    <span>Giá trị bảo toàn: <strong className="text-emerald-400 font-mono">{formatVND(incident.options.find(o => o.id === incident.selectedOption)?.preservedValueVND || 170000000)}</strong></span>
                    <span>Tỷ lệ bảo toàn: <strong className="text-emerald-400">82 – 85% giá trị hợp đồng</strong></span>
                    <span>Tình trạng: <strong className="text-white">Tài xế đã nhận lệnh & đang bù lạnh</strong></span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-[#0b1120] rounded-3xl border border-slate-800 p-8 text-center shadow-xl space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/20">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h3 className="font-black text-white text-base">Không Có Sự Cố Nào Được Ghi Nhận Trong Hành Trình</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Toàn bộ dữ liệu nhiệt độ và độ ẩm trên xe lạnh 49C-188.42 duy trì ổn định trong dải tiêu chuẩn 13°C – 15°C. Lô hàng không phát sinh tổn thất tài chính.
              </p>
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          TAB 4: CHỨNG NHẬN KIỂM ĐỊNH XUẤT KHẨU & BẢO HIỂM
         ========================================================================= */}
      {activeTab === 'certificate' && (
        <div className="bg-[#0b1120] rounded-3xl border border-slate-800 p-6 md:p-8 shadow-xl max-w-3xl mx-auto space-y-6 animate-fadeIn">
          <div className="text-center border-b border-slate-800 pb-5 space-y-1">
            <span className="text-[11px] text-amber-400 font-bold uppercase tracking-widest">HỆ THỐNG TRUY XUẤT NGUỒN GỐC & KIỂM ĐỊNH ROSASYNC</span>
            <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">
              BIÊN BẢN KIỂM ĐỊNH CHUỖI LẠNH TOÀN TRÌNH
            </h2>
            <p className="text-xs text-slate-400">Chứng nhận chất lượng phục vụ thông quan Cảng hàng không Tokyo Narita (NRT)</p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs bg-[#070b14] p-4 rounded-2xl border border-slate-800">
            <div>
              <p className="text-slate-500">Mã lô hàng:</p>
              <p className="font-bold text-white mt-0.5">{lot.lotCode}</p>
            </div>
            <div>
              <p className="text-slate-500">Phương tiện & Biển số:</p>
              <p className="font-bold text-white mt-0.5">Xe lạnh 3PL · {iot.vehicleId}</p>
            </div>
            <div>
              <p className="text-slate-500">Tiêu chuẩn BSI xuất xưởng:</p>
              <p className="font-bold text-emerald-400 mt-0.5">Level 2 (Hé nụ xòe lưỡi) ✓</p>
            </div>
            <div>
              <p className="text-slate-500">Mức độ bảo toàn sinh học:</p>
              <p className="font-bold text-emerald-400 mt-0.5">{isApproved ? '85% (Sau bù lạnh)' : '98% (Chuẩn tuyệt hảo)'}</p>
            </div>
          </div>

          <div className="space-y-2 text-xs text-slate-300 leading-relaxed border-t border-slate-800 pt-4">
            <h4 className="font-bold text-white">Kết Luận Của Chuyên Viên Khảo Sát & Giám Sát:</h4>
            <p>
              Căn cứ dữ liệu đo nhiệt độ vi khí hậu thời gian thực từ Đà Lạt xuống Tân Sơn Nhất, lô hàng hoa Lan Hồ Điệp mang mã định danh <strong>{lot.lotCode}</strong> {isIncident ? 'đã được xử lý rủi ro kịp thời theo phương án bù lạnh, đủ điều kiện bay chuyến xuất khẩu JL758' : 'hoàn toàn tuân thủ nghiêm ngặt dải bảo quản 13°C – 15°C, không vi phạm chuỗi lạnh'}.
            </p>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-xs">
            <div>
              <p className="text-slate-400">Thời gian cấp chứng nhận:</p>
              <p className="font-mono font-bold text-white">{formatTime(liveNow)} · {formatDate(liveNow)}</p>
            </div>
            <div className="text-right">
              <p className="text-slate-400">Chuyên viên giám sát ký tên:</p>
              <p className="font-bold text-cyan-400 mt-0.5">Nguyễn Thành Lâm (Đã ký số điện tử)</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
