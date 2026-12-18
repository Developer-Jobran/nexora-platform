import React, { useState } from 'react';
import { CheckCircle2, ClipboardCheck, Clock, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useNexora } from '../../context/NexoraContext';
import { formatDateTimeAr, formatUSDT } from '../../utils/format';
import {
  Badge,
  Button,
  EmptyState,
  FieldLabel,
  ModalOrSheet,
  PillTabs,
  textareaClass,
} from '../../components/ui/Primitives';

export const AdminBookingsPage: React.FC = () => {
  const { db, approveBooking, rejectBooking, hasPermission } = useNexora();
  const [filter, setFilter] = useState('pending_review');
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [reason, setReason] = useState('');

  const canApprove = hasPermission('bookings', 'approve_financial');

  const getShName = (id: string) =>
    db.shareholders.find((s) => s.id === id)?.fullName ?? 'مساهم';

  const list = db.subscriptions.filter((s) =>
    filter === 'all' ? true : s.status === filter
  );

  const pendingCount = db.subscriptions.filter((s) => s.status === 'pending_review').length;

  const statusMeta = (status: string) => {
    if (status === 'active') return { label: 'مقبول ونشط', tone: 'success' as const, icon: CheckCircle2 };
    if (status === 'rejected') return { label: 'مرفوض', tone: 'danger' as const, icon: XCircle };
    return { label: 'بانتظار القرار', tone: 'warning' as const, icon: Clock };
  };

  const handleReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectId) return;
    const res = rejectBooking(rejectId, reason);
    if (!res.ok) toast.error(res.message);
    else {
      setReason('');
      setRejectId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F1F38]">إدارة طلبات الحجز</h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            عند رفض أي طلب حجز يعود كل مبلغ تلقائياً إلى نفس الخانة الأصلية التي خُصم منها (إيداعات أو أرباح).
          </p>
        </div>
        <PillTabs
          layoutKey="admin-bookings-filter"
          activeId={filter}
          onChange={setFilter}
          items={[
            { id: 'pending_review', label: 'المعلقة', count: pendingCount },
            { id: 'active', label: 'المقبولة' },
            { id: 'rejected', label: 'المرفوضة' },
            { id: 'all', label: 'الكل' },
          ]}
        />
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="لا توجد طلبات حجز في هذا التصنيف"
          description="عند تقديم المساهمين طلبات حجز جديدة ستظهر هنا للمراجعة والاعتماد."
        />
      ) : (
        <div className="space-y-4">
          {list.map((sub) => {
            const meta = statusMeta(sub.status);
            return (
              <div key={sub.id} className="nx-card p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-base font-bold text-[#0F1F38]">{getShName(sub.shareholderId)}</div>
                    <div className="text-xs text-[#6B7280] mt-0.5">
                      {sub.termsSnapshot.opportunityTitle} • {formatDateTimeAr(sub.createdAt)}
                    </div>
                  </div>
                  <Badge tone={meta.tone} icon={meta.icon}>{meta.label}</Badge>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-2xl bg-[#F7F8FA] border border-[#E6E9EF] text-xs">
                  <div>
                    <div className="text-[#6B7280]">إجمالي الحجز</div>
                    <div className="font-bold text-[#0F1F38] tabular-nums mt-0.5">{formatUSDT(sub.amount)}</div>
                  </div>
                  <div>
                    <div className="text-[#6B7280]">من رصيد الإيداعات</div>
                    <div className="font-bold text-[#0F1F38] tabular-nums mt-0.5">{formatUSDT(sub.fromDeposit)}</div>
                  </div>
                  <div>
                    <div className="text-[#6B7280]">من رصيد الأرباح</div>
                    <div className="font-bold text-[#0F8A65] tabular-nums mt-0.5">{formatUSDT(sub.fromProfit)}</div>
                  </div>
                  <div>
                    <div className="text-[#6B7280]">الشروط المثبتة</div>
                    <div className="font-bold mt-0.5">
                      {sub.termsSnapshot.expectedReturnPercent}% • {sub.termsSnapshot.durationMonths} أشهر
                    </div>
                  </div>
                </div>

                {sub.status === 'rejected' && sub.rejectionReason && (
                  <div className="text-xs text-[#B42318] bg-[#FEF3F2] px-3.5 py-2.5 rounded-xl">
                    سبب الرفض: {sub.rejectionReason} — أُعيد المبلغ إلى نفس الخانة الأصلية.
                  </div>
                )}

                {sub.status === 'pending_review' && canApprove && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Button size="sm" variant="accent" icon={CheckCircle2} onClick={() => approveBooking(sub.id)}>
                      قبول وتثبيت الشروط
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      icon={XCircle}
                      onClick={() => {
                        setReason('');
                        setRejectId(sub.id);
                      }}
                    >
                      رفض وإرجاع المبالغ
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <ModalOrSheet
        open={Boolean(rejectId)}
        onClose={() => setRejectId(null)}
        title="رفض طلب الحجز"
        subtitle="سيعود كل مبلغ تلقائياً إلى نفس الخانة التي خُصم منها (إيداعات أو أرباح)."
      >
        <form onSubmit={handleReject} className="space-y-4">
          <FieldLabel label="سبب الرفض" required>
            <textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="اكتب السبب الذي سيصل للمساهم في البريد الوارد..."
              className={textareaClass}
            />
          </FieldLabel>
          <Button type="submit" variant="danger" fullWidth size="lg">
            تأكيد الرفض وإرجاع الرصيد
          </Button>
        </form>
      </ModalOrSheet>
    </div>
  );
};
