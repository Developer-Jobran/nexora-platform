import React from 'react';
import { Printer, CheckCircle2, FileText } from 'lucide-react';
import type { Shareholder } from '../../types/nexora';
import { formatDateAr } from '../../utils/format';
import { Button, ModalOrSheet, NexoraLogo } from './Primitives';

export const ContractPreviewModal: React.FC<{
  open: boolean;
  onClose: () => void;
  shareholder: Shareholder;
  contractText: string;
}> = ({ open, onClose, shareholder, contractText }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <ModalOrSheet
      open={open}
      onClose={onClose}
      title="العقد العام الموقّع — معاينة PDF"
      subtitle={`الإصدار ${shareholder.kyc.contractVersion} • ${shareholder.fullName}`}
      maxWidth="2xl"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#F2F4F7] border border-[#E6E9EF] no-print">
          <div className="flex items-center gap-2 text-xs text-[#4B5563]">
            <FileText className="w-4 h-4 text-[#0F1F38]" strokeWidth={1.75} />
            <span>جاهز للمعاينة أو الحفظ كملف PDF عبر نافذة الطباعة</span>
          </div>
          <Button size="sm" icon={Printer} onClick={handlePrint}>
            طباعة / حفظ PDF
          </Button>
        </div>

        <div className="print-sheet bg-white border border-[#E6E9EF] rounded-2xl p-6 sm:p-8 space-y-6 text-[#111827]">
          <div className="flex items-start justify-between gap-4 border-b border-[#E6E9EF] pb-5">
            <NexoraLogo />
            <div className="text-left text-xs text-[#6B7280] space-y-1">
              <div className="font-bold text-[#0F1F38]">مرجع العقد: NX-{shareholder.id.slice(-6).toUpperCase()}</div>
              <div>الإصدار: {shareholder.kyc.contractVersion}</div>
              <div>تاريخ التوقيع: {formatDateAr(shareholder.kyc.contractSignedAt)}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-[#F7F8FA] border border-[#E6E9EF] text-xs">
            <div>
              <span className="text-[#6B7280]">الاسم الكامل: </span>
              <span className="font-bold">{shareholder.fullName}</span>
            </div>
            <div>
              <span className="text-[#6B7280]">البريد الإلكتروني: </span>
              <span className="font-semibold" dir="ltr">{shareholder.email}</span>
            </div>
            <div>
              <span className="text-[#6B7280]">المدينة: </span>
              <span className="font-semibold">{shareholder.kyc.city || '—'}</span>
            </div>
            <div>
              <span className="text-[#6B7280]">العمل الحالي: </span>
              <span className="font-semibold">{shareholder.kyc.occupation || '—'}</span>
            </div>
          </div>

          <div className="whitespace-pre-line text-sm leading-8 text-[#1F2937]">{contractText}</div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#E6E9EF]">
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#6B7280]">الطرف الأول — شركة نيكسورا للاستثمارات</div>
              <div className="h-20 rounded-xl bg-[#F7F8FA] border border-dashed border-[#D4D9E2] flex items-center justify-center gap-2 text-[#0F8A65] text-xs font-bold">
                <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
                اعتماد إلكتروني موثّق — نيكسورا
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#6B7280]">الطرف الثاني — توقيع المساهم</div>
              <div className="h-20 rounded-xl bg-[#F7F8FA] border border-dashed border-[#D4D9E2] flex items-center justify-center px-4 overflow-hidden">
                {shareholder.kyc.contractSigned ? (
                  shareholder.kyc.signatureMethod === 'draw' && shareholder.kyc.signatureData ? (
                    <img
                      src={shareholder.kyc.signatureData}
                      alt="توقيع المساهم"
                      className="max-h-16 object-contain"
                    />
                  ) : (
                    <span className="signature-script text-xl text-[#0F1F38]">
                      {shareholder.kyc.signatureData || shareholder.fullName}
                    </span>
                  )
                ) : (
                  <span className="text-xs text-[#9CA3AF]">لم يُوقَّع بعد</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ModalOrSheet>
  );
};
