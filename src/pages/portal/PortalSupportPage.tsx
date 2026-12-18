import React, { useState } from 'react';
import { Headphones, MessageCircle, Plus, Send } from 'lucide-react';
import { toast } from 'sonner';
import { useNexora } from '../../context/NexoraContext';
import { cn, formatDateTimeAr } from '../../utils/format';
import {
  Badge,
  Button,
  EmptyState,
  FieldLabel,
  inputClass,
  ModalOrSheet,
  textareaClass,
} from '../../components/ui/Primitives';

export const PortalSupportPage: React.FC = () => {
  const { db, currentShareholder, createTicket, replyToTicket } = useNexora();
  const [newOpen, setNewOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('استفسارات المساهمات');
  const [body, setBody] = useState('');
  const [replyText, setReplyText] = useState('');

  if (!currentShareholder) return null;

  const myTickets = db.tickets.filter((t) => t.shareholderId === currentShareholder.id);
  const selected = myTickets.find((t) => t.id === selectedId) ?? myTickets[0] ?? null;

  const statusMeta = (status: string) => {
    if (status === 'open') return { label: 'مفتوحة', tone: 'info' as const };
    if (status === 'in_progress') return { label: 'قيد المعالجة', tone: 'warning' as const };
    return { label: 'مغلقة', tone: 'neutral' as const };
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createTicket(subject, category, body);
    if (!res.ok) {
      toast.error(res.message);
      return;
    }
    setSubject('');
    setBody('');
    setNewOpen(false);
  };

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const res = replyToTicket(selected.id, replyText, false);
    if (!res.ok) toast.error(res.message);
    else setReplyText('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F1F38]">الدعم الفني وعلاقات المساهمين</h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            افتح تذكرة دعم لمتابعة طلبك أو تواصل مباشرة عبر واتساب وتيليجرام.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={db.settings.landing.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[#0F8A65] text-white text-xs font-semibold hover:bg-[#0C7455]"
          >
            <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
            واتساب
          </a>
          <a
            href={db.settings.landing.telegramUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[#EEF2F7] text-[#0F1F38] text-xs font-semibold hover:bg-[#E2E8F0]"
          >
            <Send className="w-4 h-4" strokeWidth={1.75} />
            تيليجرام
          </a>
          <Button size="sm" icon={Plus} onClick={() => setNewOpen(true)}>
            تذكرة جديدة
          </Button>
        </div>
      </div>

      {myTickets.length === 0 ? (
        <EmptyState
          icon={Headphones}
          title="لا توجد تذاكر دعم حالياً"
          description="إذا كان لديك أي استفسار حول التوثيق أو المحفظة أو المساهمات، يمكنك فتح تذكرة الآن."
          action={<Button icon={Plus} onClick={() => setNewOpen(true)}>فتح تذكرة دعم</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 space-y-2.5">
            {myTickets.map((t) => {
              const meta = statusMeta(t.status);
              const active = selected?.id === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedId(t.id)}
                  className={cn(
                    'w-full text-right p-4 rounded-2xl border transition-all space-y-2',
                    active ? 'bg-white border-[#0F1F38] shadow-sm' : 'bg-white border-[#E6E9EF] hover:border-[#CBD5E1]'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={meta.tone} className="text-[10px] py-0.5 px-2">{meta.label}</Badge>
                    <span className="text-[10px] text-[#6B7280]">{formatDateTimeAr(t.updatedAt)}</span>
                  </div>
                  <div className="text-sm font-bold text-[#0F1F38]">{t.subject}</div>
                  <div className="text-[11px] text-[#6B7280]">{t.category} • {t.replies.length} رسائل</div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 nx-card p-5 flex flex-col gap-4">
            {selected && (
              <>
                <div className="flex items-start justify-between gap-2 border-b border-[#E6E9EF] pb-3">
                  <div>
                    <h2 className="text-base font-bold text-[#0F1F38]">{selected.subject}</h2>
                    <p className="text-xs text-[#6B7280] mt-0.5">{selected.category}</p>
                  </div>
                  <Badge tone={statusMeta(selected.status).tone}>{statusMeta(selected.status).label}</Badge>
                </div>

                <div className="space-y-3 max-h-[380px] overflow-y-auto pl-1">
                  {selected.replies.map((rep) => (
                    <div
                      key={rep.id}
                      className={cn(
                        'p-3.5 rounded-2xl max-w-[88%] text-xs sm:text-sm leading-6 space-y-1',
                        rep.senderRole === 'shareholder'
                          ? 'bg-[#EEF2F7] text-[#0F1F38] mr-0 ml-auto'
                          : 'bg-[#0F1F38] text-white ml-0 mr-auto'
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

                {selected.status !== 'closed' && (
                  <form onSubmit={handleReply} className="pt-2 border-t border-[#E6E9EF] flex flex-col sm:flex-row gap-2">
                    <input
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="اكتب ردك هنا..."
                      className={`${inputClass} flex-1`}
                    />
                    <Button type="submit" icon={Send}>إرسال</Button>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      )}

      <ModalOrSheet open={newOpen} onClose={() => setNewOpen(false)} title="فتح تذكرة دعم جديدة">
        <form onSubmit={handleCreate} className="space-y-4">
          <FieldLabel label="موضوع التذكرة" required>
            <input
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="مثال: استفسار عن توثيق الهوية"
              className={inputClass}
            />
          </FieldLabel>
          <FieldLabel label="القسم">
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
              <option>استفسارات المساهمات</option>
              <option>التوثيق والحساب</option>
              <option>الإيداع والسحب</option>
              <option>استفسار عام</option>
            </select>
          </FieldLabel>
          <FieldLabel label="التفاصيل" required>
            <textarea
              rows={4}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="اشرح استفسارك بوضوح ليساعدك الفريق بأسرع وقت."
              className={textareaClass}
            />
          </FieldLabel>
          <Button type="submit" fullWidth size="lg">
            إرسال التذكرة
          </Button>
        </form>
      </ModalOrSheet>
    </div>
  );
};
