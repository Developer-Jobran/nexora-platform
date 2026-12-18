import React, { useState } from 'react';
import { Edit3, EyeOff, Plus, Sparkles, Trash2, Users } from 'lucide-react';
import { toast } from 'sonner';
import { useNexora } from '../../context/NexoraContext';
import type { Opportunity, OpportunityAmountMode, OpportunityCategory, OpportunityVisibility } from '../../types/nexora';
import { formatDateAr, formatUSDT } from '../../utils/format';
import {
  Badge,
  Button,
  FieldLabel,
  inputClass,
  ModalOrSheet,
  textareaClass,
} from '../../components/ui/Primitives';

const EMPTY_FORM: Partial<Opportunity> = {
  title: '',
  category: 'basic',
  shortTeaser: '',
  fullDescription: '',
  sector: 'التقنية الرقمية',
  amountMode: 'range',
  minAmount: 1000,
  maxAmount: 10000,
  fixedAmount: 3000,
  expectedReturnPercent: 15,
  durationMonths: 6,
  payoutCycleLabel: 'ربع سنوي',
  nextPayoutDate: '2027-01-15',
  hasCap: false,
  maxSubscribers: 20,
  visibility: 'visible',
};

export const AdminOpportunitiesPage: React.FC = () => {
  const { db, saveOpportunity, deleteOpportunity, setRoute, hasPermission } = useNexora();
  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState<Partial<Opportunity>>(EMPTY_FORM);

  const canCreate = hasPermission('opportunities', 'create');
  const canEdit = hasPermission('opportunities', 'edit');
  const canDelete = hasPermission('opportunities', 'delete');

  const openNew = () => {
    setForm(EMPTY_FORM);
    setEditorOpen(true);
  };

  const openEdit = (opp: Opportunity) => {
    setForm({ ...opp });
    setEditorOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const res = saveOpportunity({
      ...form,
      title: form.title ?? '',
      expectedReturnPercent: Number(form.expectedReturnPercent) || 0,
      durationMonths: Number(form.durationMonths) || 1,
      minAmount: Number(form.minAmount) || 0,
      maxAmount: Number(form.maxAmount) || 0,
      fixedAmount: Number(form.fixedAmount) || 0,
      maxSubscribers: form.hasCap ? Number(form.maxSubscribers) || 10 : undefined,
    });
    if (!res.ok) toast.error(res.message);
    else setEditorOpen(false);
  };

  const visibilityBadge = (v: OpportunityVisibility) => {
    if (v === 'visible') return { label: 'ظاهر', tone: 'success' as const };
    if (v === 'completed') return { label: 'مكتمل', tone: 'navy' as const };
    return { label: 'مخفي', tone: 'neutral' as const };
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F1F38]">إدارة الباقات والفرص الاستثنائية</h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            أي تعديل هنا لا يؤثر على شروط المساهمين القدامى؛ تُحفظ لهم نسخة ثابتة وقت الحجز.
          </p>
        </div>
        {canCreate && (
          <Button icon={Plus} onClick={openNew}>
            إضافة باقة / فرصة
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {db.opportunities.map((opp) => {
          const isExc = opp.category === 'exceptional';
          const subsCount = db.subscriptions.filter(
            (s) => s.opportunityId === opp.id && s.status === 'active'
          ).length;
          const vBadge = visibilityBadge(opp.visibility);

          return (
            <div key={opp.id} className="nx-card p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone={isExc ? 'gold' : 'navy'} icon={isExc ? Sparkles : undefined}>
                      {isExc ? 'فرصة استثنائية' : 'باقة أساسية'}
                    </Badge>
                    <Badge tone={vBadge.tone} icon={opp.visibility === 'hidden' ? EyeOff : undefined}>
                      {vBadge.label}
                    </Badge>
                  </div>
                  <h2 className="text-base font-bold text-[#0F1F38] pt-1">{opp.title}</h2>
                </div>
                <span className="text-xs font-bold text-[#0F8A65] tabular-nums shrink-0">
                  {opp.expectedReturnPercent}%
                </span>
              </div>

              <p className="text-xs text-[#6B7280] leading-6">{opp.shortTeaser}</p>

              <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-[#F7F8FA] border border-[#E6E9EF] text-xs">
                <div>
                  <div className="text-[10px] text-[#6B7280]">المبلغ</div>
                  <div className="font-bold tabular-nums mt-0.5">
                    {opp.amountMode === 'fixed'
                      ? formatUSDT(opp.fixedAmount ?? 0, false)
                      : `${formatUSDT(opp.minAmount ?? 0, false)}–${formatUSDT(opp.maxAmount ?? 0, false)}`}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[#6B7280]">الاستحقاق القادم</div>
                  <div className="font-bold mt-0.5">{formatDateAr(opp.nextPayoutDate)}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#6B7280]">السعة</div>
                  <div className="font-bold tabular-nums mt-0.5">
                    {opp.hasCap ? `${opp.currentSubscribers}/${opp.maxSubscribers}` : 'مفتوحة'}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E6E9EF]">
                <Button
                  size="sm"
                  variant="primary"
                  icon={Users}
                  onClick={() => setRoute('admin_opportunity_subscribers', opp.id)}
                >
                  المشتركون والأرباح ({subsCount})
                </Button>
                <div className="flex items-center gap-1.5">
                  {canEdit && (
                    <Button size="sm" variant="secondary" icon={Edit3} onClick={() => openEdit(opp)}>
                      تعديل
                    </Button>
                  )}
                  {canDelete && (
                    <Button
                      size="sm"
                      variant="danger"
                      icon={Trash2}
                      onClick={() => deleteOpportunity(opp.id)}
                      aria-label="حذف"
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ModalOrSheet
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={form.id ? 'تعديل باقة / فرصة' : 'إضافة باقة أو فرصة جديدة'}
        maxWidth="2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FieldLabel label="اسم الباقة / الفرصة" required>
              <input
                required
                value={form.title ?? ''}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={inputClass}
              />
            </FieldLabel>
            <FieldLabel label="القطاع">
              <input
                value={form.sector ?? ''}
                onChange={(e) => setForm({ ...form, sector: e.target.value })}
                className={inputClass}
              />
            </FieldLabel>
            <FieldLabel label="النوع">
              <select
                value={form.category ?? 'basic'}
                onChange={(e) => setForm({ ...form, category: e.target.value as OpportunityCategory })}
                className={inputClass}
              >
                <option value="basic">باقة أساسية</option>
                <option value="exceptional">فرصة استثنائية</option>
              </select>
            </FieldLabel>
            <FieldLabel label="حالة العرض">
              <select
                value={form.visibility ?? 'visible'}
                onChange={(e) => setForm({ ...form, visibility: e.target.value as OpportunityVisibility })}
                className={inputClass}
              >
                <option value="visible">ظاهر</option>
                <option value="hidden">مخفي</option>
                <option value="completed">مكتمل</option>
              </select>
            </FieldLabel>
          </div>

          <FieldLabel label="الوصف التشويقي للزوار (بدون أرقام)" required>
            <textarea
              rows={2}
              required
              value={form.shortTeaser ?? ''}
              onChange={(e) => setForm({ ...form, shortTeaser: e.target.value })}
              className={textareaClass}
            />
          </FieldLabel>

          <FieldLabel label="الوصف الكامل للمسجلين" required>
            <textarea
              rows={3}
              required
              value={form.fullDescription ?? ''}
              onChange={(e) => setForm({ ...form, fullDescription: e.target.value })}
              className={textareaClass}
            />
          </FieldLabel>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FieldLabel label="نظام المبلغ">
              <select
                value={form.amountMode ?? 'range'}
                onChange={(e) => setForm({ ...form, amountMode: e.target.value as OpportunityAmountMode })}
                className={inputClass}
              >
                <option value="range">نطاق مرن (من–إلى)</option>
                <option value="fixed">مبلغ ثابت</option>
              </select>
            </FieldLabel>
            {form.amountMode === 'fixed' ? (
              <FieldLabel label="المبلغ الثابت (USDT)">
                <input
                  type="number"
                  value={form.fixedAmount ?? 0}
                  onChange={(e) => setForm({ ...form, fixedAmount: Number(e.target.value) })}
                  className={`${inputClass} tabular-nums`}
                />
              </FieldLabel>
            ) : (
              <>
                <FieldLabel label="الحد الأدنى (USDT)">
                  <input
                    type="number"
                    value={form.minAmount ?? 0}
                    onChange={(e) => setForm({ ...form, minAmount: Number(e.target.value) })}
                    className={`${inputClass} tabular-nums`}
                  />
                </FieldLabel>
                <FieldLabel label="الحد الأقصى (USDT)">
                  <input
                    type="number"
                    value={form.maxAmount ?? 0}
                    onChange={(e) => setForm({ ...form, maxAmount: Number(e.target.value) })}
                    className={`${inputClass} tabular-nums`}
                  />
                </FieldLabel>
              </>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FieldLabel label="العائد المتوقع (%)">
              <input
                type="number"
                step="0.1"
                value={form.expectedReturnPercent ?? 0}
                onChange={(e) => setForm({ ...form, expectedReturnPercent: Number(e.target.value) })}
                className={`${inputClass} tabular-nums`}
              />
            </FieldLabel>
            <FieldLabel label="المدة (أشهر)">
              <input
                type="number"
                value={form.durationMonths ?? 6}
                onChange={(e) => setForm({ ...form, durationMonths: Number(e.target.value) })}
                className={`${inputClass} tabular-nums`}
              />
            </FieldLabel>
            <FieldLabel label="دورية التوزيع">
              <input
                value={form.payoutCycleLabel ?? ''}
                onChange={(e) => setForm({ ...form, payoutCycleLabel: e.target.value })}
                className={inputClass}
              />
            </FieldLabel>
            <FieldLabel label="موعد التوزيع القادم">
              <input
                type="date"
                value={form.nextPayoutDate ?? ''}
                onChange={(e) => setForm({ ...form, nextPayoutDate: e.target.value })}
                className={inputClass}
              />
            </FieldLabel>
          </div>

          <div className="flex flex-wrap items-center gap-4 p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E6E9EF]">
            <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.hasCap)}
                onChange={(e) => setForm({ ...form, hasCap: e.target.checked })}
                className="w-4 h-4 accent-[#0F1F38]"
              />
              تحديد سقف أقصى لعدد المشتركين
            </label>
            {form.hasCap && (
              <input
                type="number"
                min="1"
                value={form.maxSubscribers ?? 20}
                onChange={(e) => setForm({ ...form, maxSubscribers: Number(e.target.value) })}
                className={`${inputClass} w-28 h-9 bg-white tabular-nums`}
              />
            )}
          </div>

          <Button type="submit" fullWidth size="lg" variant="accent">
            حفظ الباقة / الفرصة
          </Button>
        </form>
      </ModalOrSheet>
    </div>
  );
};
