import type { UserRole, RolePermissions } from '@/types';
import { ROLE_PERMISSIONS } from '@/lib/mockData';

// Q10 Rosa Clock calculation
export function calcQ10Effect(tempCurrent: number, q10 = 2.2, tempRef = 14): number {
  return Math.pow(q10, (tempCurrent - tempRef) / 10);
}

export function calcRemainingLife(
  tempHistory: { temp: number }[],
  initialLifeHours = 168,
  q10 = 2.2,
  tempRef = 14
): { remainingPct: number; remainingHours: number; financialLoss: number } {
  let consumed = 0;
  tempHistory.forEach(h => {
    const rate = Math.pow(q10, (h.temp - tempRef) / 10);
    consumed += rate * (1.5); // each point ~1.5h interval
  });
  const remaining = Math.max(0, initialLifeHours - consumed);
  const pct = Math.round((remaining / initialLifeHours) * 100);
  const financialLoss = Math.round((1 - remaining / initialLifeHours) * 200_000_000 * 0.4);
  return { remainingPct: pct, remainingHours: remaining, financialLoss };
}

// Backward Scheduler
export function calcBackwardSchedule(
  departureHHMM: string,
  cutoffOffsetHours: number,
  transitHours: number,
  bufferMinutes: number,
  precoolingHours: number,
  packagingHours: number
) {
  const [h, m] = departureHHMM.split(':').map(Number);
  const totalMinutes = h * 60 + m;
  const cutoff = totalMinutes - cutoffOffsetHours * 60;
  const farmArrival = cutoff - transitHours * 60 - bufferMinutes;
  const precoolingStart = farmArrival - precoolingHours * 60 - packagingHours * 60;
  const harvestTime = precoolingStart;

  const toHHMM = (mins: number) => {
    const hh = Math.floor(((mins % 1440) + 1440) % 1440 / 60);
    const mm = Math.floor(((mins % 1440) + 1440) % 1440 % 60);
    return `${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}`;
  };
  return { cutoffTime: toHHMM(cutoff), departureFromFarm: toHHMM(farmArrival), harvestTime: toHHMM(harvestTime), precoolingStart: toHHMM(precoolingStart) };
}

// Permission helper
export function getPermissions(role: UserRole): RolePermissions {
  return ROLE_PERMISSIONS[role];
}

export function can(role: UserRole, action: keyof RolePermissions): boolean {
  return ROLE_PERMISSIONS[role][action];
}

// LOT ID Generator
export function generateLotId(): string {
  const date = new Date();
  const seq = String(Math.floor(Math.random() * 999)).padStart(3, '0');
  return `LOT-DL-${date.getFullYear()}-${seq}`;
}

// Image quality check (simulated)
export function checkImageQuality(simulateBlurry = false): { ok: boolean; score: number; message: string } {
  if (simulateBlurry) {
    return { ok: false, score: 0.42, message: 'Ảnh không đạt: Chất lượng 42% (< ngưỡng 70%). Vui lòng chụp lại dưới ánh sáng tốt hơn.' };
  }
  return { ok: true, score: 0.924, message: 'Ảnh đạt chất lượng: 92.4%' };
}
