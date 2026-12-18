// طبقة الخدمات المعزولة عن الواجهات (src/services/)
// تحفظ البيانات مؤقتاً في localStorage لتسهيل الاستبدال لاحقاً بواجهات Cloudflare D1 + R2 API

import type { NexoraDatabase } from '../types/nexora';
import { createInitialMockDatabase } from '../data/mockData';

const STORAGE_KEY = 'nexora_platform_db_v2';

export function loadDatabase(): NexoraDatabase {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialMockDatabase();
      saveDatabase(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as NexoraDatabase;
    if (!parsed.shareholders || !parsed.settings || !parsed.roles) {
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
    // في حال تجاوز حجم الصور المرفوعة سعة localStorage أثناء التجربة
    console.warn('Nexora: تعذر حفظ البيانات في localStorage (قد تكون الصورة كبيرة).');
  }
}

export function resetDatabase(): NexoraDatabase {
  const initial = createInitialMockDatabase();
  saveDatabase(initial);
  return initial;
}
