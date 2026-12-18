import React, { useState } from 'react';
import { Headphones, Mail, Send } from 'lucide-react';
import { toast } from 'sonner';
import { useNexora } from '../../context/NexoraContext';
import type { TicketStatus } from '../../types/nexora';
import { cn, formatDateTimeAr } from '../../utils/format';
import {
  Badge,
  Button,
  EmptyState,
  FieldLabel,
  inputClass,
  textareaClass,
  UnderlineTabs,
} from '../../components/ui/Primitives';

export const AdminMessagesPage: React.FC = () => {
  const { db, sendAdminMessage, replyToTicket, updateTicketStatus, hasPermission } = useNexora();
  const [tab, setTab] = useState<'compose' | 'tickets'>('compose');

  // رسالة جديدة
  const [target, setTarget] = useState<'all' | 'active_investors' | 'idle' | 'opportunity' | 'single'>('all');
  const [oppId, setOppId] = useState(db.opportunities[0]?.id ?? '');
  const [shId, setShId] = useState(db.shareholders[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  // تذاكر الدعم
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(db.tickets[0]?.id ?? null);
  const [replyText, setReplyText] = useState('');

  const canSend = hasPermission('messages', 'create');
  const openTicketsCount = db.tickets.filter((t) => t.status !== 'closed').length;
  const selectedTicket = db.tickets.find((t) => t.id === selectedTicketId) ?? db.tickets[0] ?? null;

  const getShName = (id: string) =>
    db.shareholders.find((s) => s.id === id)?.fullName ?? 'مساهم';

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const res = sendAdminMessage({
      target,
      opportunityId: target === 'opportunity' ? oppId : undefined,
      shareholderId: target === 'single' ? shId : undefined,
      title,
      body,
    });
    if (!res.ok) toast.error(res.message);
    else {
      setTitle('');
      setBody('');
    }
  };

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;
    const res = replyToTicket(selectedTicket.id, replyText, true);
    if (!res.ok) toast.error(res.message);
    else setReplyText('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#0F1F38]">مركز الرسائل وتذاكر الدعم</h1>
        <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
          أرسل رسائل جماعية أو فردية تصل فوراً إلى البريد الوارد للمساهمين، وتابع تذاكر الدعم.
        </p>
      </div>

      <UnderlineTabs
        layoutKey="admin-messages-tabs"
        activeId={tab}
        onChange={(id) => setTab(id as 'compose' | 'tickets')}
        items={[
          { id: 'compose', label: 'إرسال رسالة للمساهمين', icon: Mail },
          { id: 'tickets', label: 'تذاكر الدعم الفني', icon: Headphones, count: openTicketsCount },
        ]}
      />

      {tab === 'compose' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onSubmit={handleSend} className="lg:col-span-7 nx-card p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0F1F38]">إنشاء رسالة جديدة</h2>
            <FieldLabel label="الفئة المستهدفة">
              <select
                value={target}
                onChange={(e) => setTarget(e.target.value as typeof target)}
                className={inputClass}
              >
                <option value="all">جميع المساهمين ({db.shareholders.length})</option>
                <option value="active_investors">المساهمون النشطون فقط</option>
                <option value="idle">المساهمون الخاملون فقط</option>
                <option value="opportunity">مشتركو باقة / فرصة محددة</option>
                <option value="single">مساهم محدد (رسالة فردية)</option>
              </select>
            </FieldLabel>

            {target === 'opportunity' && (
              <FieldLabel label="اختر الباقة / الفرصة">
                <select value={oppId} onChange={(e) => setOppId(e.target.value)} className={inputClass}>
                  {db.opportunities.map((o) => (
                    <option key={o.id} value={o.id}>{o.title}</option>
                  ))}
                </select>
              </FieldLabel>
            )}

            {target === 'single' && (
              <FieldLabel label="اختر المساهم">
                <select value={shId} onChange={(e) => setShId(e.target.value)} className={inputClass}>
                  {db.shareholders.map((s) => (
                    <option key={s.id} value={s.id}>{s.fullName}</option>
                  ))}
                </select>
              </FieldLabel>
            )}

            <FieldLabel label="عنوان الرسالة" required>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثال: تحديث مهم حول دورة توزيع الأرباح"
                className={inputClass}
              />
            </FieldLabel>

            <FieldLabel label="نص الرسالة" required>
              <textarea
                rows={5}
                required
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="اكتب محتوى الرسالة بوضوح..."
                className={textareaClass}
              />
            </FieldLabel>

            <Button type="submit" variant="primary" fullWidth size="lg" icon={Send} disabled={!canSend}>
              إرسال إلى البريد الوارد
            </Button>
          </form>

          <div className="lg:col-span-5 nx-card p-5 space-y-3 h-fit">
            <h3 className="text-sm font-bold text-[#0F1F38]">آخر الرسائل المرسلة</h3>
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto">
              {db.messages.slice(0, 6).map((msg) => (
                <div key={msg.id} className="p-3 rounded-xl bg-[#F7F8FA] border border-[#E6E9EF] space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0F1F38] truncate">{msg.title}</span>
                    <span className="text-[10px] text-[#6B7280] shrink-0">{formatDateTimeAr(msg.createdAt)}</span>
                  </div>
                  <div className="text-[11px] text-[#6B7280]">إلى: {getShName(msg.shareholderId)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'tickets' && (
        db.tickets.length === 0 ? (
          <EmptyState icon={Headphones} title="لا توجد تذاكر دعم" description="ستظهر هنا جميع تذاكر الدعم المفتوحة من المساهمين." />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 space-y-2.5">
              {db.tickets.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTicketId(t.id)}
                  className={cn(
                    'w-full text-right p-4 rounded-2xl border transition-all space-y-1.5',
                    selectedTicket?.id === t.id ? 'bg-white border-[#0F1F38] shadow-sm' : 'bg-white border-[#E6E9EF]'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={t.status === 'open' ? 'info' : t.status === 'in_progress' ? 'warning' : 'neutral'}>
                      {t.status === 'open' ? 'مفتوحة' : t.status === 'in_progress' ? 'قيد المعالجة' : 'مغلقة'}
                    </Badge>
                    <span className="text-[10px] text-[#6B7280]">{formatDateTimeAr(t.updatedAt)}</span>
                  </div>
                  <div className="text-sm font-bold text-[#0F1F38]">{t.subject}</div>
                  <div className="text-[11px] text-[#6B7280]">{getShName(t.shareholderId)} • {t.category}</div>
                </button>
              ))}
            </div>

            <div className="lg:col-span-7 nx-card p-5 space-y-4">
              {selectedTicket && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E9EF] pb-3">
                    <div>
                      <h2 className="text-base font-bold text-[#0F1F38]">{selectedTicket.subject}</h2>
                      <p className="text-xs text-[#6B7280]">{getShName(selectedTicket.shareholderId)}</p>
                    </div>
                    <select
                      value={selectedTicket.status}
                      onChange={(e) => updateTicketStatus(selectedTicket.id, e.target.value as TicketStatus)}
                      className={`${inputClass} w-36 h-9 text-xs`}
                    >
                      <option value="open">مفتوحة</option>
                      <option value="in_progress">قيد المعالجة</option>
                      <option value="closed">مغلقة</option>
                    </select>
                  </div>

                  <div className="space-y-3 max-h-[340px] overflow-y-auto">
                    {selectedTicket.replies.map((rep) => (
                      <div
                        key={rep.id}
                        className={cn(
                          'p-3.5 rounded-2xl max-w-[88%] text-xs sm:text-sm space-y-1',
                          rep.senderRole === 'admin'
                            ? 'bg-[#0F1F38] text-white mr-0 ml-auto'
                            : 'bg-[#EEF2F7] text-[#0F1F38] ml-0 mr-auto'
                        )}
                      >
                        <div className="flex items-center justify-between gap-3 text-[10px] opacity-75">
                          <span className="font-bold">{rep.senderName}</span>
                          <span>{formatDateTimeAr(rep.createdAt)}</span>
                        </div>
                        <p>{rep.body}</p>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleReply} className="pt-2 border-t border-[#E6E9EF] flex flex-col sm:flex-row gap-2">
                    <input
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="اكتب رد الإدارة هنا..."
                      className={`${inputClass} flex-1`}
                    />
                    <Button type="submit" variant="accent" icon={Send}>إرسال الرد</Button>
                  </form>
                </>
              )}
            </div>
          </div>
        )
      )}
    </div>
  );
};
