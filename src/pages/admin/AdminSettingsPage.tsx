import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Download,
  FileText,
  Globe2,
  History,
  Mail,
  Printer,
  Settings,
  Upload,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { useNexora } from '../../context/NexoraContext';
import {
  exportToCsv,
  fileToDataUrl,
  formatDateTimeAr,
  interpolateTemplate,
} from '../../utils/format';
import {
  Badge,
  Button,
  FieldLabel,
  inputClass,
  textareaClass,
  UnderlineTabs,
} from '../../components/ui/Primitives';

export const AdminSettingsPage: React.FC = () => {
  const {
    db,
    updatePaymentMethods,
    updateWithdrawalRules,
    updateLandingConfig,
    updateTemplate,
    updateContractText,
  } = useNexora();

  const [tab, setTab] = useState<'payments' | 'landing' | 'templates' | 'reports' | 'audit'>('payments');

  // وسائل الدفع
  const [methods, setMethods] = useState(db.settings.paymentMethods);
  const [minWd, setMinWd] = useState(String(db.settings.minWithdrawal));
  const [feePct, setFeePct] = useState(String(db.settings.withdrawalFeePercent));
  const [procLabel, setProcLabel] = useState(db.settings.withdrawalProcessingLabel);

  // الصفحة الرئيسية
  const [landing, setLanding] = useState(db.settings.landing);

  // القوالب
  const [selectedTplKey, setSelectedTplKey] = useState(db.settings.templates[0]?.key);
  const activeTpl = db.settings.templates.find((t) => t.key === selectedTplKey) ?? db.settings.templates[0];
  const [tplTitle, setTplTitle] = useState(activeTpl.title);
  const [tplBody, setTplBody] = useState(activeTpl.body);

  // العقد
  const [contractText, setContractText] = useState(db.settings.contractText);
  const [contractVer, setContractVer] = useState(db.settings.contractVersion);

  const selectTemplate = (key: typeof selectedTplKey) => {
    setSelectedTplKey(key);
    const t = db.settings.templates.find((x) => x.key === key);
    if (t) {
      setTplTitle(t.title);
      setTplBody(t.body);
    }
  };

  const previewVars = {
    اسم_المساهم: 'أحمد الشمري',
    المبلغ: '1,500',
    الصافي: '1,470',
    اسم_الباقة: 'باقة البنية الرقمية الأساسية',
    رقم_العملية: 'TX-NX-88412',
    السبب: 'توضيح مثال للسبب الإداري',
  };

  const primaryMethod = methods[0];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#0F1F38]">الإعدادات والقوالب والتقارير</h1>
        <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
          تحكم كامل ببيانات بينانس، قواعد السحب، نصوص الرئيسية، القوالب التلقائية، التصدير، وسجل التدقيق.
        </p>
      </div>

      <UnderlineTabs
        layoutKey="admin-settings-tabs"
        activeId={tab}
        onChange={(id) => setTab(id as typeof tab)}
        items={[
          { id: 'payments', label: 'بينانس وقواعد السحب', icon: Wallet },
          { id: 'landing', label: 'الواجهة الرئيسية والعقد', icon: Globe2 },
          { id: 'templates', label: 'قوالب الرسائل', icon: Mail },
          { id: 'reports', label: 'التقارير والتصدير', icon: FileText },
          { id: 'audit', label: 'سجل التدقيق', icon: History, count: db.auditLogs.length },
        ]}
      />

      {tab === 'payments' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 nx-card p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0F1F38]">إعدادات الإيداع (Binance USDT)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FieldLabel label="اسم الوسيلة">
                <input
                  value={primaryMethod.name}
                  onChange={(e) =>
                    setMethods(methods.map((m, i) => (i === 0 ? { ...m, name: e.target.value } : m)))
                  }
                  className={inputClass}
                />
              </FieldLabel>
              <FieldLabel label="الشبكة">
                <input
                  value={primaryMethod.network}
                  onChange={(e) =>
                    setMethods(methods.map((m, i) => (i === 0 ? { ...m, network: e.target.value } : m)))
                  }
                  className={inputClass}
                />
              </FieldLabel>
            </div>
            <FieldLabel label="عنوان USDT">
              <input
                dir="ltr"
                value={primaryMethod.address}
                onChange={(e) =>
                  setMethods(methods.map((m, i) => (i === 0 ? { ...m, address: e.target.value } : m)))
                }
                className={`${inputClass} text-left`}
              />
            </FieldLabel>

            <div className="flex flex-wrap items-center gap-4 p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E6E9EF]">
              <div className="bg-white p-2 rounded-xl border border-[#E6E9EF]">
                {primaryMethod.useCustomQr && primaryMethod.customQrImage ? (
                  <img src={primaryMethod.customQrImage} alt="QR" className="w-20 h-20 object-contain" />
                ) : (
                  <QRCodeSVG value={primaryMethod.address} size={80} fgColor="#0F1F38" />
                )}
              </div>
              <div className="space-y-2 flex-1 min-w-[180px]">
                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={primaryMethod.useCustomQr}
                    onChange={(e) =>
                      setMethods(methods.map((m, i) => (i === 0 ? { ...m, useCustomQr: e.target.checked } : m)))
                    }
                    className="w-4 h-4 accent-[#0F1F38]"
                  />
                  استخدام صورة QR مخصصة بدلاً من المولّد تلقائياً
                </label>
                <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F8A65] cursor-pointer">
                  <Upload className="w-3.5 h-3.5" strokeWidth={1.75} />
                  رفع صورة QR مخصصة
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await fileToDataUrl(file);
                      setMethods(methods.map((m, i) => (i === 0 ? { ...m, customQrImage: url, useCustomQr: true } : m)));
                      toast.success('تم رفع صورة QR');
                    }}
                  />
                </label>
              </div>
            </div>

            <FieldLabel label="خطوات الإيداع (سطر لكل خطوة)">
              <textarea
                rows={4}
                value={primaryMethod.guideSteps.join('\n')}
                onChange={(e) =>
                  setMethods(
                    methods.map((m, i) => (i === 0 ? { ...m, guideSteps: e.target.value.split('\n').filter(Boolean) } : m))
                  )
                }
                className={textareaClass}
              />
            </FieldLabel>

            <Button onClick={() => updatePaymentMethods(methods)} variant="primary">
              حفظ إعدادات بينانس
            </Button>
          </div>

          <div className="lg:col-span-5 nx-card p-5 sm:p-6 space-y-4 h-fit">
            <h2 className="text-base font-bold text-[#0F1F38]">قواعد السحب</h2>
            <FieldLabel label="الحد الأدنى للسحب (USDT)">
              <input
                type="number"
                value={minWd}
                onChange={(e) => setMinWd(e.target.value)}
                className={`${inputClass} tabular-nums`}
              />
            </FieldLabel>
            <FieldLabel label="نسبة رسوم السحب (%)">
              <input
                type="number"
                step="0.1"
                value={feePct}
                onChange={(e) => setFeePct(e.target.value)}
                className={`${inputClass} tabular-nums`}
              />
            </FieldLabel>
            <FieldLabel label="مدة المعالجة المعروضة للمساهم">
              <input
                value={procLabel}
                onChange={(e) => setProcLabel(e.target.value)}
                className={inputClass}
              />
            </FieldLabel>
            <Button
              fullWidth
              variant="accent"
              onClick={() => updateWithdrawalRules(Number(minWd) || 100, Number(feePct) || 2, procLabel)}
            >
              حفظ قواعد السحب
            </Button>
          </div>
        </div>
      )}

      {tab === 'landing' && (
        <div className="space-y-5">
          <div className="nx-card p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0F1F38]">محتوى الصفحة الرئيسية والإحصائيات</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FieldLabel label="العنوان الرئيسي">
                <input
                  value={landing.heroTitle}
                  onChange={(e) => setLanding({ ...landing, heroTitle: e.target.value })}
                  className={inputClass}
                />
              </FieldLabel>
              <FieldLabel label="الشارة العلوية">
                <input
                  value={landing.heroEyebrow}
                  onChange={(e) => setLanding({ ...landing, heroEyebrow: e.target.value })}
                  className={inputClass}
                />
              </FieldLabel>
              <FieldLabel label="إحصائية المساهمين">
                <input
                  value={landing.statShareholdersValue}
                  onChange={(e) => setLanding({ ...landing, statShareholdersValue: e.target.value })}
                  className={inputClass}
                />
              </FieldLabel>
              <FieldLabel label="إحصائية المساهمات الرقمية">
                <input
                  value={landing.statProjectsValue}
                  onChange={(e) => setLanding({ ...landing, statProjectsValue: e.target.value })}
                  className={inputClass}
                />
              </FieldLabel>
              <FieldLabel label="رابط واتساب">
                <input
                  dir="ltr"
                  value={landing.whatsappUrl}
                  onChange={(e) => setLanding({ ...landing, whatsappUrl: e.target.value })}
                  className={`${inputClass} text-left`}
                />
              </FieldLabel>
              <FieldLabel label="رابط تيليجرام">
                <input
                  dir="ltr"
                  value={landing.telegramUrl}
                  onChange={(e) => setLanding({ ...landing, telegramUrl: e.target.value })}
                  className={`${inputClass} text-left`}
                />
              </FieldLabel>
            </div>

            <FieldLabel label="النص التعريفي">
              <textarea
                rows={3}
                value={landing.heroSubtitle}
                onChange={(e) => setLanding({ ...landing, heroSubtitle: e.target.value })}
                className={textareaClass}
              />
            </FieldLabel>

            <div className="flex flex-wrap gap-4 p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E6E9EF] text-xs font-semibold">
              {[
                { key: 'showStats' as const, label: 'إظهار الإحصائيات' },
                { key: 'showSteps' as const, label: 'إظهار خطوات الانضمام' },
                { key: 'showOpportunities' as const, label: 'إظهار الباقات والفرص' },
                { key: 'showContact' as const, label: 'إظهار قسم التواصل' },
              ].map((sw) => (
                <label key={sw.key} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={landing[sw.key]}
                    onChange={(e) => setLanding({ ...landing, [sw.key]: e.target.checked })}
                    className="w-4 h-4 accent-[#0F8A65]"
                  />
                  {sw.label}
                </label>
              ))}
            </div>

            <Button onClick={() => updateLandingConfig(landing)}>حفظ محتوى الرئيسية</Button>
          </div>

          <div className="nx-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#0F1F38]">نص العقد العام الواحد</h2>
              <input
                value={contractVer}
                onChange={(e) => setContractVer(e.target.value)}
                className={`${inputClass} w-28 h-9 text-xs`}
                aria-label="إصدار العقد"
              />
            </div>
            <textarea
              rows={8}
              value={contractText}
              onChange={(e) => setContractText(e.target.value)}
              className={textareaClass}
            />
            <Button variant="secondary" onClick={() => updateContractText(contractText, contractVer)}>
              حفظ نص العقد العام
            </Button>
          </div>
        </div>
      )}

      {tab === 'templates' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 space-y-2">
            {db.settings.templates.map((tpl) => (
              <button
                key={tpl.key}
                type="button"
                onClick={() => selectTemplate(tpl.key)}
                className={
                  tpl.key === selectedTplKey
                    ? 'w-full text-right px-4 py-3 rounded-xl bg-[#0F1F38] text-white text-xs font-bold'
                    : 'w-full text-right px-4 py-3 rounded-xl bg-white border border-[#E6E9EF] text-[#374151] text-xs font-semibold hover:bg-[#F7F8FA]'
                }
              >
                {tpl.label}
              </button>
            ))}
          </div>

          <div className="lg:col-span-8 nx-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              {['{اسم_المساهم}', '{المبلغ}', '{الصافي}', '{اسم_الباقة}', '{رقم_العملية}', '{السبب}'].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setTplBody((prev) => `${prev} ${v}`)}
                  className="px-2 py-1 rounded-lg bg-[#EEF2F7] text-[#0F1F38] font-semibold hover:bg-[#E2E8F0]"
                >
                  {v}
                </button>
              ))}
            </div>
            <FieldLabel label="عنوان الرسالة">
              <input value={tplTitle} onChange={(e) => setTplTitle(e.target.value)} className={inputClass} />
            </FieldLabel>
            <FieldLabel label="نص القالب">
              <textarea rows={4} value={tplBody} onChange={(e) => setTplBody(e.target.value)} className={textareaClass} />
            </FieldLabel>
            <div className="p-4 rounded-2xl bg-[#F7F8FA] border border-[#E6E9EF] space-y-1">
              <div className="text-[11px] font-bold text-[#0F8A65]">معاينة حية</div>
              <div className="text-sm font-bold text-[#0F1F38]">{interpolateTemplate(tplTitle, previewVars)}</div>
              <div className="text-xs text-[#4B5563] leading-6">{interpolateTemplate(tplBody, previewVars)}</div>
            </div>
            <Button
              variant="accent"
              onClick={() => updateTemplate({ ...activeTpl, title: tplTitle, body: tplBody })}
            >
              حفظ القالب
            </Button>
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              title: 'تقرير المساهمين والأرصدة',
              desc: 'تصدير جميع المساهمين مع حالة الحساب وأرصدة الإيداعات والأرباح والمعلّق.',
              onExport: () =>
                exportToCsv(
                  'nexora-shareholders.csv',
                  ['الاسم', 'البريد', 'الحالة', 'المدينة', 'رصيد المحفظة', 'محتجز داخلياً'],
                  db.shareholders.map((s) => [
                    s.fullName, s.email, s.status, s.kyc.city, s.wallet.balance, s.wallet.heldBalance,
                  ])
                ),
            },
            {
              title: 'تقرير طلبات الإيداع',
              desc: 'كافة الإيداعات المعتمدة والمعلقة والمرفوضة عبر بينانس.',
              onExport: () =>
                exportToCsv(
                  'nexora-deposits.csv',
                  ['المعرف', 'المبلغ', 'الشبكة', 'TxID', 'الحالة', 'التاريخ'],
                  db.depositRequests.map((d) => [d.id, d.amount, d.network, d.txId ?? '', d.status, d.createdAt])
                ),
            },
            {
              title: 'تقرير طلبات السحب',
              desc: 'تفاصيل المبلغ المطلوب والرسوم والصافي وبيانات بينانس.',
              onExport: () =>
                exportToCsv(
                  'nexora-withdrawals.csv',
                  ['المعرف', 'Binance ID', 'المبلغ', 'الرسوم', 'الصافي', 'الحالة', 'التاريخ'],
                  db.withdrawalRequests.map((w) => [w.id, w.binanceId, w.grossAmount, w.feeAmount, w.netAmount, w.status, w.createdAt])
                ),
            },
            {
              title: 'تقرير المساهمات والأرباح الموزعة',
              desc: 'جميع المساهمات النشطة والمعلقة والمرفوضة والأرباح المضافة.',
              onExport: () =>
                exportToCsv(
                  'nexora-subscriptions.csv',
                  ['الباقة', 'المبلغ', 'العائد %', 'المستحق الكلي', 'المصروف فعلياً', 'الدفعات', 'الحالة'],
                  db.subscriptions.map((s) => [
                    s.termsSnapshot.opportunityTitle, s.amount, s.termsSnapshot.expectedReturnPercent, s.termsSnapshot.totalReturnAmount, s.actualPaidOut, `${s.paidInstallments}/${s.termsSnapshot.totalInstallments}`, s.status,
                  ])
                ),
            },
          ].map((rep) => (
            <div key={rep.title} className="nx-card p-5 space-y-3">
              <h3 className="text-base font-bold text-[#0F1F38]">{rep.title}</h3>
              <p className="text-xs text-[#6B7280] leading-6">{rep.desc}</p>
              <div className="flex items-center gap-2 pt-1">
                <Button
                  size="sm"
                  icon={Download}
                  onClick={() => {
                    rep.onExport();
                    toast.success('تم تحميل ملف CSV (متوافق مع Excel)');
                  }}
                >
                  تصدير Excel/CSV
                </Button>
                <Button size="sm" variant="secondary" icon={Printer} onClick={() => window.print()}>
                  طباعة PDF
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'audit' && (
        <div className="nx-card overflow-x-auto">
          <table className="w-full text-right text-xs min-w-[720px]">
            <thead className="bg-[#F7F8FA] border-b border-[#E6E9EF] text-[#6B7280]">
              <tr>
                <th className="py-3 px-4 font-semibold">الوقت</th>
                <th className="py-3 px-4 font-semibold">الموظف / الدور</th>
                <th className="py-3 px-4 font-semibold">الإجراء</th>
                <th className="py-3 px-4 font-semibold">الكيان المتأثر</th>
                <th className="py-3 px-4 font-semibold">قبل / بعد</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E9EF]">
              {db.auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#F7F8FA]/60">
                  <td className="py-3 px-4 text-[#6B7280] whitespace-nowrap">{formatDateTimeAr(log.createdAt)}</td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-[#0F1F38]">{log.actorName}</div>
                    <div className="text-[11px] text-[#6B7280]">{log.actorRole}</div>
                  </td>
                  <td className="py-3 px-4"><Badge tone="navy">{log.actionType}</Badge></td>
                  <td className="py-3 px-4 font-medium">{log.targetLabel}</td>
                  <td className="py-3 px-4 text-[#6B7280]">
                    {log.beforeValue ? `${log.beforeValue} ← ` : ''}
                    {log.afterValue ?? '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
