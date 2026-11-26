import { NextRequest, NextResponse } from 'next/server';
import type { DecisionOption, IncidentOption } from '@/types';

const CONFIGURED_GEMINI_KEY = process.env.GEMINI_API_KEY || '';

export async function POST(req: NextRequest) {
  const startTime = Date.now();
  try {
    const body = await req.json();
    const { incident, lot, customApiKey } = body;

    const apiKey = customApiKey || CONFIGURED_GEMINI_KEY;

    const tempSpike = Number(incident?.tempSpike ?? 22.5);
    const delayMinutes = Number(incident?.delayMinutes ?? 45);
    const location = incident?.incidentLocation || incident?.driverReport?.location || 'Km 112, Đèo Bảo Lộc';
    const reason = incident?.driverReport?.reason || incident?.reason || 'Trục trặc lốc máy nén lạnh thùng xe + Kẹt xe sạt lở đèo Bảo Lộc';
    const driverNote = incident?.driverReport?.driverNote || incident?.driverNote || 'Xe bị tắc cứng trên đèo Bảo Lộc, máy lạnh gặp sự cố nhiệt độ thùng tăng lên 22.5°C, nguy cơ trễ Cut-off 20:00!';
    const contractValue = Number(lot?.contractValueVND ?? 200_000_000);
    const flowerVariety = lot?.flowerVariety || 'Lan Hồ Điệp Trắng V3 (Phalaenopsis)';
    const exportMarket = lot?.exportMarket || 'Nhật Bản (Tokyo Narita - NRT)';

    // Nếu có API Key, gọi Google Gemini để phân tích thực tế từ dữ liệu tài xế
    if (apiKey) {
      try {
        const geminiPrompt = `
Bạn là Giám đốc Điều hành Logistics Chuỗi lạnh Nông sản (Cold Chain Chief Operating Officer) và Chuyên gia Kinh tế Nông nghiệp cấp cao của nền tảng RosaSync.

TÀI XẾ XE LẠNH VỪA GỬI BÁO CÁO SỰ CỐ KHẨN CẤP DỌC ĐƯỜNG:
- Vị trí xe hiện tại: ${location}
- Nhiệt độ thùng xe đo được: ${tempSpike}°C (Dải nhiệt độ tiêu chuẩn an toàn là 13°C - 15°C)
- Độ trễ dự kiến so với lịch trình: +${delayMinutes} phút (Nguy cơ trễ giờ cắt máng xuất khẩu Cut-off 20:00 tại sân bay Tân Sơn Nhất)
- Nguyên nhân sự cố: ${reason}
- Lời nhắn khẩn cấp của tài xế: "${driverNote}"

THÔNG TIN LÔ HÀNG HOA XUẤT KHẨU:
- Mặt hàng: ${flowerVariety} (Xuất khẩu đi ${exportMarket})
- Giá trị hợp đồng xuất khẩu: ${contractValue.toLocaleString('vi-VN')} VNĐ (200 triệu đồng)
- Chuyến bay xuất khẩu gốc: JL752 (Cắt máng Cut-off lúc 20:00, cất cánh lúc 23:00)
- Chuyến bay đêm thay thế khả thi: JL758 (Cắt máng Cut-off lúc 23:30, cất cánh lúc 02:00 sáng hôm sau)

QUY LUẬT SINH HỌC & KINH TẾ (THUYẾT MINH ROSASYNC):
- Hệ số Q10: Khi nhiệt độ tăng vượt 15°C, tốc độ hô hấp và tiêu hao đường dự trữ của hoa Lan Hồ Điệp tăng theo hàm mũ (tăng ~2.2x đến 2.8x mỗi 10°C), khiến nụ bung nở sớm hoặc thắt nụ, mất giá trị xuất khẩu Nhật Bản.
- Tổn thất tài chính: Phải lượng hóa bằng tiền đồng VNĐ dựa trên tổng giá trị hợp đồng ${contractValue.toLocaleString('vi-VN')} VNĐ.

NHIỆM VỤ CỦA BẠN:
Hãy phân tích báo cáo thực tế trên của tài xế và thiết lập chính xác 3 phương án phản ứng nhanh (PA1, PA2, PA3) theo định dạng JSON:
1. "PA1": Phương án giữ nguyên lịch trình cũ hoặc chờ đợi (đánh giá hậu quả nếu tiếp tục chạy khi đèo thông và đến trễ Cut-off 20:00).
2. "PA2": Phương án tối ưu hóa điều phối để cứu vãn xuất khẩu (thường là đổi sang chuyến bay đêm JL758 Cut-off 23:30 + thuê kho bù lạnh nhanh cấp tốc tại cảng Tân Sơn Nhất để hạ nhiệt hoa về 13°C-14°C, hoặc điều xe cứu hộ bốc chuyển tải). ĐÂY LÀ PHƯƠNG ÁN ĐƯỢC AI KHUYÊN DÙNG (isAiRecommended: true).
3. "PA3": Phương án chuyển hướng xả hàng nội địa (hủy bay, rẽ nhánh đưa hoa về bán sỉ tại chợ đầu mối Nông sản Thủ Đức - TP.HCM để cắt lỗ thu hồi vốn ngay trong đêm).

YÊU CẦU ĐẦU RA JSON BẮT BUỘC (KHÔNG THÊM CHỮ NGOÀI JSON):
{
  "aiAnalysisSummary": "Đoạn văn ngắn 2-3 câu đánh giá tác động sinh học của mức nhiệt độ ${tempSpike}°C và độ trễ ${delayMinutes} phút tại vị trí ${location}, nêu lý do vì sao AI khuyến nghị phương án tối ưu.",
  "aiRecommendedOptionId": "PA2",
  "options": [
    {
      "id": "PA1",
      "title": "PA 1: Giữ nguyên lịch cũ (hoặc tiêu đề phù hợp tình huống)",
      "titleShort": "Giữ nguyên lịch cũ",
      "isAiRecommended": false,
      "actionSummary": "Tóm tắt hành động 1-2 câu",
      "logisticsDetail": "Lộ trình điều phối chi tiết cụ thể cho tài xế",
      "biologicalLossPct": number (ví dụ 65),
      "additionalCostVND": number (ví dụ 0),
      "preservedValueVND": number (ví dụ 70000000),
      "preservedValuePct": number (ví dụ 42),
      "pros": ["Ưu điểm 1", "Ưu điểm 2"],
      "cons": ["Nhược điểm 1", "Nhược điểm 2"],
      "color": "#EF4444",
      "badgeText": "Hao hụt sinh học cao"
    },
    {
      "id": "PA2",
      "title": "PA 2: Đổi chuyến bay đêm + Bù lạnh (hoặc tiêu đề AI đề xuất)",
      "titleShort": "Đổi bay đêm + Bù lạnh (AI Khuyên)",
      "isAiRecommended": true,
      "actionSummary": "Tóm tắt hành động cứu vãn hợp đồng",
      "logisticsDetail": "Lộ trình chi tiết: Đổi booking chuyến bay đêm JL758 + điều xe vào kho lạnh cấp tốc Tân Sơn Nhất...",
      "biologicalLossPct": number (ví dụ 15),
      "additionalCostVND": number (chi phí đổi vé + thuê kho lạnh, ví dụ 14000000),
      "preservedValueVND": number (giá trị thu hồi, ví dụ 170000000),
      "preservedValuePct": number (ví dụ 82),
      "pros": ["Bảo toàn phần lớn giá trị xuất khẩu", "Hạ nhiệt hoa kịp thời"],
      "cons": ["Phát sinh phí đổi vé và kho lạnh"],
      "color": "#16A34A",
      "badgeText": "⭐ AI ĐỀ XUẤT TỐI ƯU"
    },
    {
      "id": "PA3",
      "title": "PA 3: Chuyển hướng xả hàng nội địa",
      "titleShort": "Xả hàng nội địa (Chợ Thủ Đức)",
      "isAiRecommended": false,
      "actionSummary": "Hủy hợp đồng xuất khẩu, rẽ nhánh đưa hoa về bán sỉ chợ đầu mối",
      "logisticsDetail": "Chỉ đạo tài xế rẽ tại nút giao Dầu Giây về Chợ đầu mối Thủ Đức...",
      "biologicalLossPct": number (ví dụ 35),
      "additionalCostVND": number (ví dụ 0),
      "preservedValueVND": number (ví dụ 130000000),
      "preservedValuePct": number (ví dụ 65),
      "pros": ["Thu hồi tiền mặt ngay", "Không mất phí sân bay"],
      "cons": ["Mất hợp đồng xuất khẩu Nhật Bản", "Chiết khấu giá sỉ"],
      "color": "#D97706",
      "badgeText": "Thu hồi vốn 65%"
    }
  ]
}
        `.trim();

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: geminiPrompt }] }],
              generationConfig: {
                response_mime_type: 'application/json',
                temperature: 0.2
              }
            })
          }
        );

        if (response.ok) {
          const geminiData = await response.json();
          const rawText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            const parsed = JSON.parse(rawText);
            const durationSec = Math.round(((Date.now() - startTime) / 1000) * 10) / 10;
            return NextResponse.json({
              success: true,
              data: {
                options: parsed.options,
                aiAnalysisSummary: parsed.aiAnalysisSummary,
                aiRecommendedOptionId: parsed.aiRecommendedOptionId || 'PA2',
                analysisTimeSeconds: durationSec,
                source: 'GEMINI_AI'
              }
            });
          }
        }
      } catch (geminiErr) {
        console.warn('Gemini AI incident analysis failed, falling back to dynamic algorithmic engine:', geminiErr);
      }
    }

    // =========================================================================
    // THUẬT TOÁN ĐỘNG DỰ PHÒNG (NẾU KHÔNG CÓ MẠNG HOẶC API BẬN)
    // Tự động tính toán các con số tài chính dựa trên mức nhiệt độ và độ trễ thực tế
    // =========================================================================
    const deltaT = Math.max(0, tempSpike - 14);
    const q10Multiplier = Math.pow(2.2, deltaT / 10);
    const durationSec = Math.round(((Date.now() - startTime) / 1000) * 10) / 10;

    // PA 1: Giữ nguyên lịch
    const pa1BioLoss = Math.min(85, Math.round(40 + deltaT * 2.5 + delayMinutes * 0.3));
    const pa1PreservedPct = Math.max(20, 100 - pa1BioLoss);
    const pa1PreservedVND = Math.round((contractValue * pa1PreservedPct) / 100);

    // PA 2: Đổi bay đêm + Bù lạnh (AI đề xuất tối ưu)
    const pa2BioLoss = Math.min(25, Math.round(10 + deltaT * 0.6));
    const pa2CostVND = Math.round(10_000_000 + delayMinutes * 80_000);
    const pa2PreservedPct = Math.max(75, 100 - pa2BioLoss - Math.round((pa2CostVND / contractValue) * 100));
    const pa2PreservedVND = Math.round((contractValue * (100 - pa2BioLoss)) / 100 - pa2CostVND);

    // PA 3: Xả hàng nội địa
    const pa3BioLoss = Math.min(45, Math.round(25 + deltaT * 1.0));
    const pa3PreservedPct = 65;
    const pa3PreservedVND = Math.round((contractValue * pa3PreservedPct) / 100);

    const fallbackOptions: DecisionOption[] = [
      {
        id: 'PA1',
        title: `PA 1: Giữ nguyên lịch cũ (Dự kiến đến TSN trễ +${delayMinutes}p)`,
        titleShort: 'Giữ nguyên lịch cũ',
        isAiRecommended: false,
        actionSummary: `Tiếp tục chạy khi đường thông. Dự kiến đến TSN lúc trễ Cut-off ${delayMinutes} phút, hoa lưu kho thường chờ chuyến sáng mai.`,
        logisticsDetail: `Xe tiếp tục di chuyển từ ${location} → Đến TSN trễ giờ cắt máng 20:00 → Hoa phải lưu bãi kho thường qua đêm chờ chuyến bay hôm sau.`,
        biologicalLossPct: pa1BioLoss,
        additionalCostVND: 0,
        preservedValueVND: pa1PreservedVND,
        preservedValuePct: pa1PreservedPct,
        pros: ['Không phát sinh phí đổi vé máy bay', 'Không cần gọi đổi điều xe khẩn cấp'],
        cons: [
          `Hao hụt sinh học ước tính lên đến -${pa1BioLoss}% do nhiệt độ ${tempSpike}°C`,
          'Hoa nở sớm hoặc hỏng cánh, bị đối tác Nhật Bản từ chối thanh toán',
          `Tổn thất ước tính: -${((contractValue - pa1PreservedVND) / 1_000_000).toFixed(0)} triệu đồng`
        ],
        color: '#EF4444',
        badgeText: `Hao hụt sinh học: -${pa1BioLoss}%`
      },
      {
        id: 'PA2',
        title: 'PA 2: Đổi chuyến bay đêm JL758 + Bù lạnh cấp tốc tại TSN',
        titleShort: 'Đổi bay đêm + Bù lạnh (AI Khuyên)',
        isAiRecommended: true,
        actionSummary: `Kích hoạt booking chuyến bay đêm JL758 (Cut-off 23:30) + thuê phòng làm lạnh nhanh cấp tốc tại cảng Tân Sơn Nhất.`,
        logisticsDetail: `Xe từ ${location} về thẳng cảng hàng không TSN → Chuyển ngay hoa vào phòng bù lạnh nhanh TCS để hạ nhiệt về 13°C-14°C trong 45 phút → Bốc hàng lên chuyến bay JL758 (cất cánh 02:00).`,
        biologicalLossPct: pa2BioLoss,
        additionalCostVND: pa2CostVND,
        preservedValueVND: pa2PreservedVND,
        preservedValuePct: pa2PreservedPct,
        pros: [
          `Bảo toàn ${pa2PreservedVND.toLocaleString('vi-VN')} Đ (${pa2PreservedPct}% giá trị hợp đồng)`,
          `Hạ nhiệt kịp thời, triệt tiêu sốc nhiệt do tăng ${tempSpike}°C`,
          'Giao hàng đúng hẹn sáng mai cho đối tác tại Tokyo Narita'
        ],
        cons: [`Phí đổi vé máy bay đêm & thuê phòng bù lạnh cấp tốc: ${pa2CostVND.toLocaleString('vi-VN')} Đ`],
        color: '#16A34A',
        badgeText: '⭐ AI ĐỀ XUẤT TỐI ƯU'
      },
      {
        id: 'PA3',
        title: 'PA 3: Chuyển hướng xả hàng sỉ nội địa (Chợ đầu mối Thủ Đức)',
        titleShort: 'Xả hàng nội địa',
        isAiRecommended: false,
        actionSummary: `Hủy bay xuất khẩu, chỉ đạo tài xế rẽ nhánh tại ngã ba Dầu Giây đưa hoa về bán sỉ tại Chợ đầu mối Nông sản Thủ Đức.`,
        logisticsDetail: `Hủy hợp đồng xuất khẩu → Tài xế từ ${location} rẽ nhánh tại ngã ba Dầu Giây về Chợ đầu mối Thủ Đức (TP.HCM) → Bán sỉ xả hàng trong đêm với giá 65% thị trường.`,
        biologicalLossPct: pa3BioLoss,
        additionalCostVND: 0,
        preservedValueVND: pa3PreservedVND,
        preservedValuePct: pa3PreservedPct,
        pros: [
          `Thu hồi tiền mặt ngay ${pa3PreservedVND.toLocaleString('vi-VN')} Đ`,
          'Không phát sinh chi phí đổi vé hay lưu kho sân bay'
        ],
        cons: [
          'Mất uy tín hợp đồng xuất khẩu Nhật Bản',
          'Chiết khấu xả hàng -35% so với giá trị ban đầu'
        ],
        color: '#D97706',
        badgeText: 'Chiết khấu xả hàng: -35%'
      }
    ];

    return NextResponse.json({
      success: true,
      data: {
        options: fallbackOptions,
        aiAnalysisSummary: `Dựa trên dữ liệu thực tế tài xế báo cáo (${tempSpike}°C tại ${location}, chậm trễ +${delayMinutes}p do ${reason}), tốc độ lão hóa hoa Lan tăng gấp ${q10Multiplier.toFixed(1)} lần. AI khuyến nghị kích hoạt Phương án 2 (Đổi chuyến bay đêm JL758 + Bù lạnh) để bảo toàn tối đa ${pa2PreservedPct}% giá trị hợp đồng xuất khẩu.`,
        aiRecommendedOptionId: 'PA2',
        analysisTimeSeconds: durationSec,
        source: 'ALGORITHMIC_ENGINE'
      }
    });

  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
