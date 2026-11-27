export interface RouteCheckpoint {
  id: string;
  name: string;
  sub: string;
  kmRemaining: number;
  type: 'start' | 'pass' | 'town' | 'risk' | 'junction' | 'end';
  x: number;
  y: number;
  checkedInTime?: string;
  isPassed: boolean;
  isCurrent: boolean;
}

export const INITIAL_CHECKPOINTS: RouteCheckpoint[] = [
  {
    id: 'cp1',
    name: 'Đà Lạt (Trại Mát)',
    sub: 'Km 280 · Xuất phát từ HTX Trại Mát',
    kmRemaining: 280,
    type: 'start',
    x: 45,
    y: 35,
    checkedInTime: '10:30',
    isPassed: false,
    isCurrent: true
  },
  {
    id: 'cp2',
    name: 'Đèo Prenn',
    sub: 'Km 230 · Cửa ngõ Đà Lạt',
    kmRemaining: 230,
    type: 'pass',
    x: 85,
    y: 80,
    checkedInTime: undefined,
    isPassed: false,
    isCurrent: false
  },
  {
    id: 'cp3',
    name: 'TT. Đức Trọng',
    sub: 'Km 195 · Trạm kiểm tra 1',
    kmRemaining: 195,
    type: 'town',
    x: 135,
    y: 130,
    checkedInTime: undefined,
    isPassed: false,
    isCurrent: false
  },
  {
    id: 'cp4',
    name: 'Di Linh',
    sub: 'Km 150 · Trạm giữa QL20',
    kmRemaining: 150,
    type: 'town',
    x: 185,
    y: 170,
    checkedInTime: undefined,
    isPassed: false,
    isCurrent: false
  },
  {
    id: 'cp5',
    name: 'TP. Bảo Lộc',
    sub: 'Km 120 · Trạm kiểm tra trước đèo',
    kmRemaining: 120,
    type: 'town',
    x: 235,
    y: 200,
    checkedInTime: undefined,
    isPassed: false,
    isCurrent: false
  },
  {
    id: 'cp6',
    name: 'Đèo Bảo Lộc',
    sub: 'Km 112 · Nút nghẽn rủi ro cao',
    kmRemaining: 112,
    type: 'risk',
    x: 290,
    y: 225,
    checkedInTime: undefined,
    isPassed: false,
    isCurrent: false
  },
  {
    id: 'cp7',
    name: 'Madaguôi (Tân Phú)',
    sub: 'Km 68 · Trạm hạ nhiệt',
    kmRemaining: 68,
    type: 'town',
    x: 350,
    y: 245,
    checkedInTime: undefined,
    isPassed: false,
    isCurrent: false
  },
  {
    id: 'cp8',
    name: 'Nút Dầu Giây',
    sub: 'Km 50 · Vào Cao tốc Long Thành',
    kmRemaining: 50,
    type: 'junction',
    x: 405,
    y: 265,
    checkedInTime: undefined,
    isPassed: false,
    isCurrent: false
  },
  {
    id: 'cp9',
    name: 'Sân bay TSN',
    sub: 'Km 0 · Cắt máng Cut-off 20:00',
    kmRemaining: 0,
    type: 'end',
    x: 460,
    y: 250,
    checkedInTime: undefined,
    isPassed: false,
    isCurrent: false
  }
];
