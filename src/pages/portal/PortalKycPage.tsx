import React, { useRef, useState } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Eraser,
  FileText,
  PenTool,
  Type,
  Upload,
} from 'lucide-react';
import { toast } from 'sonner';
import { useNexora } from '../../context/NexoraContext';
import type { IdDocumentType, SignatureMethod } from '../../types/nexora';
import { cn, fileToDataUrl } from '../../utils/format';
import { Badge, Button, FieldLabel, inputClass, PillTabs } from '../../components/ui/Primitives';
import { ContractPreviewModal } from '../../components/ui/ContractPreviewModal';

export const PortalKycPage: React.FC = () => {
  const { db, currentShareholder, submitKycAndContract } = useNexora();
  const sigRef = useRef<SignatureCanvas | null>(null);

  const [city, setCity] = useState(currentShareholder?.kyc.city ?? '');
  const [address, setAddress] = useState(currentShareholder?.kyc.address ?? '');
  const [education, setEducation] = useState(currentShareholder?.kyc.education ?? '');
  const [occupation, setOccupation] = useState(currentShareholder?.kyc.occupation ?? '');
  const [idType, setIdType] = useState<IdDocumentType>(currentShareholder?.kyc.idType ?? 'national_id');
  const [idFront, setIdFront] = useState(currentShareholder?.kyc.idFrontImage ?? '');
  const [idBack, setIdBack] = useState(currentShareholder?.kyc.idBackImage ?? '');
  const [passportImg, setPassportImg] = useState(currentShareholder?.kyc.passportImage ?? '');

  const [sigMethod, setSigMethod] = useState<SignatureMethod>(currentShareholder?.kyc.signatureMethod ?? 'draw');
  const [typedName, setTypedName] = useState(
    currentShareholder?.kyc.signatureMethod === 'typed'
      ? currentShareholder?.kyc.signatureData ?? currentShareholder?.fullName ?? ''
      : currentShareholder?.fullName ?? ''
  );
  const [agreed, setAgreed] = useState(Boolean(currentShareholder?.kyc.contractSigned));
  const [previewOpen, setPreviewOpen] = useState(false);

  if (!currentShareholder) return null;

  const handleUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      toast.error('يفضل اختيار صورة أقل من 3 ميجابايت في المعاينة.');
      return;
    }
    const url = await fileToDataUrl(file);
    setter(url);
    toast.success('تم إرفاق الصورة بنجاح');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!city.trim() || !address.trim() || !education.trim() || !occupation.trim()) {
      toast.error('يرجى إكمال كافة البيانات الشخصية.');
      return;
    }
    if (idType === 'national_id' && (!idFront || !idBack)) {
      toast.error('يرجى رفع الوجه الأمامي والخلفي للبطاقة الشخصية.');
      return;
    }
    if (idType === 'passport' && !passportImg) {
      toast.error('يرجى رفع صورة جواز السفر.');
      return;
    }
    if (!agreed) {
      toast.error('يجب الموافقة على نص العقد العام قبل الإرسال.');
      return;
    }

    let signatureData = currentShareholder.kyc.signatureData ?? '';
    if (sigMethod === 'draw') {
      if (sigRef.current && !sigRef.current.isEmpty()) {
        signatureData = sigRef.current.getTrimmedCanvas().toDataURL('image/png');
      } else if (!currentShareholder.kyc.contractSigned || currentShareholder.kyc.signatureMethod !== 'draw') {
        toast.error('يرجى رسم توقيعك داخل المربع المخصص أو التبديل إلى كتابة الاسم.');
        return;
      }
    } else {
      if (!typedName.trim()) {
        toast.error('يرجى كتابة الاسم الكامل للتوقيع.');
        return;
      }
      signatureData = typedName.trim();
    }

    submitKycAndContract({
      city,
      address,
      education,
      occupation,
      idType,
      idFrontImage: idType === 'national_id' ? idFront : undefined,
      idBackImage: idType === 'national_id' ? idBack : undefined,
      passportImage: idType === 'passport' ? passportImg : undefined,
      contractSigned: true,
      signatureMethod: sigMethod,
      signatureData,
      contractVersion: db.settings.contractVersion,
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F1F38]">التوثيق والعقد العام الواحد</h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            يُوقَّع العقد العام مرة واحدة فقط عند توثيق الحساب ويشمل جميع الباقات والفرص المستقبلية.
          </p>
        </div>
        {currentShareholder.kyc.contractSigned && (
          <Button variant="secondary" size="sm" icon={FileText} onClick={() => setPreviewOpen(true)}>
            معاينة وتحميل العقد PDF
          </Button>
        )}
      </div>

      {currentShareholder.status === 'suspended' && (
        <div className="p-4 rounded-2xl bg-[#FEF3F2] border border-[#FECACA] flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#B42318] shrink-0 mt-0.5" strokeWidth={1.75} />
          <div className="text-xs sm:text-sm text-[#7F1D1D] leading-6">
            <strong>مطلوب إعادة التوثيق: </strong>
            {currentShareholder.suspensionReason}
          </div>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        {/* شريط مراحل التوثيق المتدرج (مستلهم من الصورة المرجعية) */}
        <div className="nx-card p-4 sm:p-5 space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1.5">
              <div className={cn('h-1.5 rounded-full transition-colors', city && address && education && occupation ? 'bg-[#0F8A65]' : 'bg-[#0F1F38]')} />
              <div className="text-[11px] font-bold text-[#0F1F38]">1. البيانات الشخصية</div>
            </div>
            <div className="space-y-1.5">
              <div className={cn('h-1.5 rounded-full transition-colors', (idType === 'passport' ? passportImg : idFront && idBack) ? 'bg-[#0F8A65]' : 'bg-[#E6E9EF]')} />
              <div className="text-[11px] font-bold text-[#0F1F38]">2. إثبات الهوية</div>
            </div>
            <div className="space-y-1.5">
              <div className={cn('h-1.5 rounded-full transition-colors', currentShareholder.kyc.contractSigned ? 'bg-[#0F8A65]' : 'bg-[#E6E9EF]')} />
              <div className="text-[11px] font-bold text-[#0F1F38]">3. توقيع العقد العام</div>
            </div>
          </div>
        </div>

        {/* البيانات الشخصية */}
        <section className="nx-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0F1F38]">1. البيانات الشخصية</h2>
            <Badge tone="navy">أساسي</Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FieldLabel label="الموقع / المدينة" required>
              <input value={city} onChange={(e) => setCity(e.target.value)} className={inputClass} placeholder="مثال: الرياض" />
            </FieldLabel>
            <FieldLabel label="العنوان" required>
              <input value={address} onChange={(e) => setAddress(e.target.value)} className={inputClass} placeholder="الحي، الشارع، رقم المبنى" />
            </FieldLabel>
            <FieldLabel label="المؤهل العلمي" required>
              <input value={education} onChange={(e) => setEducation(e.target.value)} className={inputClass} placeholder="مثال: بكالوريوس إدارة أعمال" />
            </FieldLabel>
            <FieldLabel label="العمل الحالي" required>
              <input value={occupation} onChange={(e) => setOccupation(e.target.value)} className={inputClass} placeholder="مثال: مهندس / مستشار مالي" />
            </FieldLabel>
          </div>
        </section>

        {/* مستند إثبات الهوية */}
        <section className="nx-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-base font-bold text-[#0F1F38]">2. إثبات الهوية</h2>
            <PillTabs
              layoutKey="kyc-id-type"
              activeId={idType}
              onChange={(id) => setIdType(id as IdDocumentType)}
              items={[
                { id: 'national_id', label: 'بطاقة شخصية (وجه/خلف)' },
                { id: 'passport', label: 'جواز سفر (صورة واحدة)' },
              ]}
            />
          </div>

          {idType === 'national_id' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: 'الوجه الأمامي للبطاقة', val: idFront, set: setIdFront },
                { label: 'الوجه الخلفي للبطاقة', val: idBack, set: setIdBack },
              ].map((slot) => (
                <div key={slot.label} className="space-y-2">
                  <div className="text-xs font-semibold text-[#111827]">{slot.label}</div>
                  <label className="block cursor-pointer group">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUpload(e, slot.set)}
                    />
                    <div
                      className={cn(
                        'h-44 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center p-3 overflow-hidden transition-colors',
                        slot.val
                          ? 'border-[#0F8A65]/40 bg-[#F7F8FA]'
                          : 'border-[#D4D9E2] bg-[#F7F8FA] group-hover:border-[#0F1F38]'
                      )}
                    >
                      {slot.val ? (
                        <img src={slot.val} alt={slot.label} className="w-full h-full object-contain rounded-xl" />
                      ) : (
                        <div className="text-center space-y-2 text-[#6B7280]">
                          <Upload className="w-6 h-6 mx-auto" strokeWidth={1.75} />
                          <div className="text-xs font-semibold">اضغط لرفع الصورة</div>
                        </div>
                      )}
                    </div>
                  </label>
                </div>
              ))}
            </div>
          ) : (
            <div className="max-w-md space-y-2">
              <div className="text-xs font-semibold text-[#111827] flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-[#0F1F38]" strokeWidth={1.75} />
                صفحة البيانات الرئيسية لجواز السفر (صورة واحدة فقط)
              </div>
              <label className="block cursor-pointer group">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUpload(e, setPassportImg)}
                />
                <div className="h-48 rounded-2xl border-2 border-dashed border-[#D4D9E2] bg-[#F7F8FA] group-hover:border-[#0F1F38] flex flex-col items-center justify-center p-3 overflow-hidden">
                  {passportImg ? (
                    <img src={passportImg} alt="جواز السفر" className="w-full h-full object-contain rounded-xl" />
                  ) : (
                    <div className="text-center space-y-2 text-[#6B7280]">
                      <Upload className="w-6 h-6 mx-auto" strokeWidth={1.75} />
                      <div className="text-xs font-semibold">اضغط لرفع صورة الجواز</div>
                    </div>
                  )}
                </div>
              </label>
            </div>
          )}
        </section>

        {/* العقد العام والتوقيع الإلكتروني */}
        <section className="nx-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#0F1F38]">3. العقد العام والتوقيع الإلكتروني</h2>
              <p className="text-xs text-[#6B7280]">الإصدار الحالي: {db.settings.contractVersion}</p>
            </div>
            {currentShareholder.kyc.contractSigned && (
              <Badge tone="success" icon={CheckCircle2}>موقّع ومحفوظ</Badge>
            )}
          </div>

          <div className="max-h-60 overflow-y-auto p-4 rounded-2xl bg-[#F7F8FA] border border-[#E6E9EF] text-xs sm:text-sm leading-8 text-[#374151] whitespace-pre-line">
            {db.settings.contractText}
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs sm:text-sm font-bold text-[#0F1F38]">اختر طريقة التوقيع المفضلة:</span>
              <PillTabs
                layoutKey="sig-method"
                activeId={sigMethod}
                onChange={(id) => setSigMethod(id as SignatureMethod)}
                items={[
                  { id: 'draw', label: 'الرسم باليد / القلم' },
                  { id: 'typed', label: 'كتابة الاسم الكامل' },
                ]}
              />
            </div>

            {sigMethod === 'draw' ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#6B7280]">
                  <span className="inline-flex items-center gap-1.5">
                    <PenTool className="w-3.5 h-3.5" strokeWidth={1.75} />
                    وقّع داخل الإطار بالإصبع أو القلم أو الفأرة
                  </span>
                  <button
                    type="button"
                    onClick={() => sigRef.current?.clear()}
                    className="inline-flex items-center gap-1 text-[#B42318] font-semibold hover:underline"
                  >
                    <Eraser className="w-3.5 h-3.5" strokeWidth={1.75} />
                    مسح التوقيع
                  </button>
                </div>
                <div className="rounded-2xl border border-[#CBD5E1] bg-white overflow-hidden">
                  <SignatureCanvas
                    ref={sigRef}
                    penColor="#0F1F38"
                    canvasProps={{ className: 'w-full h-40 touch-none' }}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <FieldLabel label="الاسم الكامل للتوقيع الرسمي" required>
                  <div className="relative">
                    <Type className="w-4 h-4 text-[#9CA3AF] absolute right-3.5 top-3.5" strokeWidth={1.75} />
                    <input
                      value={typedName}
                      onChange={(e) => setTypedName(e.target.value)}
                      className={`${inputClass} pr-10`}
                      placeholder="اكتب اسمك الكامل كما في الهوية"
                    />
                  </div>
                </FieldLabel>
                <div className="h-24 rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F7F8FA] flex items-center justify-center px-4">
                  <span className="signature-script text-2xl sm:text-3xl text-[#0F1F38]">
                    {typedName || 'معاينة التوقيع'}
                  </span>
                </div>
              </div>
            )}
          </div>

          <label className="flex items-start gap-2.5 pt-2 cursor-pointer">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-1 w-4 h-4 accent-[#0F8A65]"
            />
            <span className="text-xs sm:text-sm text-[#374151] leading-6">
              أقرّ بقراءة العقد العام والموافقة على جميع بنوده، وأؤكد صحة البيانات ومستندات الهوية المرفوعة.
            </span>
          </label>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <Button type="submit" variant="primary" size="lg">
              {currentShareholder.status === 'suspended' ? 'إعادة إرسال المستندات للمراجعة' : 'حفظ وإرسال التوثيق والعقد'}
            </Button>
            {currentShareholder.kyc.contractSigned && (
              <Button type="button" variant="secondary" size="lg" icon={FileText} onClick={() => setPreviewOpen(true)}>
                معاينة PDF
              </Button>
            )}
          </div>
        </section>
      </form>

      <ContractPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        shareholder={currentShareholder}
        contractText={db.settings.contractText}
      />
    </div>
  );
};
