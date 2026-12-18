import React, { useState } from 'react';
import { Plus, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { useNexora } from '../../context/NexoraContext';
import type { AdminModuleKey, AdminPermissionAction, RoleDefinition, StaffMember } from '../../types/nexora';
import { uid } from '../../utils/format';
import {
  Badge,
  Button,
  FieldLabel,
  inputClass,
  ModalOrSheet,
  UnderlineTabs,
} from '../../components/ui/Primitives';

const MODULES: { key: AdminModuleKey; label: string }[] = [
  { key: 'overview', label: 'النظرة العامة' },
  { key: 'shareholders', label: 'المساهمون والتوثيق' },
  { key: 'treasury', label: 'الإيداعات والسحوبات' },
  { key: 'opportunities', label: 'الباقات والفرص' },
  { key: 'bookings', label: 'طلبات الحجز' },
  { key: 'profits', label: 'توزيع الأرباح' },
  { key: 'messages', label: 'الرسائل والتذاكر' },
  { key: 'team', label: 'الفريق والصلاحيات' },
  { key: 'settings', label: 'الإعدادات والتقارير' },
];

const ACTIONS: { key: AdminPermissionAction; label: string }[] = [
  { key: 'view', label: 'عرض' },
  { key: 'create', label: 'إضافة' },
  { key: 'edit', label: 'تعديل' },
  { key: 'approve_financial', label: 'اعتماد مالي' },
  { key: 'export', label: 'تصدير' },
  { key: 'delete', label: 'حذف' },
];

export const AdminTeamPage: React.FC = () => {
  const { db, saveRole, deleteRole, saveStaff, toggleStaffActive } = useNexora();
  const [tab, setTab] = useState<'roles' | 'staff'>('roles');
  const [selectedRoleId, setSelectedRoleId] = useState(db.roles[0]?.id ?? 'role_gm');

  const [newRoleOpen, setNewRoleOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');

  const [staffOpen, setStaffOpen] = useState(false);
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffTitle, setStaffTitle] = useState('');
  const [staffRoleId, setStaffRoleId] = useState(db.roles[1]?.id ?? db.roles[0]?.id ?? 'role_gm');

  const activeRole = db.roles.find((r) => r.id === selectedRoleId) ?? db.roles[0];

  const togglePermission = (moduleKey: AdminModuleKey, action: AdminPermissionAction) => {
    if (!activeRole) return;
    const current = activeRole.permissions[moduleKey] ?? [];
    const next = current.includes(action)
      ? current.filter((a) => a !== action)
      : [...current, action];
    saveRole({
      ...activeRole,
      permissions: { ...activeRole.permissions, [moduleKey]: next },
    });
  };

  const handleCreateRole = (e: React.FormEvent) => {
    e.preventDefault();
    const role: RoleDefinition = {
      id: uid('role'),
      name: newRoleName.trim(),
      description: newRoleDesc.trim(),
      permissions: { overview: ['view'] },
    };
    const res = saveRole(role);
    if (!res.ok) {
      toast.error(res.message);
      return;
    }
    setSelectedRoleId(role.id);
    setNewRoleName('');
    setNewRoleDesc('');
    setNewRoleOpen(false);
  };

  const handleCreateStaff = (e: React.FormEvent) => {
    e.preventDefault();
    const member: StaffMember = {
      id: uid('staff'),
      name: staffName.trim(),
      email: staffEmail.trim(),
      title: staffTitle.trim() || 'عضو فريق',
      roleId: staffRoleId,
      active: true,
      createdAt: new Date().toISOString(),
    };
    const res = saveStaff(member);
    if (!res.ok) {
      toast.error(res.message);
      return;
    }
    setStaffName('');
    setStaffEmail('');
    setStaffTitle('');
    setStaffOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F1F38]">الفريق والصلاحيات المرنة (RBAC)</h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            تحكم دقيق بمصفوفة الصلاحيات لكل دور ووحدة، وأضف موظفين جدد بكل مرونة.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" icon={Plus} onClick={() => setNewRoleOpen(true)}>
            دور جديد
          </Button>
          <Button size="sm" variant="primary" icon={UserPlus} onClick={() => setStaffOpen(true)}>
            إضافة موظف
          </Button>
        </div>
      </div>

      <UnderlineTabs
        layoutKey="admin-team-tabs"
        activeId={tab}
        onChange={(id) => setTab(id as 'roles' | 'staff')}
        items={[
          { id: 'roles', label: 'الأدوار ومصفوفة الصلاحيات', icon: ShieldCheck, count: db.roles.length },
          { id: 'staff', label: 'أعضاء الفريق', icon: UserPlus, count: db.staff.length },
        ]}
      />

      {tab === 'roles' && activeRole && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {db.roles.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedRoleId(r.id)}
                className={
                  r.id === activeRole.id
                    ? 'px-4 py-2 rounded-full bg-[#0F1F38] text-white text-xs font-bold whitespace-nowrap'
                    : 'px-4 py-2 rounded-full bg-white border border-[#E6E9EF] text-[#4B5563] text-xs font-semibold whitespace-nowrap hover:bg-[#F2F4F7]'
                }
              >
                {r.name}
              </button>
            ))}
          </div>

          <div className="nx-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#0F1F38]">{activeRole.name}</h2>
                <p className="text-xs text-[#6B7280]">{activeRole.description}</p>
              </div>
              {!activeRole.isSystem && (
                <Button size="sm" variant="danger" icon={Trash2} onClick={() => deleteRole(activeRole.id)}>
                  حذف الدور
                </Button>
              )}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#E6E9EF]">
              <table className="w-full text-right text-xs min-w-[660px]">
                <thead className="bg-[#F7F8FA] border-b border-[#E6E9EF] text-[#6B7280]">
                  <tr>
                    <th className="py-3 px-4 font-bold text-[#0F1F38]">الوحدة</th>
                    {ACTIONS.map((a) => (
                      <th key={a.key} className="py-3 px-3 text-center font-semibold">{a.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E9EF]">
                  {MODULES.map((mod) => (
                    <tr key={mod.key} className="hover:bg-[#F7F8FA]/60">
                      <td className="py-3 px-4 font-semibold text-[#111827]">{mod.label}</td>
                      {ACTIONS.map((act) => {
                        const checked = (activeRole.permissions[mod.key] ?? []).includes(act.key);
                        return (
                          <td key={act.key} className="py-3 px-3 text-center">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => togglePermission(mod.key, act.key)}
                              className="w-4 h-4 accent-[#0F8A65] cursor-pointer"
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'staff' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {db.staff.map((member) => {
            const roleName = db.roles.find((r) => r.id === member.roleId)?.name ?? 'دور';
            return (
              <div key={member.id} className="nx-card p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-[#0F1F38]">{member.name}</div>
                    <div className="text-xs text-[#6B7280]">{member.title}</div>
                  </div>
                  <Badge tone={member.active ? 'success' : 'neutral'}>
                    {member.active ? 'نشط' : 'موقوف'}
                  </Badge>
                </div>
                <div className="text-[11px] text-[#6B7280]" dir="ltr">{member.email}</div>
                <div className="flex items-center justify-between pt-2 border-t border-[#E6E9EF]">
                  <Badge tone="navy">{roleName}</Badge>
                  <button
                    type="button"
                    onClick={() => toggleStaffActive(member.id)}
                    className="text-xs font-semibold text-[#4B5563] hover:text-[#0F1F38]"
                  >
                    {member.active ? 'تعطيل' : 'تفعيل'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ModalOrSheet open={newRoleOpen} onClose={() => setNewRoleOpen(false)} title="إنشاء دور وظيفي جديد">
        <form onSubmit={handleCreateRole} className="space-y-4">
          <FieldLabel label="اسم الدور" required>
            <input required value={newRoleName} onChange={(e) => setNewRoleName(e.target.value)} className={inputClass} placeholder="مثال: مدقق عمليات" />
          </FieldLabel>
          <FieldLabel label="الوصف">
            <input value={newRoleDesc} onChange={(e) => setNewRoleDesc(e.target.value)} className={inputClass} placeholder="وصف مختصر لصلاحيات هذا الدور" />
          </FieldLabel>
          <Button type="submit" fullWidth size="lg" variant="accent">إنشاء الدور</Button>
        </form>
      </ModalOrSheet>

      <ModalOrSheet open={staffOpen} onClose={() => setStaffOpen(false)} title="إضافة موظف جديد">
        <form onSubmit={handleCreateStaff} className="space-y-4">
          <FieldLabel label="الاسم الكامل" required>
            <input required value={staffName} onChange={(e) => setStaffName(e.target.value)} className={inputClass} />
          </FieldLabel>
          <FieldLabel label="البريد الإلكتروني" required>
            <input required type="email" dir="ltr" value={staffEmail} onChange={(e) => setStaffEmail(e.target.value)} className={`${inputClass} text-left`} />
          </FieldLabel>
          <FieldLabel label="المسمى الوظيفي">
            <input value={staffTitle} onChange={(e) => setStaffTitle(e.target.value)} className={inputClass} />
          </FieldLabel>
          <FieldLabel label="الدور (RBAC)">
            <select value={staffRoleId} onChange={(e) => setStaffRoleId(e.target.value)} className={inputClass}>
              {db.roles.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </FieldLabel>
          <Button type="submit" fullWidth size="lg">حفظ الموظف</Button>
        </form>
      </ModalOrSheet>
    </div>
  );
};
