// طبقة الخدمات المعزولة عن الواجهات (src/services/)
// تحفظ البيانات مؤقتاً في localStorage لتسهيل الاستبدال لاحقاً بواجهات Cloudflare D1 + R2 API

import type { NexoraDatabase, Opportunity, ReturnTier } from '../types/nexora';
import { createInitialMockDatabase } from '../data/mockData';

const STORAGE_KEY = 'nexora_platform_db_v4';

export function resolveTierForAmount(opp: Opportunity, amount: number): ReturnTier {
  if (opp.tiers && opp.tiers.length > 0) {
    const matched = opp.tiers.find(
      (t) => amount >= t.minAmount && (t.maxAmount === null || amount <= t.maxAmount)
    );
    if (matched) return matched;
    return opp.tiers[opp.tiers.length - 1];
  }
  return {
    minAmount: opp.fixedAmount ?? opp.minAmount ?? 0,
    maxAmount: opp.maxAmount ?? null,
    returnPercent: opp.expectedReturnPercent,
    durationMonths: opp.durationMonths,
    label: `${opp.expectedReturnPercent}%`,
  };
}

export function loadDatabase(): NexoraDatabase {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialMockDatabase();
      saveDatabase(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as NexoraDatabase;
    if (!parsed.shareholders || !parsed.settings || !parsed.roles || !parsed.markets) {
      const initial = createInitialMockDatabase();
      saveDatabase(initial);
      return initial;
    }
    return parsed;
  } catch {
    return createInitialMockDatabase();
  }
}

export function saveDatabase(db: NexoraDatabase): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    console.warn('Nexora: تعذر حفظ البيانات في localStorage.');
  }
}

export function resetDatabase(): NexoraDatabase {
  const initial = createInitialMockDatabase();
  saveDatabase(initial);
  return initial;
}
