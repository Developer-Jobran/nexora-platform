import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Upload,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { useNexora } from '../../context/NexoraContext';
import type { WithdrawalRequest } from '../../types/nexora';
import { fileToDataUrl, formatDateTimeAr, formatUSDT } from '../../utils/format';
import {
  Badge,
  Button,
  EmptyState,
  FieldLabel,
  inputClass,
  ModalOrSheet,
  textareaClass,
  UnderlineTabs,
} from '../../components/ui/Primitives';

export const AdminTreasuryPage: React.FC = () => {
  const {
    db,
    approveDeposit,
    rejectDeposit,
    approveWithdrawal,
    rejectWithdrawal,
    hasPermission,
  } = useNexora();

  const [tab, setTab] = useState<'deposits' | 'withdrawals'>('deposits');
  const [zoomImage, setZoomImage] = useState<string | null>(null);

  // رفض طلب
  const [rejectTarget, setRejectTarget] = useState<{ type: 'deposit' | 'withdrawal'; id: string } | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // اعتماد السحب مع إثبات اختياري
  const [approveWdTarget, setApproveWdTarget] = useState<WithdrawalRequest | null>(null);
  const [transferTxId, setTransferTxId] = useState('');
  const [receiptImg, setReceiptImg] = useState('');

  const canApprove = hasPermission('treasury', 'approve_financial');

  const getShName = (id: string) =>
    db.shareholders.find((s) => s.id === id)?.fullName ?? 'مساهم';

  const pendingDepCount = db.depositRequests.filter((d) => d.status === 'pending').length;
  const pendingWdCount = db.withdrawalRequests.filter((w) => w.status === 'pending').length;

  const statusMeta = (status: string) => {
    if (status === 'approved') return { label: 'معتمد', tone: 'success' as const, icon: CheckCircle2 };
    if (status === 'rejected') return { label: 'مرفوض', tone: 'danger' as const, icon: XCircle };
    return { label: 'معلّق', tone: 'warning' as const, icon: Clock };
  };

  const handleRejectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    const res =
      rejectTarget.type === 'deposit'
        ? rejectDeposit(rejectTarget.id, rejectReason)
        : rejectWithdrawal(rejectTarget.id, rejectReason);
    if (!res.ok) toast.error(res.message);
    else {
      setRejectReason('');
      setRejectTarget(null);
    }
  };

  const handleApproveWithdrawal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!approveWdTarget) return;
    const res = approveWithdrawal(approveWdTarget.id, {
      receiptImage: receiptImg || undefined,
      transferTxId: transferTxId || undefined,
    });
    if (!res.ok) toast.error(res.message);
    else {
      setTransferTxId('');
      setReceiptImg('');
      setApproveWdTarget(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#0F1F38]">مراجعة الإيداعات والسحوبات</h1>
        <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
          اعتماد الإيداعات يضيف مباشرة لرصيد الإيداعات. اعتماد السحب يتيح إرفاق إيصال التحويل ورقم العملية ليصلا للوارد.
        </p>
      </div>

      <UnderlineTabs
        layoutKey="admin-treasury-tabs"
        activeId={tab}
        onChange={(id) => setTab(id as 'deposits' | 'withdrawals')}
        items={[
          { id: 'deposits', label: 'طلبات الإيداع', icon: ArrowDownLeft, count: pendingDepCount },
          { id: 'withdrawals', label: 'طلبات السحب', icon: ArrowUpRight, count: pendingWdCount },
        ]}
      />

      {tab === 'deposits' && (
        <div className="space-y-4">
          {db.depositRequests.length === 0 ? (
            <EmptyState icon={ArrowDownLeft} title="لا توجد طلبات إيداع" description="ستظهر طلبات الإيداع المرسلة من المساهمين هنا." />
          ) : (
            db.depositRequests.map((dep) => {
              const meta = statusMeta(dep.status);
              return (
                <div key={dep.id} className="nx-card p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <div className="lg:col-span-3">
                    <button
                      type="button"
                      onClick={() => setZoomImage(dep.proofImage)}
                      className="w-full h-36 rounded-2xl border border-[#E6E9EF] bg-[#F7F8FA] overflow-hidden hover:border-[#0F1F38] transition-colors"
                    >
                      <img src={dep.proofImage} alt="إيصال الإيداع" className="w-full h-full object-contain" />
                    </button>
                    <div className="text-[10px] text-[#6B7280] text-center mt-1">اضغط لتكبير الإيصال</div>
                  </div>
                  <div className="lg:col-span-9 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-base font-bold text-[#0F1F38]">{getShName(dep.shareholderId)}</div>
                        <div className="text-xs text-[#6B7280]">{formatDateTimeAr(dep.createdAt)} • الشبكة: {dep.network}</div>
                      </div>
                      <Badge tone={meta.tone} icon={meta.icon}>{meta.label}</Badge>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E6E9EF] text-xs">
                      <div>
                        <span className="text-[#6B7280]">المبلغ: </span>
                        <span className="font-bold text-[#0F1F38] text-sm tabular-nums">{formatUSDT(dep.amount)}</span>
                      </div>
                      <div className="truncate">
                        <span className="text-[#6B7280]">TxID: </span>
                        <span className="font-semibold" dir="ltr">{dep.txId || 'غير مرفق'}</span>
                      </div>
                    </div>

                    {dep.note && <p className="text-xs text-[#4B5563]">ملاحظة المساهم: {dep.note}</p>}
                    {dep.rejectionReason && (
                      <div className="text-xs text-[#B42318] bg-[#FEF3F2] px-3 py-2 rounded-xl">
                        سبب الرفض: {dep.rejectionReason}
                      </div>
                    )}

                    {dep.status === 'pending' && canApprove && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <Button size="sm" variant="accent" icon={CheckCircle2} onClick={() => approveDeposit(dep.id)}>
                          اعتماد وإضافة للرصيد
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          icon={XCircle}
                          onClick={() => {
                            setRejectReason('');
                            setRejectTarget({ type: 'deposit', id: dep.id });
                          }}
                        >
                          رفض مع السبب
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'withdrawals' && (
        <div className="space-y-4">
          {db.withdrawalRequests.length === 0 ? (
            <EmptyState icon={ArrowUpRight} title="لا توجد طلبات سحب" description="ستظهر هنا طلبات سحب الأرباح." />
          ) : (
            db.withdrawalRequests.map((wd) => {
              const meta = statusMeta(wd.status);
              return (
                <div key={wd.id} className="nx-card p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-base font-bold text-[#0F1F38]">{getShName(wd.shareholderId)}</div>
                      <div className="text-xs text-[#6B7280]">{formatDateTimeAr(wd.createdAt)}</div>
                    </div>
                    <Badge tone={meta.tone} icon={meta.icon}>{meta.label}</Badge>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 p-3.5 rounded-2xl bg-[#F7F8FA] border border-[#E6E9EF] text-xs">
                    <div>
                      <div className="text-[#6B7280]">Binance ID</div>
                      <div className="font-bold text-[#0F1F38] tabular-nums mt-0.5" dir="ltr">{wd.binanceId}</div>
                    </div>
                    <div>
                      <div className="text-[#6B7280]">الاسم في بينانس</div>
                      <div className="font-bold text-[#0F1F38] mt-0.5">{wd.binanceName}</div>
                    </div>
                    <div>
                      <div className="text-[#6B7280]">المبلغ المطلوب</div>
                      <div className="font-bold text-[#0F1F38] tabular-nums mt-0.5">{formatUSDT(wd.grossAmount)}</div>
                    </div>
                    <div>
                      <div className="text-[#6B7280]">الرسوم ({wd.feePercent}%)</div>
                      <div className="font-bold text-[#9C7632] tabular-nums mt-0.5">{formatUSDT(wd.feeAmount)}</div>
                    </div>
                    <div>
                      <div className="text-[#6B7280]">الصافي للتحويل</div>
                      <div className="font-bold text-[#0F8A65] tabular-nums mt-0.5">{formatUSDT(wd.netAmount)}</div>
                    </div>
                  </div>

                  {wd.rejectionReason && (
                    <div className="text-xs text-[#B42318] bg-[#FEF3F2] px-3 py-2 rounded-xl">
                      سبب الرفض: {wd.rejectionReason} — أُعيد المبلغ إلى رصيد الأرباح.
                    </div>
                  )}

                  {wd.status === 'approved' && (wd.transferTxId || wd.receiptImage) && (
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#0C7455] bg-[#E7F5F0] px-3.5 py-2.5 rounded-xl">
                      {wd.transferTxId && <span>رقم العملية المرسل للوارد: <strong dir="ltr">{wd.transferTxId}</strong></span>}
                      {wd.receiptImage && (
                        <button type="button" onClick={() => setZoomImage(wd.receiptImage ?? null)} className="underline font-bold">
                          عرض إيصال التحويل المرفق
                        </button>
                      )}
                    </div>
                  )}

                  {wd.status === 'pending' && canApprove && (
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        variant="accent"
                        icon={CheckCircle2}
                        onClick={() => {
                          setTransferTxId('');
                          setReceiptImg('');
                          setApproveWdTarget(wd);
                        }}
                      >
                        اعتماد وإرسال الإثبات
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        icon={XCircle}
                        onClick={() => {
                          setRejectReason('');
                          setRejectTarget({ type: 'withdrawal', id: wd.id });
                        }}
                      >
                        رفض وإعادة للأرباح
                      </Button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* نافذة اعتماد السحب مع خانة اختيارية لإرفاق إيصال التحويل */}
      <ModalOrSheet
        open={Boolean(approveWdTarget)}
        onClose={() => setApproveWdTarget(null)}
        title="اعتماد طلب السحب"
        subtitle={approveWdTarget ? `الصافي المطلوب تحويله: ${formatUSDT(approveWdTarget.netAmount)}` : ''}
      >
        <form onSubmit={handleApproveWithdrawal} className="space-y-4">
          <FieldLabel label="رقم العملية المرجعي (TxID)" hint="اختياري">
            <input
              dir="ltr"
              value={transferTxId}
              onChange={(e) => setTransferTxId(e.target.value)}
              placeholder="مثال: TX-NX-90124"
              className={`${inputClass} text-left`}
            />
          </FieldLabel>

          <div className="space-y-1.5">
            <div className="text-xs font-medium text-[#111827]">
              إرفاق صورة إيصال التحويل <span className="text-[#6B7280]">(اختياري — تصل للمساهم بالوارد)</span>
            </div>
            <label className="block cursor-pointer">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setReceiptImg(await fileToDataUrl(file));
                  toast.success('تم إرفاق صورة الإيصال');
                }}
              />
              <div className="h-36 rounded-2xl border-2 border-dashed border-[#D4D9E2] bg-[#F7F8FA] flex flex-col items-center justify-center p-3 overflow-hidden">
                {receiptImg ? (
                  <img src={receiptImg} alt="إيصال التحويل" className="h-full object-contain rounded-xl" />
                ) : (
                  <div className="text-center text-xs text-[#6B7280] space-y-1">
                    <Upload className="w-5 h-5 mx-auto" strokeWidth={1.75} />
                    <div>اضغط لرفع صورة الإيصال</div>
                  </div>
                )}
              </div>
            </label>
          </div>

          <Button type="submit" variant="accent" fullWidth size="lg">
            تأكيد اعتماد السحب وإرسال الإشعار
          </Button>
        </form>
      </ModalOrSheet>

      {/* نافذة الرفض مع السبب */}
      <ModalOrSheet
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title={rejectTarget?.type === 'deposit' ? 'رفض طلب الإيداع' : 'رفض طلب السحب وإعادة المبلغ'}
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <FieldLabel label="سبب الرفض (يُرسل تلقائياً إلى البريد الوارد)" required>
            <textarea
              rows={3}
              required
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="اكتب سبباً واضحاً ومهذباً للمساهم..."
              className={textareaClass}
            />
          </FieldLabel>
          <Button type="submit" variant="danger" fullWidth size="lg">
            تأكيد الرفض
          </Button>
        </form>
      </ModalOrSheet>

      <ModalOrSheet open={Boolean(zoomImage)} onClose={() => setZoomImage(null)} title="معاينة الإيصال" maxWidth="2xl">
        {zoomImage && <img src={zoomImage} alt="معاينة الإيصال" className="w-full rounded-xl object-contain" />}
      </ModalOrSheet>
    </div>
  );
};
