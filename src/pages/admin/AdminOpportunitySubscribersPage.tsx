import React, { useMemo, useState } from 'react';
import { ArrowRight, Coins, Download, Send, Users } from 'lucide-react';
import { toast } from 'sonner';
import { useNexora } from '../../context/NexoraContext';
import { exportToCsv, formatDateAr, formatUSDT } from '../../utils/format';
import {
  Badge,
  Button,
  EmptyState,
  FieldLabel,
  inputClass,
  ModalOrSheet,
} from '../../components/ui/Primitives';

export const AdminOpportunitySubscribersPage: React.FC = () => {
  const {
    db,
    selectedOpportunityId,
    setRoute,
    distributeBulkProfits,
    distributeSingleProfit,
    hasPermission,
  } = useNexora();

  const opp = db.opportunities.find((o) => o.id === selectedOpportunityId) ?? db.opportunities[0];
  const activeSubs = useMemo(
    () => db.subscriptions.filter((s) => s.opportunityId === opp?.id && s.status === 'active'),
    [db.subscriptions, opp?.id]
  );

  const canDistribute = hasPermission('profits', 'approve_financial');
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkDraft, setBulkDraft] = useState<Record<string, { included: boolean; amount: number }>>({});
  const [bulkNote, setBulkNote] = useState('');
  const [singleTarget, setSingleTarget] = useState<{ subId: string; name: string; amount: string } | null>(null);

  if (!opp) return null;

  const isMonthly = opp.payoutMode === 'monthly_installments';
  const getShName = (id: string) => db.shareholders.find((s) => s.id === id)?.fullName ?? 'مساهم';

  const openBulkModal = () => {
    const draft: Record<string, { included: boolean; amount: number }> = {};
    for (const sub of activeSubs) {
      draft[sub.id] = { included: true, amount: sub.termsSnapshot.installmentAmount };
    }
    setBulkDraft(draft);
    setBulkNote(isMonthly ? 'صرف قسط شهري (أصل + عائد)' : 'إغلاق صفقة التوريد وصرف المبلغ الكلي مع الفائدة');
    setBulkOpen(true);
  };

  const handleBulkConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const entries = activeSubs.map((sub) => ({
      subscriptionId: sub.id,
      shareholderId: sub.shareholderId,
      included: bulkDraft[sub.id]?.included ?? false,
      amount: Number(bulkDraft[sub.id]?.amount) || 0,
    }));
    const res = distributeBulkProfits(opp.id, entries, bulkNote);
    if (!res.ok) toast.error(res.message);
    else setBulkOpen(false);
  };

  const handleSingleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!singleTarget) return;
    const res = distributeSingleProfit(singleTarget.subId, Number(singleTarget.amount));
    if (!res.ok) toast.error(res.message);
    else setSingleTarget(null);
  };

  const handleExport = () => {
    exportToCsv(
      `subscribers-${opp.id}.csv`,
      ['المساهم', 'المبلغ', 'العائد %', 'المستحق الكلي', 'المصروف فعلياً', 'الدفعات المصروفة'],
      activeSubs.map((s) => [
        getShName(s.shareholderId),
        s.amount,
        s.termsSnapshot.expectedReturnPercent,
        s.termsSnapshot.totalReturnAmount,
        s.actualPaidOut,
        `${s.paidInstallments}/${s.termsSnapshot.totalInstallments}`,
      ])
    );
    toast.success('تم تصدير قائمة المشتركين CSV');
  };

  const totalCapital = activeSubs.reduce((acc, s) => acc + s.amount, 0);
  const totalBulkSelected = activeSubs.reduce(
    (acc, s) => acc + (bulkDraft[s.id]?.included ? Number(bulkDraft[s.id]?.amount) || 0 : 0),
    0
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => setRoute('admin_opportunities')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B7280] hover:text-[#0F1F38]"
          >
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            العودة للباقة وفرص التوريد
          </button>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F1F38]">{opp.title}</h1>
          <p className="text-xs sm:text-sm text-[#6B7280]">
            رأس المال النشط: {formatUSDT(totalCapital)} • {isMonthly ? 'صرف شهري (أصل + فائدة)' : 'دفعة واحدة عند التوريد'} • الموعد: {formatDateAr(opp.nextPayoutDate)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" icon={Download} onClick={handleExport}>تصدير CSV</Button>
          {canDistribute && activeSubs.length > 0 && (
            <Button size="sm" variant="accent" icon={Coins} onClick={openBulkModal}>
              {isMonthly ? 'صرف القسط الشهري جماعياً' : 'إغلاق التوريد وصرف الدفعة الكلية'}
            </Button>
          )}
        </div>
      </div>

      {activeSubs.length === 0 ? (
        <EmptyState icon={Users} title="لا يوجد مشتركون نشطون" description="ستظهر هنا قائمة المشتركين وأدوات صرف الأقساط أو الدفعة الكلية." />
      ) : (
        <div className="nx-card overflow-x-auto">
          <table className="w-full text-right text-xs min-w-[740px]">
            <thead className="bg-[#F7F8FA] border-b border-[#E6E9EF] text-[#6B7280]">
              <tr>
                <th className="py-3 px-4 font-semibold">المساهم</th>
                <th className="py-3 px-4 font-semibold">مبلغ المساهمة</th>
                <th className="py-3 px-4 font-semibold">النسبة</th>
                <th className="py-3 px-4 font-semibold">الإجمالي المستحق</th>
                <th className="py-3 px-4 font-semibold">المصروف فعلياً</th>
                <th className="py-3 px-4 font-semibold">الدفعات</th>
                <th className="py-3 px-4 font-semibold">صرف فردي</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E9EF]">
              {activeSubs.map((sub) => {
                const name = getShName(sub.shareholderId);
                return (
                  <tr key={sub.id} className="hover:bg-[#F7F8FA]/70">
                    <td className="py-3.5 px-4 font-bold text-[#0F1F38]">{name}</td>
                    <td className="py-3.5 px-4 tabular-nums font-bold">{formatUSDT(sub.amount)}</td>
                    <td className="py-3.5 px-4"><Badge tone="navy">{sub.termsSnapshot.expectedReturnPercent}%</Badge></td>
                    <td className="py-3.5 px-4 tabular-nums font-semibold">{formatUSDT(sub.termsSnapshot.totalReturnAmount)}</td>
                    <td className="py-3.5 px-4 tabular-nums font-bold text-[#0F8A65]">{formatUSDT(sub.actualPaidOut)}</td>
                    <td className="py-3.5 px-4 tabular-nums">{sub.paidInstallments} / {sub.termsSnapshot.totalInstallments}</td>
                    <td className="py-3.5 px-4">
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={!canDistribute}
                        icon={Send}
                        onClick={() => setSingleTarget({ subId: sub.id, name, amount: String(sub.termsSnapshot.installmentAmount) })}
                      >
                        {isMonthly ? 'صرف قسط' : 'صرف الدفعة'}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ModalOrSheet
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        title={isMonthly ? 'معاينة صرف القسط الشهري' : 'معاينة صرف الدفعة الكلية للتوريد'}
        subtitle="يمكنك استثناء أي مشترك أو تعديل المبلغ قبل التأكيد."
        maxWidth="2xl"
      >
        <form onSubmit={handleBulkConfirm} className="space-y-4">
          <div className="divide-y divide-[#E6E9EF] rounded-2xl border border-[#E6E9EF] overflow-hidden">
            {activeSubs.map((sub) => {
              const row = bulkDraft[sub.id] ?? { included: true, amount: 0 };
              return (
                <div key={sub.id} className="p-3.5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <label className="flex items-center gap-2.5 cursor-pointer min-w-0">
                    <input
                      type="checkbox"
                      checked={row.included}
                      onChange={(e) => setBulkDraft((prev) => ({ ...prev, [sub.id]: { ...row, included: e.target.checked } }))}
                      className="w-4 h-4 accent-[#0F8A65]"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#0F1F38] truncate">{getShName(sub.shareholderId)}</div>
                      <div className="text-[11px] text-[#6B7280] tabular-nums">
                        أصل: {formatUSDT(sub.amount)} • دفعة {sub.paidInstallments + 1}/{sub.termsSnapshot.totalInstallments}
                      </div>
                    </div>
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    disabled={!row.included}
                    value={row.amount}
                    onChange={(e) => setBulkDraft((prev) => ({ ...prev, [sub.id]: { ...row, amount: Number(e.target.value) } }))}
                    className={`${inputClass} w-32 h-9 tabular-nums`}
                  />
                </div>
              );
            })}
          </div>
          <FieldLabel label="ملاحظة الدفعة">
            <input value={bulkNote} onChange={(e) => setBulkNote(e.target.value)} className={inputClass} />
          </FieldLabel>
          <div className="flex items-center justify-between p-4 rounded-xl bg-[#E7F5F0] text-[#0C7455] text-sm font-bold">
            <span>إجمالي المبلغ المُضاف للمحافظ:</span>
            <span className="tabular-nums">{formatUSDT(totalBulkSelected)}</span>
          </div>
          <Button type="submit" variant="accent" fullWidth size="lg">تأكيد الصرف وإشعار المساهمين</Button>
        </form>
      </ModalOrSheet>

      <ModalOrSheet open={Boolean(singleTarget)} onClose={() => setSingleTarget(null)} title="صرف دفعة لمساهم واحد" subtitle={singleTarget?.name}>
        <form onSubmit={handleSingleConfirm} className="space-y-4">
          <FieldLabel label="المبلغ المُضاف إلى المحفظة (USDT)" required>
            <input
              type="number"
              min="1"
              step="0.01"
              required
              value={singleTarget?.amount ?? ''}
              onChange={(e) => singleTarget && setSingleTarget({ ...singleTarget, amount: e.target.value })}
              className={`${inputClass} tabular-nums font-bold`}
            />
          </FieldLabel>
          <Button type="submit" variant="accent" fullWidth size="lg">تأكيد الإضافة للمحفظة</Button>
        </form>
      </ModalOrSheet>
    </div>
  );
};
