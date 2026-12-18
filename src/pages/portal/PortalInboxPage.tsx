import React, { useMemo, useState } from 'react';
import { CheckCheck, CheckCircle2, Image as ImageIcon, Mail, Megaphone } from 'lucide-react';
import { useNexora } from '../../context/NexoraContext';
import type { InboxMessage } from '../../types/nexora';
import { cn, formatDateTimeAr, formatUSDT } from '../../utils/format';
import { Badge, Button, EmptyState, ModalOrSheet } from '../../components/ui/Primitives';

export const PortalInboxPage: React.FC = () => {
  const { db, currentShareholder, markMessageRead, markAllMessagesRead } = useNexora();
  const [selected, setSelected] = useState<InboxMessage | null>(null);
  const [zoomImage, setZoomImage] = useState<string | null>(null);

  const messages = useMemo(() => {
    if (!currentShareholder) return [];
    return db.messages.filter(
      (m) => m.shareholderId === currentShareholder.id || m.shareholderId === 'all'
    );
  }, [db.messages, currentShareholder]);

  if (!currentShareholder) return null;

  const openMessage = (msg: InboxMessage) => {
    setSelected(msg);
    if (!msg.read) markMessageRead(msg.id);
  };

  const typeBadge = (type: InboxMessage['type']) => {
    if (type === 'broadcast') return { label: 'رسالة جماعية', tone: 'navy' as const };
    if (type === 'withdrawal_approved') return { label: 'إثبات سحب', tone: 'success' as const };
    if (type === 'deposit_approved' || type === 'profit_distributed' || type === 'booking_approved' || type === 'account_activated') {
      return { label: 'تأكيد واعتماد', tone: 'success' as const };
    }
    if (type.endsWith('_rejected') || type === 'account_suspended') {
      return { label: 'تنبيه ورفض', tone: 'danger' as const };
    }
    return { label: 'رسالة مباشرة', tone: 'info' as const };
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F1F38]">البريد الوارد والإشعارات</h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            تصل هنا الرسائل الجماعية والفردية وإثباتات تحويل السحوبات وتأكيدات الأرباح.
          </p>
        </div>
        {messages.some((m) => !m.read) && (
          <Button size="sm" variant="secondary" icon={CheckCheck} onClick={markAllMessagesRead}>
            تعليم الكل كمقروء
          </Button>
        )}
      </div>

      {messages.length === 0 ? (
        <EmptyState
          icon={Mail}
          title="البريد الوارد فارغ"
          description="ستظهر هنا جميع الإشعارات المالية والرسائل الصادرة من إدارة نيكسورا."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 space-y-2.5">
            {messages.map((msg) => {
              const badge = typeBadge(msg.type);
              const active = selected?.id === msg.id;
              return (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => openMessage(msg)}
                  className={cn(
                    'w-full text-right p-4 rounded-2xl border transition-all space-y-2',
                    active
                      ? 'bg-white border-[#0F1F38] shadow-sm'
                      : msg.read
                      ? 'bg-white border-[#E6E9EF] hover:border-[#CBD5E1]'
                      : 'bg-[#F0F9F5] border-[#BFE7D8]'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={badge.tone} className="text-[10px] py-0.5 px-2">
                      {badge.label}
                    </Badge>
                    <span className="text-[10px] text-[#6B7280]">{formatDateTimeAr(msg.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm font-bold text-[#0F1F38]">
                    {!msg.read && <span className="w-2 h-2 rounded-full bg-[#0F8A65] shrink-0" />}
                    <span className="truncate">{msg.title}</span>
                  </div>
                  <p className="text-xs text-[#6B7280] line-clamp-2 leading-5">{msg.body}</p>
                  {msg.receiptImage && (
                    <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F8A65]">
                      <ImageIcon className="w-3.5 h-3.5" strokeWidth={1.75} />
                      يتضمن صورة إيصال تحويل
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            {selected ? (
              <div className="nx-card p-6 space-y-5 sticky top-20">
                <div className="space-y-2 border-b border-[#E6E9EF] pb-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge tone={typeBadge(selected.type).tone} icon={selected.type === 'broadcast' ? Megaphone : CheckCircle2}>
                      {typeBadge(selected.type).label}
                    </Badge>
                    <span className="text-xs text-[#6B7280]">{formatDateTimeAr(selected.createdAt)}</span>
                  </div>
                  <h2 className="text-lg font-bold text-[#0F1F38]">{selected.title}</h2>
                  <p className="text-xs text-[#6B7280]">من: {selected.senderName}</p>
                </div>

                <p className="text-sm leading-8 text-[#374151] whitespace-pre-line">{selected.body}</p>

                {(selected.txId || selected.amount !== undefined) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-[#F7F8FA] border border-[#E6E9EF] text-xs">
                    {selected.amount !== undefined && (
                      <div>
                        <div className="text-[#6B7280]">المبلغ</div>
                        <div className="font-bold text-[#0F8A65] text-sm mt-0.5 tabular-nums">
                          {formatUSDT(selected.amount)}
                        </div>
                      </div>
                    )}
                    {selected.txId && (
                      <div>
                        <div className="text-[#6B7280]">رقم العملية</div>
                        <div className="font-bold text-[#0F1F38] text-sm mt-0.5" dir="ltr">
                          {selected.txId}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {selected.receiptImage && (
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-[#0F1F38]">إثبات إيصال التحويل المرفق من الإدارة</div>
                    <button
                      type="button"
                      onClick={() => setZoomImage(selected.receiptImage ?? null)}
                      className="block w-full rounded-2xl border border-[#E6E9EF] bg-[#F7F8FA] p-2 hover:border-[#0F1F38] transition-colors"
                    >
                      <img
                        src={selected.receiptImage}
                        alt="إيصال التحويل"
                        className="w-full max-h-72 object-contain rounded-xl"
                      />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden lg:block">
                <EmptyState
                  icon={Mail}
                  title="اختر رسالة لعرض تفاصيلها"
                  description="ستظهر هنا تفاصيل الرسالة وإيصالات التحويل المرفقة إن وجدت."
                />
              </div>
            )}
          </div>
        </div>
      )}

      <ModalOrSheet
        open={Boolean(zoomImage)}
        onClose={() => setZoomImage(null)}
        title="معاينة إيصال التحويل"
        maxWidth="2xl"
      >
        {zoomImage && (
          <img src={zoomImage} alt="إيصال التحويل" className="w-full rounded-xl object-contain" />
        )}
      </ModalOrSheet>
    </div>
  );
};
