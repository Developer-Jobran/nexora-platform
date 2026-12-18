import React, { useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronDown,
  Clock,
  Copy,
  HelpCircle,
  Lock,
  Upload,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { useNexora } from '../../context/NexoraContext';
import { cn, fileToDataUrl, formatDateTimeAr, formatUSDT } from '../../utils/format';
import {
  AnimatedNumber,
  Badge,
  Button,
  EmptyState,
  FieldLabel,
  inputClass,
  textareaClass,
  UnderlineTabs,
} from '../../components/ui/Primitives';

export const PortalWalletPage: React.FC = () => {
  const { db, currentShareholder, submitDepositRequest, submitWithdrawalRequest } = useNexora();
  const [tab, setTab] = useState<'deposit' | 'withdraw' | 'ledger'>('deposit');
  const [guideOpen, setGuideOpen] = useState(false);

  // نموذج الإيداع
  const activePayment = db.settings.paymentMethods.find((m) => m.enabled) ?? db.settings.paymentMethods[0];
  const [depAmount, setDepAmount] = useState('');
  const [depTxId, setDepTxId] = useState('');
  const [depNote, setDepNote] = useState('');
  const [depProof, setDepProof] = useState('');

  // نموذج السحب
  const [binanceId, setBinanceId] = useState('');
  const [binanceName, setBinanceName] = useState('');
  const [wdAmount, setWdAmount] = useState('');

  // فلتر السجل
  const [ledgerFilter, setLedgerFilter] = useState('all');

  const isActive = currentShareholder?.status === 'active';

  const wdGross = Math.max(0, Number(wdAmount) || 0);
  const feePercent = db.settings.withdrawalFeePercent;
  const wdFee = Math.round(((wdGross * feePercent) / 100) * 100) / 100;
  const wdNet = Math.max(0, Math.round((wdGross - wdFee) * 100) / 100);

  const myTransactions = useMemo(() => {
    if (!currentShareholder) return [];
    return db.transactions
      .filter((t) => t.shareholderId === currentShareholder.id)
      .filter((t) => {
        if (ledgerFilter === 'all') return true;
        if (ledgerFilter === 'deposit') return t.type === 'deposit_credit';
        if (ledgerFilter === 'profit') return t.type === 'profit_credit';
        if (ledgerFilter === 'withdraw') return t.type.startsWith('withdrawal_');
        if (ledgerFilter === 'booking') return t.type.startsWith('booking_');
        return true;
      });
  }, [db.transactions, currentShareholder, ledgerFilter]);

  if (!currentShareholder) return null;

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(activePayment.address);
      toast.success('تم نسخ عنوان USDT إلى الحافظة');
    } catch {
      toast.success('العنوان جاهز للنسخ يدوياً');
    }
  };

  const handleProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await fileToDataUrl(file);
    setDepProof(url);
    toast.success('تم إرفاق لقطة الشاشة');
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitDepositRequest({
      amount: Number(depAmount),
      network: activePayment.network,
      txId: depTxId,
      proofImage: depProof,
      note: depNote,
    });
    if (!res.ok) {
      toast.error(res.message);
      return;
    }
    setDepAmount('');
    setDepTxId('');
    setDepNote('');
    setDepProof('');
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitWithdrawalRequest({
      binanceId,
      binanceName,
      amount: Number(wdAmount),
    });
    if (!res.ok) {
      toast.error(res.message);
      return;
    }
    setBinanceId('');
    setBinanceName('');
    setWdAmount('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#0F1F38]">المحفظة والحركات المالية</h1>
        <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
          السحب متاح من رصيد الأرباح فقط بحد أدنى {formatUSDT(db.settings.minWithdrawal)} ورسوم {feePercent}%.
        </p>
      </div>

      {/* ملخص الثلاث خانات */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="nx-card p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#6B7280]">
            <span>رصيد الإيداعات</span>
            <Badge tone="navy" className="text-[10px] py-0.5 px-2">للمساهمة فقط</Badge>
          </div>
          <div className="text-2xl font-bold text-[#0F1F38]">
            <AnimatedNumber value={currentShareholder.wallet.depositBalance} suffix="USDT" />
          </div>
        </div>
        <div className="nx-card p-4 space-y-1 border-[#BFE7D8] bg-[#FAFCFB]">
          <div className="flex items-center justify-between text-xs text-[#0C7455]">
            <span>رصيد الأرباح</span>
            <Badge tone="success" className="text-[10px] py-0.5 px-2">قابل للسحب</Badge>
          </div>
          <div className="text-2xl font-bold text-[#0F8A65]">
            <AnimatedNumber value={currentShareholder.wallet.profitBalance} suffix="USDT" />
          </div>
        </div>
        <div className="nx-card p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#6B7280]">
            <span>رصيد معلّق</span>
            <Badge tone="warning" className="text-[10px] py-0.5 px-2">قيد المراجعة</Badge>
          </div>
          <div className="text-2xl font-bold text-[#92400E]">
            <AnimatedNumber value={currentShareholder.wallet.pendingBalance} suffix="USDT" />
          </div>
        </div>
      </div>

      <UnderlineTabs
        layoutKey="wallet-tabs"
        activeId={tab}
        onChange={(id) => setTab(id as 'deposit' | 'withdraw' | 'ledger')}
        items={[
          { id: 'deposit', label: 'إضافة رصيد (بينانس)', icon: ArrowDownLeft },
          { id: 'withdraw', label: 'طلب سحب (أرباح فقط)', icon: ArrowUpRight },
          { id: 'ledger', label: 'سجل الحركات', icon: Clock, count: myTransactions.length },
        ]}
      />

      {!isActive && (tab === 'deposit' || tab === 'withdraw') && (
        <div className="p-4 rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] flex items-center gap-3 text-xs sm:text-sm text-[#92400E]">
          <Lock className="w-5 h-5 shrink-0" strokeWidth={1.75} />
          <span>العمليات المالية (الإيداع والسحب) مقفلة حتى يتم تفعيل حسابك من الإدارة.</span>
        </div>
      )}

      {tab === 'deposit' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* بيانات التحويل وQR */}
          <div className="lg:col-span-5 space-y-4">
            <div className="nx-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#0F1F38]">{activePayment.name}</h2>
                  <p className="text-xs text-[#6B7280]">الشبكة المعتمدة: {activePayment.network}</p>
                </div>
                <Badge tone="gold">{activePayment.network}</Badge>
              </div>

              <div className="flex justify-center p-4 rounded-2xl bg-[#F7F8FA] border border-[#E6E9EF]">
                {activePayment.useCustomQr && activePayment.customQrImage ? (
                  <img
                    src={activePayment.customQrImage}
                    alt="رمز QR للإيداع"
                    className="w-44 h-44 object-contain rounded-xl bg-white p-2"
                  />
                ) : (
                  <div className="bg-white p-3 rounded-xl border border-[#E6E9EF]">
                    <QRCodeSVG value={activePayment.address} size={160} fgColor="#0F1F38" />
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-[#6B7280]">عنوان الإيداع (USDT)</span>
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F7F8FA] border border-[#E6E9EF]">
                  <code className="text-xs font-semibold text-[#0F1F38] truncate flex-1 text-left" dir="ltr">
                    {activePayment.address}
                  </code>
                  <Button size="sm" variant="secondary" icon={Copy} onClick={handleCopyAddress}>
                    نسخ
                  </Button>
                </div>
              </div>

              {/* دليل الخطوات */}
              <div className="rounded-xl border border-[#E6E9EF] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setGuideOpen((v) => !v)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 bg-[#F7F8FA] text-xs font-bold text-[#0F1F38]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-[#0F8A65]" strokeWidth={1.75} />
                    طريقة التحويل عبر بينانس خطوة بخطوة
                  </span>
                  <ChevronDown
                    className={cn('w-4 h-4 transition-transform', guideOpen && 'rotate-180')}
                    strokeWidth={1.75}
                  />
                </button>
                <AnimatePresence>
                  {guideOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <ol className="p-3.5 space-y-2 text-xs text-[#4B5563] leading-6 list-decimal list-inside bg-white">
                        {activePayment.guideSteps.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* نموذج تأكيد الإيداع */}
          <form onSubmit={handleDepositSubmit} className="lg:col-span-7 nx-card p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0F1F38]">إرسال تأكيد الإيداع للمراجعة</h2>
            <p className="text-xs text-[#6B7280]">
              بعد التحويل عبر بينانس، أرفق لقطة شاشة العملية ليتم اعتمادها وإضافة الرصيد إلى خانة «رصيد الإيداعات».
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FieldLabel label="المبلغ المحوّل (USDT)" required>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  disabled={!isActive}
                  value={depAmount}
                  onChange={(e) => setDepAmount(e.target.value)}
                  placeholder="مثال: 2500"
                  className={`${inputClass} tabular-nums`}
                />
              </FieldLabel>
              <FieldLabel label="رقم العملية (TxID)" hint="اختياري">
                <input
                  dir="ltr"
                  disabled={!isActive}
                  value={depTxId}
                  onChange={(e) => setDepTxId(e.target.value)}
                  placeholder="Hash / TxID"
                  className={`${inputClass} text-left`}
                />
              </FieldLabel>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-medium text-[#111827]">
                لقطة شاشة إيصال التحويل <span className="text-[#B42318]">*</span>
              </div>
              <label className={cn('block', isActive ? 'cursor-pointer' : 'opacity-50 pointer-events-none')}>
                <input type="file" accept="image/*" className="hidden" onChange={handleProofUpload} />
                <div className="h-36 rounded-2xl border-2 border-dashed border-[#D4D9E2] bg-[#F7F8FA] hover:border-[#0F1F38] flex flex-col items-center justify-center p-3 overflow-hidden transition-colors">
                  {depProof ? (
                    <img src={depProof} alt="لقطة الشاشة" className="h-full object-contain rounded-xl" />
                  ) : (
                    <div className="text-center space-y-1.5 text-[#6B7280]">
                      <Upload className="w-6 h-6 mx-auto" strokeWidth={1.75} />
                      <div className="text-xs font-semibold">اضغط لرفع صورة الإيصال</div>
                    </div>
                  )}
                </div>
              </label>
            </div>

            <FieldLabel label="ملاحظة للإدارة" hint="اختياري">
              <textarea
                rows={2}
                disabled={!isActive}
                value={depNote}
                onChange={(e) => setDepNote(e.target.value)}
                placeholder="أي تفاصيل إضافية عن التحويل"
                className={textareaClass}
              />
            </FieldLabel>

            <Button type="submit" variant="accent" fullWidth size="lg" disabled={!isActive}>
              إرسال طلب الإيداع
            </Button>
          </form>
        </div>
      )}

      {tab === 'withdraw' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onSubmit={handleWithdrawSubmit} className="lg:col-span-7 nx-card p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0F1F38]">طلب سحب أرباح إلى بينانس</h2>
            <p className="text-xs text-[#6B7280] leading-6">
              متاح السحب من <strong>رصيد الأرباح فقط</strong> ({formatUSDT(currentShareholder.wallet.profitBalance)}).
              مدة المعالجة: {db.settings.withdrawalProcessingLabel}.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FieldLabel label="معرّف بينانس (Binance ID)" required>
                <input
                  required
                  dir="ltr"
                  disabled={!isActive}
                  value={binanceId}
                  onChange={(e) => setBinanceId(e.target.value)}
                  placeholder="مثال: 738291045"
                  className={`${inputClass} text-left tabular-nums`}
                />
              </FieldLabel>
              <FieldLabel label="الاسم المسجل في بينانس" required>
                <input
                  required
                  disabled={!isActive}
                  value={binanceName}
                  onChange={(e) => setBinanceName(e.target.value)}
                  placeholder="الاسم الكامل كما في الحساب"
                  className={inputClass}
                />
              </FieldLabel>
            </div>

            <FieldLabel
              label="المبلغ المطلوب سحبه (USDT)"
              required
              hint={`الحد الأدنى ${db.settings.minWithdrawal} — المتاح ${formatUSDT(currentShareholder.wallet.profitBalance, false)}`}
            >
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.01"
                  required
                  disabled={!isActive}
                  value={wdAmount}
                  onChange={(e) => setWdAmount(e.target.value)}
                  placeholder={`${db.settings.minWithdrawal}`}
                  className={`${inputClass} tabular-nums flex-1`}
                />
                <Button
                  type="button"
                  variant="secondary"
                  disabled={!isActive || currentShareholder.wallet.profitBalance <= 0}
                  onClick={() => setWdAmount(String(currentShareholder.wallet.profitBalance))}
                >
                  الأقصى
                </Button>
              </div>
            </FieldLabel>

            {wdGross > currentShareholder.wallet.profitBalance && (
              <div className="p-3 rounded-xl bg-[#FEF3F2] border border-[#FECACA] text-xs text-[#B42318]">
                المبلغ المدخل يتجاوز رصيد الأرباح المتاح للسحب.
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              fullWidth
              size="lg"
              disabled={!isActive || wdGross > currentShareholder.wallet.profitBalance}
            >
              تأكيد إرسال طلب السحب
            </Button>
          </form>

          {/* ملخص احتساب الرسوم والصافي لحظياً */}
          <div className="lg:col-span-5 nx-card-dark p-6 text-white space-y-5 h-fit">
            <div className="flex items-center gap-2 text-xs text-white/70">
              <Wallet className="w-4 h-4 text-[#C69C4E]" strokeWidth={1.75} />
              <span>ملخص السحب اللحظي</span>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between py-2 border-b border-white/10">
                <span className="text-white/70">المبلغ المطلوب</span>
                <AnimatedNumber value={wdGross} suffix="USDT" className="font-bold" />
              </div>
              <div className="flex items-center justify-between py-2 border-b border-white/10">
                <span className="text-white/70">رسوم المعالجة ({feePercent}%)</span>
                <AnimatedNumber value={wdFee} prefix="-" suffix="USDT" className="font-semibold text-[#E8C984]" />
              </div>
              <div className="pt-2">
                <div className="text-xs text-white/60">الصافي المستلم في بينانس</div>
                <div className="text-3xl font-black text-[#4ADE80] mt-1">
                  <AnimatedNumber value={wdNet} suffix="USDT" />
                </div>
              </div>
            </div>
            <p className="text-[11px] text-white/65 leading-6">
              عند إرسال الطلب ينتقل المبلغ من «رصيد الأرباح» إلى «رصيد معلّق». في حال رفض الطلب يعود المبلغ كاملاً تلقائياً إلى رصيد الأرباح.
            </p>
          </div>
        </div>
      )}

      {tab === 'ledger' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {[
              { id: 'all', label: 'الكل' },
              { id: 'deposit', label: 'إيداعات' },
              { id: 'profit', label: 'أرباح' },
              { id: 'booking', label: 'حجوزات' },
              { id: 'withdraw', label: 'سحوبات' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setLedgerFilter(f.id)}
                className={cn(
                  'px-3.5 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap transition-colors',
                  ledgerFilter === f.id
                    ? 'bg-[#0F1F38] text-white border-[#0F1F38]'
                    : 'bg-white text-[#4B5563] border-[#E6E9EF] hover:bg-[#F2F4F7]'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          {myTransactions.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="لا توجد حركات مطابقة"
              description="ستظهر هنا جميع الإيداعات والأرباح وطلبات الحجز والسحب."
            />
          ) : (
            <div className="nx-card overflow-hidden">
              <div className="divide-y divide-[#E6E9EF]">
                {myTransactions.map((tx) => {
                  const isIn = tx.direction === 'in';
                  const isHold = tx.direction === 'hold';
                  const pillLabel = isIn ? 'مكتملة' : isHold ? 'قيد المراجعة' : 'منفّذة';
                  const pillClass = isIn
                    ? 'border-[#BFE7D8] text-[#0C7455] bg-[#E7F5F0]/50'
                    : isHold
                    ? 'border-[#FDE68A] text-[#92400E] bg-[#FEF3C7]/45'
                    : 'border-[#E6E9EF] text-[#4B5563] bg-white';
                  return (
                    <div key={tx.id} className="px-4 sm:px-5 py-4 flex items-center justify-between gap-3 hover:bg-[#F7F8FA]/60 transition-colors">
                      <div className="flex items-center gap-3.5 min-w-0">
                        {isIn ? (
                          <ArrowUpRight className="w-4 h-4 text-[#0F8A65] shrink-0" strokeWidth={1.9} />
                        ) : (
                          <ArrowDownLeft className={cn('w-4 h-4 shrink-0', isHold ? 'text-[#92400E]' : 'text-[#0F1F38]')} strokeWidth={1.9} />
                        )}
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-bold text-[#0F1F38] truncate">{tx.title}</div>
                          <div className="text-[11px] text-[#6B7280] mt-0.5">
                            {formatDateTimeAr(tx.createdAt)}
                            {tx.note ? ` • ${tx.note}` : ''}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span
                          className={cn(
                            'text-xs sm:text-sm font-bold tabular-nums',
                            isIn ? 'text-[#0F8A65]' : isHold ? 'text-[#92400E]' : 'text-[#0F1F38]'
                          )}
                          dir="ltr"
                        >
                          {isIn ? '+' : '-'}{formatUSDT(tx.amount)}
                        </span>
                        <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded-full border', pillClass)}>
                          {pillLabel}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
