'use client';
import React, { useState } from 'react';
import {
  Flower2, Users, Cpu, TrendingUp, Award, ExternalLink, ChevronRight,
  CheckCircle2, ShieldCheck, Zap, Download, FileText, ArrowRight,
  Clock, MapPin, Plane, Truck, DollarSign, Leaf, Layers, Sparkles,
  BarChart3, AlertTriangle, BookOpen, Target, Landmark, Shield
} from 'lucide-react';

const TEAM_MEMBERS = [
  {
    name: 'Nguyễn Nhật Lập',
    mssv: '24132095',
    major: 'Logistics & Quản lý chuỗi cung ứng',
    role: 'Trưởng nhóm · Ý tưởng, Mô hình lập lịch ngược & Báo cáo tổng hợp',
    avatar: 'NL',
    color: '#7C3AED'
  },
  {
    name: 'Phạm Hữu Thọ',
    mssv: '24132169',
    major: 'Logistics & Quản lý chuỗi cung ứng',
    role: 'Thuật toán lập lịch ngược, Mô phỏng rủi ro & Đánh giá hiệu quả kinh tế',
    avatar: 'HT',
    color: '#2563EB'
  },
  {
    name: 'Lê Đàm Nguyên',
    mssv: '24110040',
    major: 'Công nghệ thông tin',
    role: 'Thiết kế kiến trúc hệ thống, Mô hình AI BSI & Tích hợp kỹ thuật',
    avatar: 'ĐN',
    color: '#16A34A'
  },
  {
    name: 'Nguyễn Thành Lâm',
    mssv: '24132094',
    major: 'Logistics & Quản lý chuỗi cung ứng',
    role: 'Quy trình chuỗi cung ứng, Sơ đồ vận hành & Phân tích nghiệp vụ',
    avatar: 'TL',
    color: '#D97706'
  },
  {
    name: 'Phan Thế Quân',
    mssv: '24110050',
    major: 'Công nghệ thông tin',
    role: 'Phát triển Giao diện & Chức năng phần mềm, Xử lý dữ liệu & Prototype',
    avatar: 'TQ',
    color: '#059669'
  },
];

const METRICS = [
  {
    label: 'Giảm tỷ lệ hao hụt',
    value: '15-25% → < 5%',
    desc: 'Giảm trên 30% tổn thất trong các kịch bản thực nghiệm mô phỏng',
    icon: '🌸',
    color: 'text-emerald-400',
    bg: 'bg-emerald-950/40 border-emerald-800/80'
  },
  {
    label: 'Triệt tiêu giờ xe chờ',
    value: '-90% (về 0h)',
    desc: 'Tiết kiệm 15-20% chi phí nhiên liệu dầu diesel chạy máy lạnh thùng xe',
    icon: '⏱️',
    color: 'text-cyan-400',
    bg: 'bg-cyan-950/40 border-cyan-800/80'
  },
  {
    label: 'Tỷ lệ giao đúng hẹn OTIF',
    value: '≥ 95%',
    desc: 'Kịp giờ cắt máng chuyến bay & chuẩn BSI Level 2 (tăng từ ~80%)',
    icon: '✈️',
    color: 'text-purple-400',
    bg: 'bg-purple-950/40 border-purple-800/80'
  },
  {
    label: 'Bảo toàn giá trị sự cố',
    value: '82% (so với 42%)',
    desc: 'Bảo toàn 170.000.000 Đ khi đổi chuyến bay đêm JL758 & bù lạnh nhanh',
    icon: '💰',
    color: 'text-rose-400',
    bg: 'bg-rose-950/40 border-rose-800/80'
  },
  {
    label: 'Tốc độ ra quyết định AI',
    value: '< 4 giây',
    desc: 'Gemini 3 Flash lượng hóa thiệt hại và sinh 3 phương án kinh tế tức thì',
    icon: '⚡',
    color: 'text-amber-400',
    bg: 'bg-amber-950/40 border-amber-800/80'
  },
  {
    label: 'Độ chính xác AI Vision',
    value: 'F1 ≥ 88%',
    desc: 'Chuẩn hóa thang đo độ nở BSI 5 cấp độ & nhận diện nấm bệnh kiểm dịch',
    icon: '🎯',
    color: 'text-indigo-400',
    bg: 'bg-indigo-950/40 border-indigo-800/80'
  },
];

const FOUR_PILLARS = [
  {
    id: 'P1',
    title: 'Trụ cột 1: RosaFarm AI Vision & Chuẩn BSI',
    subtitle: 'Chuẩn hóa độ nở và kiểm dịch thực vật tại vườn',
    icon: Flower2,
    color: 'text-pink-400',
    borderColor: 'border-pink-500/40',
    bgColor: 'from-pink-950/30 to-[#0b1120]',
    summary: 'Sử dụng mô hình thị giác máy tính Gemini Vision và thuật toán phân tích hình học nụ hoa theo chuẩn Bloom Stage Index (BSI) 5 mức. Tự động nhận diện các bệnh kiểm dịch thực vật khắt khe của Bộ Nông nghiệp (Botrytis, Thán thư, Thối nhũn vi khuẩn).',
    bullets: [
      'Định lượng góc xòe cánh hoa (0° - 75°) tại nụ số 1 chân cành',
      'Phân loại chuẩn xuất khẩu: BSI Cấp 1, 2, 3 (Đạt chuẩn Tokyo Narita)',
      'Cảnh báo tức thì hoa nở quá lứa (BSI 4-5) hoặc nhiễm nấm mốc để chuyển luồng nội địa'
    ]
  },
  {
    id: 'P2',
    title: 'Trụ cột 2: Thuật Toán Lập Lịch Ngược (Backward Scheduling)',
    subtitle: 'Đồng bộ chính xác từ giờ bay cắt máng về ruộng hoa',
    icon: Clock,
    color: 'text-cyan-400',
    borderColor: 'border-cyan-500/40',
    bgColor: 'from-cyan-950/30 to-[#0b1120]',
    summary: 'Thuật toán Heuristic trừ lùi thời gian từ giờ cắt máng sân bay (Cut-off Time) sang thời điểm hái hoa lý tưởng, tính toán đầy đủ các đệm rủi ro đèo Bảo Lộc, thời gian làm lạnh sơ bộ (pre-cooling) và đóng gói.',
    bullets: [
      'Công thức: T_harvest = T_cutoff - (T_transit + T_buffer_airport + T_risk_pass + T_precool + T_pack)',
      'Triệt tiêu hoàn toàn 2 - 4 giờ xe lạnh phải nổ máy chờ tại cổng trang trại',
      'Đảm bảo hoa vừa hạ nhiệt chuẩn 13°C-15°C là xe lạnh tới bốc hàng xuất phát ngay'
    ]
  },
  {
    id: 'P3',
    title: 'Trụ cột 3: Control Tower & Real-time IoT Chuỗi Lạnh',
    subtitle: 'Tháp chỉ huy giám sát vi khí hậu toàn trình',
    icon: Cpu,
    color: 'text-purple-400',
    borderColor: 'border-purple-500/40',
    bgColor: 'from-purple-950/30 to-[#0b1120]',
    summary: 'Trung tâm chỉ huy giám sát liên tục cảm biến nhiệt độ thùng xe (13°C - 15°C), độ ẩm (85% - 90%) và tọa độ GPS qua đèo Bảo Lộc. Tích hợp mô hình RosaClock tính động học suy giảm tuổi thọ theo định luật Arrhenius Q10 = 2.2.',
    bullets: [
      'Cảnh báo sớm khi nhiệt độ lệch ngưỡng an toàn vượt quá 15°C',
      'Đồng hồ RosaClock tính toán tuổi thọ cành hoa giảm bao nhiêu giờ theo nhiệt độ thực tế',
      'Tự động đồng bộ thời gian thực giữa tài xế 3PL và điều phối viên trung tâm'
    ]
  },
  {
    id: 'P4',
    title: 'Trụ cột 4: AI Decision Matrix (Phòng Sự Cố Khẩn Cấp)',
    subtitle: 'Lượng hóa kinh tế dòng tiền & Ra quyết định dưới 4 giây',
    icon: Zap,
    color: 'text-emerald-400',
    borderColor: 'border-emerald-500/40',
    bgColor: 'from-emerald-950/30 to-[#0b1120]',
    summary: 'Khi phát sinh sự cố đứt gãy chuỗi lạnh hoặc tắc đèo, Gemini 3 Flash Decision Engine đọc trực tiếp dữ liệu hiện trường và tự động lượng hóa 3 phương án kinh tế (PA1, PA2, PA3) bằng tiền VNĐ cụ thể cho Giám đốc phê duyệt.',
    bullets: [
      'PA 1: Giữ nguyên lịch cũ (lưu kho thường TSN, hao hụt sinh học 65%, mất 130 triệu)',
      'PA 2 (AI Khuyên Dùng ⭐): Đổi chuyến bay đêm JL758 + Bù lạnh nhanh tại TSN (Bảo toàn 82% = 170 triệu)',
      'PA 3: Rẽ nhánh xả hàng sỉ Chợ đầu mối Thủ Đức (Thu hồi tiền mặt ngay 65% = 130 triệu)',
      'Lệnh điều chuyển điện tử một chạm tức thì đồng bộ xuống điện thoại tài xế'
    ]
  }
];

const ARCHITECTURE_LAYERS = [
  {
    layer: 'Tầng 1: Thu thập Dữ liệu & Thiết bị Hiện trường (IoT & Edge)',
    items: [
      'Camera di động của kỹ thuật viên chụp ảnh nụ hoa tại vườn Đà Lạt',
      'Cảm biến vi khí hậu thùng xe lạnh đo nhiệt độ (13-15°C) & độ ẩm (85-90%)',
      'Thiết bị định vị GPS hành trình xe tải 3PL trên Quốc lộ 20 & Đèo Bảo Lộc',
      'Cổng giao tiếp ứng dụng di động cho tài xế xe lạnh 3PL báo cáo tức thời'
    ],
    color: 'bg-emerald-400'
  },
  {
    layer: 'Tầng 2: Giao diện Người dùng Đa phân quyền (Client Frontend)',
    items: [
      'Next.js 16.4 App Router kết hợp Turbopack siêu tốc & Tailwind CSS',
      'Giao diện phân quyền 5 nhóm người dùng (Admin, Điều phối, Kỹ thuật viên, Khách mời, Tài xế)',
      'Bản đồ điều phối động tuyến Đà Lạt - Đèo Bảo Lộc - Sân bay Tân Sơn Nhất',
      'Hệ thống Modal tương tác: Cuộc gọi điều phối, Lệnh điều chuyển điện tử, Quét mã QR'
    ],
    color: 'bg-cyan-400'
  },
  {
    layer: 'Tầng 3: Lõi Phân Tích Trí Tuệ Nhân Tạo (AI Decision Engine & Algorithms)',
    items: [
      'Gemini 3 Flash Vision: Nhận diện đối tượng, đo góc nụ hoa BSI và phát hiện bệnh dịch',
      'Thuật toán Heuristic Backward Scheduling tính toán giờ hái hoa tối ưu',
      'Mô hình động học sinh học RosaClock dựa trên hệ số Arrhenius Q₁₀ = 2.2',
      'Gemini AI Decision Engine lượng hóa 3 kịch bản tài chính dòng tiền thời gian thực'
    ],
    color: 'bg-purple-400'
  },
  {
    layer: 'Tầng 4: Lưu Trữ, Cơ Sở Dữ Liệu & Bảo Mật (Data & Enterprise Security)',
    items: [
      'Cơ sở dữ liệu Excel & JSON đồng bộ đa phiên (rosasync_database.xlsx)',
      'Tuân thủ tiêu chuẩn an toàn dữ liệu kinh doanh & Nghị định 13/2023/NĐ-CP',
      'Cơ chế State Polling thời gian thực đảm bảo đồng bộ đa tab, đa thiết bị',
      'API xuất khẩu tải dữ liệu toàn diện phục vụ kiểm toán và báo cáo đề án'
    ],
    color: 'bg-rose-400'
  },
];

const ROADMAP = [
  {
    phase: 'Giai đoạn 1 (Q1 - Q2/2026)',
    title: 'Thử nghiệm Hiện trường Tuyến Trọng điểm',
    desc: 'Triển khai thử nghiệm tại 3 hợp tác xã Lan Hồ Điệp lớn tại Đà Lạt trên tuyến vận chuyển đi Cảng hàng không Quốc tế Tân Sơn Nhất. Huấn luyện tinh chỉnh mô hình AI Vision trên 10.000 ảnh nụ hoa thực tế.',
    status: 'Đang triển khai (Prototype Ready)',
    tagColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
  },
  {
    phase: 'Giai đoạn 2 (Q3 - Q4/2026)',
    title: 'Mở rộng Vùng & Tích hợp Logistics Đa phương thức',
    desc: 'Mở rộng cho các loại hoa cắt cành giá trị cao khác (Hoa Hồng, Cẩm Chướng, Lily) và các nông sản nhạy cảm nhiệt độ (Dâu tây, Sầu riêng tươi). Kết nối API với hệ thống quản lý kho hàng sân bay TCS và hãng bay hàng không.',
    status: 'Kế hoạch mở rộng',
    tagColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
  },
  {
    phase: 'Giai đoạn 3 (2027)',
    title: 'Thương mại hóa SaaS B2B Chuỗi Lạnh Nông Nghiệp',
    desc: 'Cung cấp nền tảng SaaS toàn diện cho các doanh nghiệp xuất khẩu nông sản Việt Nam sang các thị trường Nhật Bản, Hàn Quốc, Châu Âu. Tích hợp chứng chỉ xanh ESG và tự động hóa hồ sơ kiểm dịch thực vật điện tử.',
    status: 'Tầm nhìn chiến lược',
    tagColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40'
  }
];

export default function AboutPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'pillars' | 'comparison' | 'architecture' | 'roadmap'>('overview');

  return (
    <div className="max-w-screen-xl mx-auto px-4 py-8 space-y-8">
      {/* Hero Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-rose-500/10 border border-purple-500/30 rounded-full px-4 py-1.5 text-xs md:text-sm text-purple-200 font-bold shadow-lg">
          <Award className="w-4 h-4 text-yellow-400" />
          <span>CUỘC THI AI IN ECONOMICS 2026 · ĐỀ ÁN XUẤT SẮC VÒNG 1</span>
        </div>

        <div className="flex flex-col items-center justify-center">
          <div className="w-20 h-20 rounded-3xl bg-slate-900 border border-cyan-500/40 p-1 shadow-2xl shadow-cyan-500/20 mb-3 flex items-center justify-center overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="RosaSync" className="w-full h-full object-cover rounded-2xl" />
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white leading-tight tracking-tight">
            Hồ Sơ Đề Án: RosaSync
            <span className="block text-lg md:text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 mt-2">
              Nền Tảng AI Tối Ưu Hóa Điều Phối & Giảm Thiểu Tổn Thất Chuỗi Lạnh Hoa Tươi Xuất Khẩu
            </span>
          </h1>
        </div>

        <p className="text-xs md:text-base text-slate-300 max-w-4xl mx-auto leading-relaxed">
          Giải pháp công nghệ ứng dụng Trí tuệ Nhân tạo hỗ trợ ra quyết định thu hoạch và điều phối xe lạnh theo thời gian thực cho dòng hoa cao cấp Đà Lạt (trọng tâm là <strong>Lan Hồ Điệp</strong> trên tuyến vận tải huyết mạch <strong>Đà Lạt – Sân bay Quốc tế Tân Sơn Nhất</strong> đi Tokyo Narita).
        </p>

        {/* Quick Action Buttons */}
        <div className="flex items-center justify-center gap-3 pt-2 flex-wrap">
          <a
            href="/api/database/download"
            className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-black shadow-lg shadow-emerald-600/30 flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
          >
            <Download className="w-4 h-4" />
            <span>Tải Bộ Dữ Liệu Excel (Database)</span>
          </a>

          <button
            onClick={() => setActiveTab('pillars')}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 flex items-center gap-2 transition-all"
          >
            <BookOpen className="w-4 h-4 text-cyan-400" />
            <span>Xem 4 Trụ Cột Công Nghệ AI</span>
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center justify-center gap-2 border-b border-slate-800 pb-2 flex-wrap">
        {[
          { key: 'overview' as const, label: 'Tổng Quan & Tác Giả', icon: Users },
          { key: 'pillars' as const, label: '4 Trụ Cột Công Nghệ', icon: Cpu },
          { key: 'comparison' as const, label: 'Bảng So Sánh Hiệu Quả', icon: BarChart3 },
          { key: 'architecture' as const, label: 'Kiến Trúc 4 Tầng', icon: Layers },
          { key: 'roadmap' as const, label: 'Lộ Trình Phát Triển', icon: Target },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                isActive
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/50 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW & TEAM */}
      {activeTab === 'overview' && (
        <div className="space-y-8 animate-fadeIn">
          {/* Team Profile Card */}
          <div className="bg-[#0b1120] rounded-3xl border border-slate-800 p-6 md:p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-black border border-purple-500/30">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Nhóm Tác Giả: DORAEMON</h2>
                  <p className="text-xs text-slate-400">Trường Đại học Sư phạm Kỹ thuật TP. Hồ Chí Minh (HCM-UTE)</p>
                </div>
              </div>
              <span className="text-xs bg-purple-500/10 text-purple-300 font-bold px-3 py-1 rounded-full border border-purple-500/30">
                5 Thành viên liên ngành: Logistics & CNTT
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {TEAM_MEMBERS.map((m, i) => (
                <div key={i} className="bg-[#070b14] rounded-2xl border border-slate-800 p-4 hover:border-purple-500/40 hover:shadow-lg transition-all">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-sm flex-shrink-0 shadow-md" style={{ backgroundColor: m.color }}>
                      {m.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <p className="font-bold text-white text-sm truncate">{m.name}</p>
                        <span className="text-[10px] font-mono font-semibold text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">{m.mssv}</span>
                      </div>
                      <p className="text-xs font-semibold text-cyan-400 mt-0.5">{m.major}</p>
                      <p className="text-xs text-slate-400 mt-1 leading-snug line-clamp-2">{m.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Target KPIs */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-emerald-400" />
                <span>6 Chỉ Số Định Lượng Cam Kết Của Đề Án</span>
              </h2>
              <span className="text-xs text-slate-400">Dựa trên khảo sát thực địa & dữ liệu mô phỏng toán học</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {METRICS.map(m => (
                <div key={m.label} className={`rounded-2xl border p-4 transition-all hover:scale-[1.02] shadow-xl ${m.bg}`}>
                  <div className="text-2xl mb-1">{m.icon}</div>
                  <p className={`text-xl md:text-2xl font-black ${m.color}`}>{m.value}</p>
                  <p className="text-sm font-bold text-white mt-1">{m.label}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{m.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Executive Summary */}
          <div className="bg-gradient-to-br from-[#0c1322] to-[#070b14] border border-slate-800 rounded-3xl p-6 md:p-8 space-y-4">
            <h2 className="text-lg font-black text-white flex items-center gap-2">
              <Landmark className="w-5 h-5 text-indigo-400" />
              <span>Bối Cảnh & Tính Cấp Thiết Trong Nền Kinh Tế Nông Nghiệp</span>
            </h2>
            <div className="text-xs md:text-sm text-slate-300 leading-relaxed space-y-3">
              <p>
                Hoa cắt cành cao cấp Đà Lạt (đặc biệt là <strong>Lan Hồ Điệp</strong>) là mặt hàng nông sản xuất khẩu có giá trị kinh tế rất cao (khoảng <strong>200.000.000 VNĐ / lô hàng 5.000 cành</strong>). Tuy nhiên, chuỗi cung ứng hiện nay đối mặt với bài toán tử huyệt: <strong>Tỷ lệ hao hụt lên đến 15% - 25%</strong> do đứt gãy chuỗi lạnh và kẹt xe sạt lở đèo Bảo Lộc.
              </p>
              <p>
                Hoa tươi là &ldquo;sinh vật sống&rdquo; tiếp tục hô hấp sau thu hoạch. Việc trễ giờ bay chỉ 45 phút hoặc thùng xe tăng nhiệt lên 22.5°C sẽ kích hoạt tốc độ hô hấp tăng gấp 2.8 lần (theo quy luật sinh học Arrhenius Q10), khiến nụ hoa bung nở sớm, mềm cuống và bị đối tác Nhật Bản từ chối tiếp nhận, gây thiệt hại hàng trăm triệu đồng cho nhà vườn.
              </p>
              <p className="text-emerald-300 font-semibold bg-emerald-950/40 p-3 rounded-2xl border border-emerald-500/30">
                👉 <strong>RosaSync ra đời như một giải pháp toàn diện:</strong> Kết hợp Trí tuệ Nhân tạo thị giác (Computer Vision), Thuật toán Lập lịch ngược (Backward Scheduling), Giám sát IoT thời gian thực và Decision Engine lượng hóa phương án kinh tế tức thì để bảo vệ tối đa dòng tiền cho ngành hoa xuất khẩu Việt Nam.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 4 TECH PILLARS */}
      {activeTab === 'pillars' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Cpu className="w-6 h-6 text-indigo-400" />
                <span>4 Trụ Cột Công Nghệ Đột Phá Của RosaSync</span>
              </h2>
              <p className="text-xs text-slate-400 mt-1">Trích Thuyết minh Giải pháp Khoa học Công nghệ - Cuộc thi AI in Economics 2026</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {FOUR_PILLARS.map(p => {
              const Icon = p.icon;
              return (
                <div
                  key={p.id}
                  className={`rounded-3xl p-6 border-2 bg-gradient-to-br ${p.bgColor} ${p.borderColor} shadow-2xl flex flex-col justify-between space-y-4`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center flex-shrink-0 border border-white/20">
                        <Icon className={`w-6 h-6 ${p.color}`} />
                      </div>
                      <span className="text-[10px] font-mono font-bold bg-white/10 text-slate-300 px-2 py-0.5 rounded-full border border-white/10">
                        {p.id}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-black text-white">{p.title}</h3>
                      <p className={`text-xs font-semibold ${p.color} mt-0.5`}>{p.subtitle}</p>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      {p.summary}
                    </p>

                    <div className="bg-[#070b14]/70 rounded-2xl p-3 border border-slate-800 text-xs space-y-1.5">
                      {p.bullets.map((b, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-slate-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: COMPARISON TABLE */}
      {activeTab === 'comparison' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-[#0b1120] rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-800 bg-[#070b14]/70">
              <h2 className="text-lg font-bold text-white">Bảng So Sánh: RosaSync vs Các Phương Thức Hiện Nay</h2>
              <p className="text-xs text-slate-400 mt-0.5">Trích Bảng 2.1 trong Thuyết minh đề án AI in Economics 2026</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs md:text-sm text-slate-300">
                <thead className="bg-slate-900 text-slate-200 font-bold border-b border-slate-800">
                  <tr>
                    <th className="p-3.5">Tiêu chí so sánh</th>
                    <th className="p-3.5 text-slate-400">Quản lý thủ công / Sổ sách</th>
                    <th className="p-3.5 text-slate-400">Định vị GPS thông thường</th>
                    <th className="p-3.5 text-emerald-300 bg-emerald-950/40 font-black">Giải pháp RosaSync</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  <tr>
                    <td className="p-3.5 font-bold text-white">Chuẩn hóa thu hoạch</td>
                    <td className="p-3.5 text-slate-400">Cảm tính bằng mắt nhìn, tỷ lệ cắt sai lứa cao (&gt;20%)</td>
                    <td className="p-3.5 text-slate-400">Không hỗ trợ đánh giá chất lượng hoa</td>
                    <td className="p-3.5 font-semibold text-emerald-300 bg-emerald-950/20">Định lượng bằng AI Gemini Vision qua ảnh chụp theo chuẩn BSI 5 mức</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-white">Phương thức điều xe</td>
                    <td className="p-3.5 text-slate-400">Cắt hoa xong mới gọi xe, xe nổ máy chờ 2–4 tiếng</td>
                    <td className="p-3.5 text-slate-400">Chỉ theo dõi vị trí xe chạy đường bộ</td>
                    <td className="p-3.5 font-semibold text-emerald-300 bg-emerald-950/20">Lập lịch ngược từ giờ bay cắt máng, giảm thiểu 90% giờ xe chờ</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-white">Giám sát chất lượng</td>
                    <td className="p-3.5 text-slate-400">Chỉ kiểm tra cảm quan lúc giao nhận tại kho đích</td>
                    <td className="p-3.5 text-slate-400">Không đo lường được nhiệt độ thùng xe</td>
                    <td className="p-3.5 font-semibold text-emerald-300 bg-emerald-950/20">Giám sát vi khí hậu 13-15°C thời gian thực, cảnh báo sớm sai lệch</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-white">Xử lý sự cố rủi ro</td>
                    <td className="p-3.5 text-slate-400">Trao đổi thủ công qua điện thoại (mất 30–60 phút)</td>
                    <td className="p-3.5 text-slate-400">Không hỗ trợ cảnh báo chất lượng hàng</td>
                    <td className="p-3.5 font-semibold text-emerald-300 bg-emerald-950/20">Gemini AI Decision Engine lượng hóa tiền VNĐ & đề xuất 3 phương án dưới 4 giây</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-white">Hiệu quả tài chính</td>
                    <td className="p-3.5 text-slate-400">Hao hụt 15-25% giá trị hợp đồng</td>
                    <td className="p-3.5 text-slate-400">Chỉ tối ưu lộ trình đường bộ</td>
                    <td className="p-3.5 font-semibold text-emerald-300 bg-emerald-950/20">Bảo toàn 82% giá trị hợp đồng khi gặp sự cố đứt gãy chuỗi lạnh</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ARCHITECTURE */}
      {activeTab === 'architecture' && (
        <div className="space-y-6 animate-fadeIn">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Layers className="w-6 h-6 text-indigo-400" />
              <span>Sơ Đồ Kiến Trúc Hệ Thống 4 Tầng Tinh Gọn</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">Đảm bảo khả năng vận hành offline khi mất sóng đèo và đồng bộ đa nền tảng</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ARCHITECTURE_LAYERS.map((layer, i) => (
              <div key={i} className="bg-[#0b1120] rounded-3xl border border-slate-800 p-6 shadow-xl space-y-3">
                <div className="flex items-center gap-2.5">
                  <span className={`w-3.5 h-3.5 rounded-full ${layer.color} shadow`} />
                  <h3 className="font-bold text-white text-sm">{layer.layer}</h3>
                </div>
                <ul className="space-y-2">
                  {layer.items.map((item, j) => (
                    <li key={j} className="flex items-start gap-2 text-xs text-slate-300 leading-relaxed">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: ROADMAP */}
      {activeTab === 'roadmap' && (
        <div className="space-y-6 animate-fadeIn">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Target className="w-6 h-6 text-emerald-400" />
              <span>Lộ Trình Triển Khai Thực Nghiệm & Thương Mại Hóa (2026 - 2027)</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">Kế hoạch thương mại hóa theo từng quý sau khi hoàn thành Cuộc thi AI in Economics 2026</p>
          </div>

          <div className="space-y-4">
            {ROADMAP.map((r, i) => (
              <div key={i} className="bg-[#0b1120] border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-950/60 px-2.5 py-0.5 rounded-full border border-cyan-800/80">
                      {r.phase}
                    </span>
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${r.tagColor}`}>
                      {r.status}
                    </span>
                  </div>
                  <h3 className="text-base font-black text-white">{r.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{r.desc}</p>
                </div>

                <div className="flex-shrink-0">
                  <span className="w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-400 font-black">
                    0{i + 1}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer Acknowledgement */}
      <div className="text-center py-6 border-t border-slate-800 text-xs text-slate-500 space-y-1.5">
        <p className="font-bold text-slate-300 uppercase tracking-wider">
          ĐỀ ÁN NGHIÊN CỨU & ỨNG DỤNG ROSASYNC — NHÓM DORAEMON
        </p>
        <p>Khoa Kinh tế & Khoa Công nghệ Thông tin · Trường Đại học Sư phạm Kỹ thuật TP. Hồ Chí Minh (HCM-UTE)</p>
        <p className="text-[11px] text-slate-600">Bản quyền đề án thuộc về Nhóm tác giả · Tham gia Cuộc thi AI in Economics 2026</p>
      </div>
    </div>
  );
}
