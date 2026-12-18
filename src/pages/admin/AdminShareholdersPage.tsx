import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  LayoutGrid,
  List,
  Search,
  UserCheck,
  UserX,
} from 'lucide-react';
import { toast } from 'sonner';
import { useNexora } from '../../context/NexoraContext';
import type { Shareholder } from '../../types/nexora';
import { cn, formatDateAr, formatUSDT } from '../../utils/format';
import {
  Badge,
  Button,
  FieldLabel,
  inputClass,
  ModalOrSheet,
  PillTabs,
  textareaClass,
} from '../../components/ui/Primitives';
import { ContractPreviewModal } from '../../components/ui/ContractPreviewModal';

export const AdminShareholdersPage: React.FC = () => {
  const { db, activateShareholder, suspendShareholder, hasPermission } = useNexora();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [suspendOpen, setSuspendOpen] = useState(false);
  const [suspendReason, setSuspendReason] = useState('');
  const [contractOpen, setContractOpen] = useState(false);

  const canEdit = hasPermission('shareholders', 'edit');

  const activeInvestorIds = useMemo(
    () => new Set(db.subscriptions.filter((s) => s.status === 'active').map((s) => s.shareholderId)),
    [db.subscriptions]
  );

  const filtered = useMemo(() => {
    return db.shareholders.filter((s) => {
      if (filter === 'active_investors' && !activeInvestorIds.has(s.id)) return false;
      if (filter === 'idle' && activeInvestorIds.has(s.id)) return false;
      if (filter === 'pending_review' && s.status !== 'pending_review') return false;
      if (filter === 'active' && s.status !== 'active') return false;
      if (filter === 'suspended' && s.status !== 'suspended') return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return s.fullName.toLowerCase().includes(q) || s.email.toLowerCase().includes(q) || (s.kyc.city ?? '').includes(q);
      }
      return true;
    });
  }, [db.shareholders, filter, search, activeInvestorIds]);

  const selected: Shareholder | null = db.shareholders.find((s) => s.id === selectedId) ?? null;

  const statusMeta = (status: Shareholder['status']) => {
    if (status === 'active') return { label: 'مفعّل', tone: 'success' as const, icon: CheckCircle2 };
    if (status === 'suspended') return { label: 'غير مفعّل', tone: 'danger' as const, icon: AlertTriangle };
    return { label: 'قيد المراجعة', tone: 'warning' as const, icon: Clock };
  };

  const handleSuspendConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const res = suspendShareholder(selected.id, suspendReason);
    if (!res.ok) {
      toast.error(res.message);
      return;
    }
    setSuspendReason('');
    setSuspendOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F1F38]">إدارة المساهمين والتوثيق (KYC)</h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            فرز سريع للنشطين والخاملين، معاينة الهوية والعقد الموقّع، والتفعيل أو سحب التفعيل مع السبب.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-[#E6E9EF] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={cn(
              'p-2 rounded-lg transition-colors',
              viewMode === 'grid' ? 'bg-[#0F1F38] text-white' : 'text-[#6B7280] hover:bg-[#F2F4F7]'
            )}
            aria-label="عرض بطاقات"
          >
            <LayoutGrid className="w-4 h-4" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={cn(
              'p-2 rounded-lg transition-colors',
              viewMode === 'table' ? 'bg-[#0F1F38] text-white' : 'text-[#6B7280] hover:bg-[#F2F4F7]'
            )}
            aria-label="عرض جدول"
          >
            <List className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {/* البحث والفلاتر */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#9CA3AF] absolute right-3.5 top-3.5" strokeWidth={1.75} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث بالاسم أو البريد أو المدينة..."
            className={`${inputClass} bg-white pr-10 rounded-full`}
          />
        </div>
        <PillTabs
          layoutKey="admin-sh-filters"
          activeId={filter}
          onChange={setFilter}
          items={[
            { id: 'all', label: 'الكل', count: db.shareholders.length },
            { id: 'active_investors', label: 'النشطون', count: activeInvestorIds.size },
            { id: 'idle', label: 'الخاملون', count: db.shareholders.length - activeInvestorIds.size },
            { id: 'pending_review', label: 'قيد المراجعة' },
            { id: 'active', label: 'مفعّل' },
            { id: 'suspended', label: 'غير مفعّل' },
          ]}
        />
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((sh) => {
            const meta = statusMeta(sh.status);
            const isInvestor = activeInvestorIds.has(sh.id);
            return (
              <div key={sh.id} className="nx-card p-5 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#0F1F38] truncate">{sh.fullName}</div>
                    <div className="text-[11px] text-[#6B7280] truncate mt-0.5" dir="ltr">{sh.email}</div>
                  </div>
                  <Badge tone={meta.tone} icon={meta.icon} className="text-[10px] py-0.5 px-2">
                    {meta.label}
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-[#F7F8FA] border border-[#E6E9EF] text-center">
                  <div>
                    <div className="text-[10px] text-[#6B7280]">إيداعات</div>
                    <div className="text-xs font-bold text-[#0F1F38] tabular-nums mt-0.5">
                      {formatUSDT(sh.wallet.depositBalance, false)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#6B7280]">أرباح</div>
                    <div className="text-xs font-bold text-[#0F8A65] tabular-nums mt-0.5">
                      {formatUSDT(sh.wallet.profitBalance, false)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#6B7280]">معلّق</div>
                    <div className="text-xs font-bold text-[#92400E] tabular-nums mt-0.5">
                      {formatUSDT(sh.wallet.pendingBalance, false)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px] text-[#6B7280]">
                  <span>{sh.kyc.city || 'مدينة غير محددة'} • {isInvestor ? 'مشترك نشط' : 'خامل'}</span>
                  <Button size="sm" variant="secondary" icon={Eye} onClick={() => setSelectedId(sh.id)}>
                    عرض الملف
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="nx-card overflow-x-auto">
          <table className="w-full text-right text-xs min-w-[700px]">
            <thead className="bg-[#F7F8FA] border-b border-[#E6E9EF] text-[#6B7280]">
              <tr>
                <th className="py-3 px-4 font-semibold">المساهم</th>
                <th className="py-3 px-4 font-semibold">الحالة</th>
                <th className="py-3 px-4 font-semibold">النشاط</th>
                <th className="py-3 px-4 font-semibold">الإيداعات</th>
                <th className="py-3 px-4 font-semibold">الأرباح</th>
                <th className="py-3 px-4 font-semibold">المعلّق</th>
                <th className="py-3 px-4 font-semibold">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E9EF]">
              {filtered.map((sh) => {
                const meta = statusMeta(sh.status);
                return (
                  <tr key={sh.id} className="hover:bg-[#F7F8FA]/70">
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#0F1F38]">{sh.fullName}</div>
                      <div className="text-[11px] text-[#6B7280]" dir="ltr">{sh.email}</div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge tone={meta.tone} icon={meta.icon} className="text-[10px] py-0.5 px-2">{meta.label}</Badge>
                    </td>
                    <td className="py-3 px-4">{activeInvestorIds.has(sh.id) ? 'نشط' : 'خامل'}</td>
                    <td className="py-3 px-4 tabular-nums font-semibold">{formatUSDT(sh.wallet.depositBalance)}</td>
                    <td className="py-3 px-4 tabular-nums font-semibold text-[#0F8A65]">{formatUSDT(sh.wallet.profitBalance)}</td>
                    <td className="py-3 px-4 tabular-nums font-semibold text-[#92400E]">{formatUSDT(sh.wallet.pendingBalance)}</td>
                    <td className="py-3 px-4">
                      <Button size="sm" variant="secondary" onClick={() => setSelectedId(sh.id)}>
                        الملف
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* نافذة ملف المساهم الكامل */}
      <ModalOrSheet
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected?.fullName ?? ''}
        subtitle={selected ? `انضم في ${formatDateAr(selected.joinedAt)} • ${selected.email}` : ''}
        maxWidth="2xl"
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Badge tone={statusMeta(selected.status).tone} icon={statusMeta(selected.status).icon}>
                {statusMeta(selected.status).label}
              </Badge>
              <div className="flex flex-wrap items-center gap-2">
                {selected.kyc.contractSigned && (
                  <Button size="sm" variant="secondary" icon={FileText} onClick={() => setContractOpen(true)}>
                    العقد الموقّع PDF
                  </Button>
                )}
                {canEdit && selected.status !== 'active' && (
                  <Button size="sm" variant="accent" icon={UserCheck} onClick={() => activateShareholder(selected.id)}>
                    تفعيل الحساب
                  </Button>
                )}
                {canEdit && selected.status !== 'suspended' && (
                  <Button
                    size="sm"
                    variant="danger"
                    icon={UserX}
                    onClick={() => {
                      setSuspendReason('');
                      setSuspendOpen(true);
                    }}
                  >
                    سحب التفعيل
                  </Button>
                )}
              </div>
            </div>

            {selected.status === 'suspended' && selected.suspensionReason && (
              <div className="p-3.5 rounded-xl bg-[#FEF3F2] border border-[#FECACA] text-xs text-[#B42318]">
                <strong>سبب سحب التفعيل المسجل: </strong>
                {selected.suspensionReason}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-[#F7F8FA] border border-[#E6E9EF] text-xs">
              <div><span className="text-[#6B7280]">المدينة: </span><span className="font-bold">{selected.kyc.city || '—'}</span></div>
              <div><span className="text-[#6B7280]">العنوان: </span><span className="font-bold">{selected.kyc.address || '—'}</span></div>
              <div><span className="text-[#6B7280]">المؤهل العلمي: </span><span className="font-bold">{selected.kyc.education || '—'}</span></div>
              <div><span className="text-[#6B7280]">العمل الحالي: </span><span className="font-bold">{selected.kyc.occupation || '—'}</span></div>
              <div><span className="text-[#6B7280]">نوع الهوية: </span><span className="font-bold">{selected.kyc.idType === 'passport' ? 'جواز سفر' : 'بطاقة شخصية'}</span></div>
              <div><span className="text-[#6B7280]">حالة العقد: </span><span className="font-bold">{selected.kyc.contractSigned ? `موقّع (${selected.kyc.contractVersion})` : 'غير موقّع'}</span></div>
            </div>

            {/* معاينة صور الهوية */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#0F1F38]">مستندات إثبات الهوية</div>
              {selected.kyc.idType === 'passport' ? (
                selected.kyc.passportImage ? (
                  <img
                    src={selected.kyc.passportImage}
                    alt="جواز السفر"
                    className="w-full max-w-md rounded-2xl border border-[#E6E9EF] bg-[#F7F8FA]"
                  />
                ) : (
                  <div className="text-xs text-[#6B7280]">لم تُرفع صورة الجواز بعد.</div>
                )
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <div className="text-[11px] text-[#6B7280]">الوجه الأمامي</div>
                    {selected.kyc.idFrontImage ? (
                      <img src={selected.kyc.idFrontImage} alt="الوجه الأمامي" className="w-full rounded-xl border border-[#E6E9EF]" />
                    ) : (
                      <div className="p-4 rounded-xl bg-[#F7F8FA] text-xs text-[#9CA3AF]">غير مرفوع</div>
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="text-[11px] text-[#6B7280]">الوجه الخلفي</div>
                    {selected.kyc.idBackImage ? (
                      <img src={selected.kyc.idBackImage} alt="الوجه الخلفي" className="w-full rounded-xl border border-[#E6E9EF]" />
                    ) : (
                      <div className="p-4 rounded-xl bg-[#F7F8FA] text-xs text-[#9CA3AF]">غير مرفوع</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </ModalOrSheet>

      <ModalOrSheet
        open={suspendOpen}
        onClose={() => setSuspendOpen(false)}
        title="سحب تفعيل حساب المساهم"
        subtitle="سيظهر هذا السبب مباشرة للمساهم داخل بوابته مع خيار إعادة رفع المستندات."
        maxWidth="md"
      >
        <form onSubmit={handleSuspendConfirm} className="space-y-4">
          <FieldLabel label="سبب سحب التفعيل / الإيقاف" required>
            <textarea
              rows={4}
              required
              value={suspendReason}
              onChange={(e) => setSuspendReason(e.target.value)}
              placeholder="مثال: صورة الوجه الخلفي للبطاقة غير واضحة، يرجى إعادة الرفع."
              className={textareaClass}
            />
          </FieldLabel>
          <Button type="submit" variant="danger" fullWidth size="lg">
            تأكيد سحب التفعيل
          </Button>
        </form>
      </ModalOrSheet>

      {selected && (
        <ContractPreviewModal
          open={contractOpen}
          onClose={() => setContractOpen(false)}
          shareholder={selected}
          contractText={db.settings.contractText}
        />
      )}
    </div>
  );
};
