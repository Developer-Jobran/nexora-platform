import React, { useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  ChevronDown,
  Clock,
  Copy,
  CreditCard,
  Globe2,
  HelpCircle,
  Lock,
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

type CountryCode = 'SA' | 'AE' | 'QA' | 'KW' | 'BH' | 'OM' | 'EG' | 'YE' | 'SY' | 'SD';
type MethodKey = 'binance' | 'iban' | 'mada';

const COUNTRIES: { code: CountryCode; name: string; group: 'gcc_eg' | 'binance_only' }[] = [
  { code: 'AE', name: 'الإمارات العربية المتحدة', group: 'gcc_eg' },
  { code: 'SA', name: 'المملكة العربية السعودية', group: 'gcc_eg' },
  { code: 'QA', name: 'قطر', group: 'gcc_eg' },
  { code: 'KW', name: 'الكويت', group: 'gcc_eg' },
  { code: 'BH', name: 'البحرين', group: 'gcc_eg' },
  { code: 'OM', name: 'عُمان', group: 'gcc_eg' },
  { code: 'EG', name: 'مصر', group: 'gcc_eg' },
  { code: 'YE', name: 'اليمن', group: 'binance_only' },
  { code: 'SY', name: 'سوريا', group: 'binance_only' },
  { code: 'SD', name: 'السودان', group: 'binance_only' },
];

export const PortalWalletPage: React.FC = () => {
  const { db, currentShareholder, submitDepositRequest, submitWithdrawalRequest } = useNexora();
  const [tab, setTab] = useState<'deposit' | 'withdraw' | 'ledger'>('deposit');
  const [guideOpen, setGuideOpen] = useState(false);

  // الدولة والوسيلة المختارة
  const [country, setCountry] = useState<CountryCode>('AE');
  const [method, setMethod] = useState<MethodKey>('binance');

  const countryMeta = COUNTRIES.find((c) => c.code === country) ?? COUNTRIES[0];
  const isBinanceOnly = countryMeta.group === 'binance_only';
  const activeMethod: MethodKey = isBinanceOnly ? 'binance' : method;

  const activePayment = db.settings.paymentMethods.find((m) => m.enabled) ?? db.settings.paymentMethods[0];
  const [depAmount, setDepAmount] = useState('');
  const [depTxId, setDepTxId] = useState('');
  const [depNote, setDepNote] = useState('');
  const [depProof, setDepProof] = useState('');

  const [binanceId, setBinanceId] = useState('');
  const [binanceName, setBinanceName] = useState('');
  const [wdAmount, setWdAmount] = useState('');

  // حقول صورية مبدئية للتحويل البنكي الدولي ومدى
  const [ibanValue, setIbanValue] = useState('');
  const [bankName, setBankName] = useState('');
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
        if (ledgerFilter === 'payout') return t.type === 'payout_credit';
        if (ledgerFilter === 'withdraw') return t.type.startsWith('withdrawal_');
        if (ledgerFilter === 'booking') return t.type.startsWith('booking_');
        return true;
      });
  }, [db.transactions, currentShareholder, ledgerFilter]);

  if (!currentShareholder) return null;
  const balance = currentShareholder.wallet.balance;

  const handleCopy = async (text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(msg);
    } catch {
      toast.success('تم التجهيز للنسخ');
    }
  };

  const handleProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDepProof(await fileToDataUrl(file));
    toast.success('تم إرفاق لقطة الشاشة');
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeMethod !== 'binance') {
      toast.success('طلب معاينة صوري — سيتم تفعيل الدفع عبر ' + (activeMethod === 'iban' ? 'الحوالة البنكية (IBAN)' : 'مدى') + ' عند الربط الفعلي.');
      return;
    }
    const res = submitDepositRequest({
      amount: Number(depAmount),
      network: activePayment.network,
      txId: depTxId,
      proofImage: depProof,
      note: `${countryMeta.name}${depNote ? ` — ${depNote}` : ''}`,
    });
    if (!res.ok) return toast.error(res.message);
    setDepAmount('');
    setDepTxId('');
    setDepNote('');
    setDepProof('');
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeMethod !== 'binance') {
      toast.success('طلب سحب صوري (معاينة) — سيتم تفعيل السحب البنكي عند الربط الفعلي.');
      return;
    }
    const res = submitWithdrawalRequest({ binanceId, binanceName, amount: Number(wdAmount) });
    if (!res.ok) return toast.error(res.message);
    setBinanceId('');
    setBinanceName('');
    setWdAmount('');
  };

  const methodSelectorNode = (
    <div className="p-4 rounded-2xl bg-[#F7F8FA] border border-[#E6E9EF] space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
        <div className="sm:col-span-5">
          <FieldLabel label="اختر دولتك">
            <div className="relative">
              <Globe2 className="w-4 h-4 text-[#6B7280] absolute right-3 top-3.5 pointer-events-none" strokeWidth={1.75} />
              <select
                value={country}
                onChange={(e) => {
                  const next = e.target.value as CountryCode;
                  setCountry(next);
                  const meta = COUNTRIES.find((c) => c.code === next);
                  if (meta?.group === 'binance_only') setMethod('binance');
                }}
                className={`${inputClass} bg-white pr-9 h-10 text-xs font-semibold`}
              >
                <optgroup label="دول الخليج ومصر">
                  {COUNTRIES.filter((c) => c.group === 'gcc_eg').map((c) => (
                    <option key={c.code} value={c.code}>{c.name}</option>
                  ))}
                </optgroup>
                <optgroup label="أسواق بينانس فقط">
                  {COUNTRIES.filter((c) => c.group === 'binance_only').map((c) => (
                    <option key={c.code} value={c.code}>{c.name}</option>
                  ))}
                </optgroup>
              </select>
            </div>
          </FieldLabel>
        </div>

        <div className="sm:col-span-7 space-y-1.5">
          <div className="text-[11px] font-medium text-[#6B7280]">
            {isBinanceOnly ? 'الوسيلة المتاحة لهذه الدولة:' : 'اختر وسيلة الإيداع / السحب:'}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMethod('binance')}
              className={cn(
                'h-10 px-3.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 transition-colors',
                activeMethod === 'binance'
                  ? 'bg-[#0F1F38] text-white border-[#0F1F38]'
                  : 'bg-white text-[#4B5563] border-[#E6E9EF] hover:border-[#0F1F38]/40'
              )}
            >
              <Wallet className="w-3.5 h-3.5" strokeWidth={1.75} />
              بينانس USDT
            </button>

            {!isBinanceOnly && (
              <>
                <button
                  type="button"
                  onClick={() => setMethod('iban')}
                  className={cn(
                    'h-10 px-3.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 transition-colors',
                    activeMethod === 'iban'
                      ? 'bg-[#0F1F38] text-white border-[#0F1F38]'
                      : 'bg-white text-[#4B5563] border-[#E6E9EF] hover:border-[#0F1F38]/40'
                  )}
                >
                  <Building2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                  حوالة بنكية (IBAN)
                </button>
                <button
                  type="button"
                  onClick={() => setMethod('mada')}
                  className={cn(
                    'h-10 px-3.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 transition-colors',
                    activeMethod === 'mada'
                      ? 'bg-[#0F1F38] text-white border-[#0F1F38]'
                      : 'bg-white text-[#4B5563] border-[#E6E9EF] hover:border-[#0F1F38]/40'
                  )}
                >
                  <CreditCard className="w-3.5 h-3.5" strokeWidth={1.75} />
                  مدى
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F1F38]">المحفظة الموحّدة</h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-0.5">
            الحد الأدنى للسحب {formatUSDT(db.settings.minWithdrawal)} • رسوم {feePercent}%
          </p>
        </div>
      </div>

      {/* بطاقة الرصيد الواحد */}
      <div className="nx-card-dark p-5 sm:p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs text-white/70">
            <Wallet className="w-4 h-4 text-[#C69C4E]" strokeWidth={1.75} />
            <span>الرصيد المتاح في المحفظة</span>
          </div>
          <div className="text-3xl sm:text-4xl font-black mt-1.5">
            <AnimatedNumber value={balance} suffix="USDT" />
          </div>
        </div>
        <div className="text-xs text-white/65">
          الدولة المحددة: <strong className="text-white">{countryMeta.name}</strong>
        </div>
      </div>

      <UnderlineTabs
        layoutKey="wallet-tabs"
        activeId={tab}
        onChange={(id) => setTab(id as 'deposit' | 'withdraw' | 'ledger')}
        items={[
          { id: 'deposit', label: 'إيداع', icon: ArrowDownLeft },
          { id: 'withdraw', label: 'سحب', icon: ArrowUpRight },
          { id: 'ledger', label: 'السجل', icon: Clock, count: myTransactions.length },
        ]}
      />

      {!isActive && (tab === 'deposit' || tab === 'withdraw') && (
        <div className="p-3.5 rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] flex items-center gap-2.5 text-xs text-[#92400E]">
          <Lock className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          <span>العمليات المالية مقفلة حتى تفعيل حسابك من الإدارة.</span>
        </div>
      )}

      {(tab === 'deposit' || tab === 'withdraw') && methodSelectorNode}

      {tab === 'deposit' && (
        <AnimatePresence mode="wait">
          {activeMethod === 'binance' ? (
            <motion.div
              key="dep-binance"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-4"
            >
              <div className="lg:col-span-5 nx-card p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#0F1F38]">{activePayment.name}</span>
                  <Badge tone="gold">{activePayment.network}</Badge>
                </div>
                <div className="flex justify-center p-3 rounded-2xl bg-[#F7F8FA] border border-[#E6E9EF]">
                  <div className="bg-white p-2.5 rounded-xl border border-[#E6E9EF]">
                    <QRCodeSVG value={activePayment.address} size={136} fgColor="#0F1F38" />
                  </div>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-xl bg-[#F7F8FA] border border-[#E6E9EF]">
                  <code className="text-[11px] font-semibold text-[#0F1F38] truncate flex-1 text-left" dir="ltr">
                    {activePayment.address}
                  </code>
                  <Button size="sm" variant="secondary" icon={Copy} onClick={() => handleCopy(activePayment.address, 'تم نسخ عنوان USDT')}>
                    نسخ
                  </Button>
                </div>
                <button
                  type="button"
                  onClick={() => setGuideOpen((v) => !v)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#F7F8FA] text-[11px] font-bold text-[#0F1F38]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5 text-[#0F8A65]" strokeWidth={1.75} />
                    خطوات التحويل السريعة
                  </span>
                  <ChevronDown className={cn('w-3.5 h-3.5 transition-transform', guideOpen && 'rotate-180')} />
                </button>
                {guideOpen && (
                  <ol className="px-3 text-[11px] text-[#4B5563] leading-6 list-decimal list-inside space-y-1">
                    {activePayment.guideSteps.map((s, i) => <li key={i}>{s}</li>)}
                  </ol>
                )}
              </div>

              <form onSubmit={handleDepositSubmit} className="lg:col-span-7 nx-card p-5 space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <FieldLabel label="المبلغ (USDT)" required>
                    <input type="number" step="0.01" min="1" required disabled={!isActive} value={depAmount} onChange={(e) => setDepAmount(e.target.value)} placeholder="500" className={`${inputClass} h-10 tabular-nums`} />
                  </FieldLabel>
                  <FieldLabel label="TxID" hint="اختياري">
                    <input dir="ltr" disabled={!isActive} value={depTxId} onChange={(e) => setDepTxId(e.target.value)} placeholder="Hash" className={`${inputClass} h-10 text-left`} />
                  </FieldLabel>
                </div>
                <label className={cn('block', isActive ? 'cursor-pointer' : 'opacity-50 pointer-events-none')}>
                  <input type="file" accept="image/*" className="hidden" onChange={handleProofUpload} />
                  <div className="h-28 rounded-2xl border-2 border-dashed border-[#D4D9E2] bg-[#F7F8FA] flex items-center justify-center p-2 overflow-hidden text-xs text-[#6B7280] font-semibold">
                    {depProof ? <img src={depProof} alt="الإيصال" className="h-full object-contain rounded-lg" /> : 'ارفع لقطة شاشة إيصال التحويل *'}
                  </div>
                </label>
                <input disabled={!isActive} value={depNote} onChange={(e) => setDepNote(e.target.value)} placeholder="ملاحظة اختيارية" className={`${inputClass} h-10`} />
                <Button type="submit" variant="accent" fullWidth size="md" disabled={!isActive}>
                  إرسال تأكيد الإيداع
                </Button>
              </form>
            </motion.div>
          ) : activeMethod === 'iban' ? (
            <motion.form
              key="dep-iban"
              onSubmit={handleDepositSubmit}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="nx-card p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-bold text-[#0F1F38]">الحوالة البنكية الدولية (IBAN)</div>
                <Badge tone="info">معاينة مبدئية</Badge>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#F7F8FA] border border-[#E6E9EF] flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] text-[#6B7280]">رقم IBAN</div>
                    <div className="font-bold text-[#0F1F38] truncate" dir="ltr">AE48 0260 0010 1984 5520 101</div>
                  </div>
                  <button type="button" onClick={() => handleCopy('AE480260001019845520101', 'تم نسخ رقم الآيبان')} className="text-[#0F8A65] font-bold shrink-0">نسخ</button>
                </div>
                <div className="p-3 rounded-xl bg-[#F7F8FA] border border-[#E6E9EF]">
                  <div className="text-[10px] text-[#6B7280]">اسم المستفيد / Swift</div>
                  <div className="font-bold text-[#0F1F38]" dir="ltr">NEXORA SOLAR • NBADAEAAXXX</div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FieldLabel label="المبلغ المحوّل (USD)">
                  <input type="number" min="1" value={depAmount} onChange={(e) => setDepAmount(e.target.value)} placeholder="500" className={`${inputClass} h-10 tabular-nums`} />
                </FieldLabel>
                <FieldLabel label="مرجع الحوالة">
                  <input value={depTxId} onChange={(e) => setDepTxId(e.target.value)} placeholder="رقم المرجع البنكي" className={`${inputClass} h-10`} />
                </FieldLabel>
              </div>
              <Button type="submit" variant="primary" fullWidth size="md">
                إرسال طلب الإيداع (معاينة صورية)
              </Button>
            </motion.form>
          ) : (
            <motion.form
              key="dep-mada"
              onSubmit={handleDepositSubmit}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="nx-card p-5 space-y-4 max-w-xl"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-bold text-[#0F1F38]">الإيداع عبر بطاقة مدى (Mada)</div>
                <Badge tone="info">معاينة مبدئية</Badge>
              </div>
              <FieldLabel label="المبلغ (USD)">
                <input type="number" min="1" value={depAmount} onChange={(e) => setDepAmount(e.target.value)} placeholder="250" className={`${inputClass} h-10 tabular-nums`} />
              </FieldLabel>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <input dir="ltr" placeholder="رقم البطاقة (0000 0000 0000 0000)" className={`${inputClass} h-10 text-left tabular-nums`} />
                </div>
                <input dir="ltr" placeholder="MM/YY" className={`${inputClass} h-10 text-left tabular-nums`} />
              </div>
              <Button type="submit" variant="accent" fullWidth size="md">
                متابعة الدفع عبر مدى (صوري)
              </Button>
            </motion.form>
          )}
        </AnimatePresence>
      )}

      {tab === 'withdraw' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <form onSubmit={handleWithdrawSubmit} className="lg:col-span-7 nx-card p-5 space-y-3.5">
            {activeMethod === 'binance' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FieldLabel label="Binance ID" required>
                  <input required dir="ltr" disabled={!isActive} value={binanceId} onChange={(e) => setBinanceId(e.target.value)} placeholder="738291045" className={`${inputClass} h-10 text-left tabular-nums`} />
                </FieldLabel>
                <FieldLabel label="الاسم في بينانس" required>
                  <input required disabled={!isActive} value={binanceName} onChange={(e) => setBinanceName(e.target.value)} placeholder="الاسم الكامل" className={`${inputClass} h-10`} />
                </FieldLabel>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FieldLabel label={activeMethod === 'iban' ? 'رقم الآيبان (IBAN)' : 'رقم البطاقة / الحساب'} required>
                  <input required dir="ltr" value={ibanValue} onChange={(e) => setIbanValue(e.target.value)} placeholder={activeMethod === 'iban' ? 'SA00 0000...' : '0000 0000...'} className={`${inputClass} h-10 text-left`} />
                </FieldLabel>
                <FieldLabel label="اسم البنك / حامل الحساب" required>
                  <input required value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="مثال: الراجحي / أبوظبي الأول" className={`${inputClass} h-10`} />
                </FieldLabel>
              </div>
            )}

            <FieldLabel label="المبلغ المطلوب سحبه (USDT)" required hint={`الحد الأدنى ${db.settings.minWithdrawal}`}>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.01"
                  required
                  disabled={!isActive}
                  value={wdAmount}
                  onChange={(e) => setWdAmount(e.target.value)}
                  placeholder={`${db.settings.minWithdrawal}`}
                  className={`${inputClass} h-10 tabular-nums flex-1`}
                />
                <Button type="button" size="sm" variant="secondary" disabled={!isActive || balance <= 0} onClick={() => setWdAmount(String(balance))}>
                  الكل
                </Button>
              </div>
            </FieldLabel>

            {wdGross > balance && (
              <div className="p-2.5 rounded-xl bg-[#FEF3F2] text-xs text-[#B42318]">
                المبلغ يتجاوز رصيد محفظتك المتاح.
              </div>
            )}

            <Button type="submit" fullWidth size="md" disabled={!isActive || wdGross > balance}>
              {activeMethod === 'binance' ? 'تأكيد طلب السحب' : 'إرسال طلب سحب (معاينة صورية)'}
            </Button>
          </form>

          <div className="lg:col-span-5 nx-card-dark p-5 text-white space-y-3 h-fit">
            <div className="text-xs text-white/70 font-semibold">ملخص السحب اللحظي</div>
            <div className="flex items-center justify-between text-sm py-1.5 border-b border-white/10">
              <span className="text-white/70">المطلوب</span>
              <AnimatedNumber value={wdGross} suffix="USDT" className="font-bold" />
            </div>
            <div className="flex items-center justify-between text-sm py-1.5 border-b border-white/10">
              <span className="text-white/70">الرسوم ({feePercent}%)</span>
              <AnimatedNumber value={wdFee} prefix="-" suffix="USDT" className="font-semibold text-[#E8C984]" />
            </div>
            <div className="pt-1">
              <div className="text-[11px] text-white/60">الصافي المستلم</div>
              <div className="text-2xl font-black text-[#4ADE80]">
                <AnimatedNumber value={wdNet} suffix="USDT" />
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'ledger' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {[
              { id: 'all', label: 'الكل' },
              { id: 'deposit', label: 'إيداعات' },
              { id: 'payout', label: 'دفعات وعوائد' },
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
                    : 'bg-white text-[#4B5563] border-[#E6E9EF]'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          {myTransactions.length === 0 ? (
            <EmptyState icon={Clock} title="لا توجد حركات مطابقة" description="ستظهر هنا جميع الإيداعات والدفعات والسحوبات." />
          ) : (
            <div className="nx-card overflow-hidden divide-y divide-[#E6E9EF]">
              {myTransactions.map((tx) => {
                const isIn = tx.direction === 'in';
                return (
                  <div key={tx.id} className="px-4 py-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {isIn ? (
                        <ArrowUpRight className="w-4 h-4 text-[#0F8A65] shrink-0" strokeWidth={1.9} />
                      ) : (
                        <ArrowDownLeft className="w-4 h-4 text-[#0F1F38] shrink-0" strokeWidth={1.9} />
                      )}
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-bold text-[#0F1F38] truncate">{tx.title}</div>
                        <div className="text-[11px] text-[#6B7280] mt-0.5">{formatDateTimeAr(tx.createdAt)}</div>
                      </div>
                    </div>
                    <span className={cn('text-xs sm:text-sm font-bold tabular-nums shrink-0', isIn ? 'text-[#0F8A65]' : 'text-[#0F1F38]')} dir="ltr">
                      {isIn ? '+' : '-'}{formatUSDT(tx.amount)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
