import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import type {
  ActiveSession,
  AdminModuleKey,
  AdminPermissionAction,
  AuditLogEntry,
  DemoPersonaId,
  InboxMessageType,
  KycData,
  LandingContentConfig,
  MessageTemplate,
  NexoraDatabase,
  Opportunity,
  PaymentMethodConfig,
  PaymentSource,
  RoleDefinition,
  Shareholder,
  StaffMember,
  TicketStatus,
} from '../types/nexora';
import { loadDatabase, resetDatabase, saveDatabase } from '../services/storageService';
import { formatUSDT, interpolateTemplate, uid } from '../utils/format';

export type AppRoute =
  | 'landing'
  | 'public_opportunities'
  | 'auth'
  | 'portal_overview'
  | 'portal_kyc'
  | 'portal_wallet'
  | 'portal_opportunities'
  | 'portal_subscriptions'
  | 'portal_inbox'
  | 'portal_support'
  | 'admin_overview'
  | 'admin_shareholders'
  | 'admin_treasury'
  | 'admin_opportunities'
  | 'admin_opportunity_subscribers'
  | 'admin_bookings'
  | 'admin_messages'
  | 'admin_team'
  | 'admin_settings';

interface ActionResult {
  ok: boolean;
  message: string;
}

interface BookingPayload {
  opportunityId: string;
  amount: number;
  source: PaymentSource;
  fromDeposit: number;
  fromProfit: number;
}

interface DepositPayload {
  amount: number;
  network: string;
  txId?: string;
  proofImage: string;
  note?: string;
}

interface WithdrawalPayload {
  binanceId: string;
  binanceName: string;
  amount: number;
}

interface BulkProfitEntry {
  subscriptionId: string;
  shareholderId: string;
  amount: number;
  included: boolean;
}

interface NexoraContextValue {
  db: NexoraDatabase;
  session: ActiveSession;
  route: AppRoute;
  selectedOpportunityId: string | null;
  setRoute: (route: AppRoute, opportunityId?: string) => void;
  switchPersona: (persona: DemoPersonaId) => void;
  currentShareholder: Shareholder | null;
  currentStaff: StaffMember | null;
  currentRole: RoleDefinition | null;
  unreadInboxCount: number;
  hasPermission: (moduleKey: AdminModuleKey, action?: AdminPermissionAction) => boolean;
  resetDemoData: () => void;

  // المصادقة
  loginShareholder: (email: string) => ActionResult;
  registerShareholder: (fullName: string, email: string, password: string) => ActionResult;
  logoutToGuest: () => void;

  // عمليات المساهم
  submitKycAndContract: (payload: Partial<KycData>) => ActionResult;
  submitDepositRequest: (payload: DepositPayload) => ActionResult;
  submitWithdrawalRequest: (payload: WithdrawalPayload) => ActionResult;
  submitBookingRequest: (payload: BookingPayload) => ActionResult;
  markMessageRead: (messageId: string) => void;
  markAllMessagesRead: () => void;
  createTicket: (subject: string, category: string, body: string) => ActionResult;
  replyToTicket: (ticketId: string, body: string, asAdmin?: boolean) => ActionResult;
  updateTicketStatus: (ticketId: string, status: TicketStatus) => void;

  // عمليات الإدارة
  activateShareholder: (shareholderId: string) => ActionResult;
  suspendShareholder: (shareholderId: string, reason: string) => ActionResult;
  approveDeposit: (depositId: string) => ActionResult;
  rejectDeposit: (depositId: string, reason: string) => ActionResult;
  approveWithdrawal: (
    withdrawalId: string,
    opts?: { receiptImage?: string; transferTxId?: string }
  ) => ActionResult;
  rejectWithdrawal: (withdrawalId: string, reason: string) => ActionResult;
  approveBooking: (subscriptionId: string) => ActionResult;
  rejectBooking: (subscriptionId: string, reason: string) => ActionResult;
  saveOpportunity: (opp: Partial<Opportunity> & { title: string }) => ActionResult;
  deleteOpportunity: (opportunityId: string) => ActionResult;
  distributeBulkProfits: (opportunityId: string, entries: BulkProfitEntry[], note?: string) => ActionResult;
  distributeSingleProfit: (subscriptionId: string, amount: number, note?: string) => ActionResult;
  sendAdminMessage: (payload: {
    target: 'all' | 'active_investors' | 'idle' | 'opportunity' | 'single';
    opportunityId?: string;
    shareholderId?: string;
    title: string;
    body: string;
  }) => ActionResult;

  // RBAC والإعدادات
  saveRole: (role: RoleDefinition) => ActionResult;
  deleteRole: (roleId: string) => ActionResult;
  saveStaff: (staff: StaffMember) => ActionResult;
  toggleStaffActive: (staffId: string) => void;
  updatePaymentMethods: (methods: PaymentMethodConfig[]) => void;
  updateWithdrawalRules: (minWithdrawal: number, feePercent: number, processingLabel: string) => void;
  updateLandingConfig: (landing: LandingContentConfig) => void;
  updateTemplate: (template: MessageTemplate) => void;
  updateContractText: (text: string, version: string) => void;
}

const NexoraContext = createContext<NexoraContextValue | null>(null);

export const DEMO_PERSONAS: {
  id: DemoPersonaId;
  label: string;
  subtitle: string;
  badge: string;
  group: 'public' | 'shareholder' | 'admin';
}[] = [
  { id: 'guest', label: 'زائر غير مسجل', subtitle: 'عرض تشويقي بدون أرقام دقيقة', badge: 'عام', group: 'public' },
  { id: 'pending_shareholder', label: 'مساهم قيد المراجعة', subtitle: 'سارة الزهراني — العمليات المالية مقفلة', badge: 'قيد المراجعة', group: 'shareholder' },
  { id: 'active_shareholder', label: 'مساهم مفعّل', subtitle: 'أحمد الشمري — محفظة كاملة ومساهمات', badge: 'مفعّل', group: 'shareholder' },
  { id: 'suspended_shareholder', label: 'مساهم غير مفعّل', subtitle: 'يوسف النعيمي — سحب تفعيل مع السبب', badge: 'موقوف', group: 'shareholder' },
  { id: 'admin_gm', label: 'مدير عام', subtitle: 'فيصل العتيبي — كامل الصلاحيات', badge: 'RBAC كامل', group: 'admin' },
  { id: 'admin_finance', label: 'مدير مالي', subtitle: 'ريم المنصور — مالية وأرباح وحجوزات', badge: 'صلاحيات مالية', group: 'admin' },
  { id: 'admin_relations', label: 'علاقات المساهمين', subtitle: 'طارق الحربي — توثيق ورسائل وتذاكر', badge: 'علاقات', group: 'admin' },
];

export const NexoraProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<NexoraDatabase>(() => loadDatabase());
  const [session, setSession] = useState<ActiveSession>({
    persona: 'active_shareholder',
    userType: 'shareholder',
    shareholderId: 'sh_active_1',
  });
  const [route, setRouteState] = useState<AppRoute>('portal_overview');
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<string | null>(null);

  useEffect(() => {
    saveDatabase(db);
  }, [db]);

  const setRoute = (nextRoute: AppRoute, oppId?: string) => {
    setRouteState(nextRoute);
    if (oppId !== undefined) setSelectedOpportunityId(oppId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentShareholder = useMemo(() => {
    if (session.userType !== 'shareholder' || !session.shareholderId) return null;
    return db.shareholders.find((s) => s.id === session.shareholderId) ?? null;
  }, [db.shareholders, session]);

  const currentStaff = useMemo(() => {
    if (session.userType !== 'admin' || !session.staffId) return null;
    return db.staff.find((s) => s.id === session.staffId) ?? null;
  }, [db.staff, session]);

  const currentRole = useMemo(() => {
    if (!currentStaff) return null;
    return db.roles.find((r) => r.id === currentStaff.roleId) ?? null;
  }, [db.roles, currentStaff]);

  const unreadInboxCount = useMemo(() => {
    if (!currentShareholder) return 0;
    return db.messages.filter(
      (m) => (m.shareholderId === currentShareholder.id || m.shareholderId === 'all') && !m.read
    ).length;
  }, [db.messages, currentShareholder]);

  const hasPermission = (moduleKey: AdminModuleKey, action: AdminPermissionAction = 'view') => {
    if (!currentRole) return false;
    const allowed = currentRole.permissions[moduleKey] ?? [];
    return allowed.includes(action);
  };

  const getActorMeta = () => {
    if (currentStaff && currentRole) {
      return { name: currentStaff.name, role: currentRole.name };
    }
    if (currentShareholder) {
      return { name: currentShareholder.fullName, role: 'مساهم' };
    }
    return { name: 'النظام', role: 'تلقائي' };
  };

  const buildAudit = (
    actionType: string,
    targetType: string,
    targetLabel: string,
    beforeValue?: string,
    afterValue?: string
  ): AuditLogEntry => {
    const actor = getActorMeta();
    return {
      id: uid('aud'),
      actorName: actor.name,
      actorRole: actor.role,
      actionType,
      targetType,
      targetLabel,
      beforeValue,
      afterValue,
      createdAt: new Date().toISOString(),
    };
  };

  const buildTemplateMessage = (
    draft: NexoraDatabase,
    key: MessageTemplate['key'],
    shareholderId: string,
    vars: Record<string, string | number | undefined>,
    extra?: { receiptImage?: string; txId?: string; amount?: number }
  ) => {
    const tpl = draft.settings.templates.find((t) => t.key === key);
    const title = tpl ? interpolateTemplate(tpl.title, vars) : 'إشعار من نيكسورا';
    const body = tpl ? interpolateTemplate(tpl.body, vars) : '';
    const senderName = currentStaff ? `${currentStaff.name} — نيكسورا` : 'إدارة نيكسورا';
    return {
      id: uid('msg'),
      shareholderId,
      type: key as InboxMessageType,
      title,
      body,
      read: false,
      createdAt: new Date().toISOString(),
      senderName,
      receiptImage: extra?.receiptImage,
      txId: extra?.txId,
      amount: extra?.amount,
    };
  };

  const switchPersona = (persona: DemoPersonaId) => {
    if (persona === 'guest') {
      setSession({ persona, userType: 'guest' });
      setRoute('landing');
      toast.success('تم التبديل إلى عرض: زائر غير مسجل');
      return;
    }
    if (persona === 'pending_shareholder') {
      setSession({ persona, userType: 'shareholder', shareholderId: 'sh_pending_1' });
      setRoute('portal_overview');
      toast.success('تم التبديل إلى: سارة الزهراني (قيد المراجعة)');
      return;
    }
    if (persona === 'active_shareholder') {
      setSession({ persona, userType: 'shareholder', shareholderId: 'sh_active_1' });
      setRoute('portal_overview');
      toast.success('تم التبديل إلى: أحمد الشمري (مساهم مفعّل)');
      return;
    }
    if (persona === 'suspended_shareholder') {
      setSession({ persona, userType: 'shareholder', shareholderId: 'sh_suspended_1' });
      setRoute('portal_overview');
      toast.success('تم التبديل إلى: يوسف النعيمي (غير مفعّل)');
      return;
    }
    if (persona === 'admin_gm') {
      setSession({ persona, userType: 'admin', staffId: 'staff_gm' });
      setRoute('admin_overview');
      toast.success('تم التبديل إلى: المدير العام (كامل الصلاحيات)');
      return;
    }
    if (persona === 'admin_finance') {
      setSession({ persona, userType: 'admin', staffId: 'staff_finance' });
      setRoute('admin_treasury');
      toast.success('تم التبديل إلى: المدير المالي (صلاحيات مالية)');
      return;
    }
    if (persona === 'admin_relations') {
      setSession({ persona, userType: 'admin', staffId: 'staff_relations' });
      setRoute('admin_shareholders');
      toast.success('تم التبديل إلى: مسؤول علاقات المساهمين');
    }
  };

  const resetDemoData = () => {
    const fresh = resetDatabase();
    setDb(fresh);
    toast.success('تمت استعادة البيانات التجريبية الافتراضية');
  };

  // ==================== المصادقة ====================
  const loginShareholder = (email: string): ActionResult => {
    const clean = email.trim().toLowerCase();
    const staff = db.staff.find((s) => s.email.toLowerCase() === clean);
    if (staff) {
      const persona: DemoPersonaId =
        staff.roleId === 'role_gm'
          ? 'admin_gm'
          : staff.roleId === 'role_finance'
          ? 'admin_finance'
          : 'admin_relations';
      setSession({ persona, userType: 'admin', staffId: staff.id });
      setRoute('admin_overview');
      return { ok: true, message: `مرحباً ${staff.name}` };
    }
    const sh = db.shareholders.find((s) => s.email.toLowerCase() === clean);
    if (!sh) {
      return { ok: false, message: 'لم يُعثر على حساب بهذا البريد. يمكنك استخدام مبدّل الحسابات السريع أو إنشاء حساب جديد.' };
    }
    const persona: DemoPersonaId =
      sh.status === 'active'
        ? 'active_shareholder'
        : sh.status === 'suspended'
        ? 'suspended_shareholder'
        : 'pending_shareholder';
    setSession({ persona, userType: 'shareholder', shareholderId: sh.id });
    setRoute('portal_overview');
    return { ok: true, message: `مرحباً ${sh.fullName}` };
  };

  const registerShareholder = (fullName: string, email: string, password: string): ActionResult => {
    if (!fullName.trim() || !email.trim() || password.length < 6) {
      return { ok: false, message: 'يرجى إكمال جميع الحقول بكلمة مرور لا تقل عن 6 أحرف.' };
    }
    const exists = db.shareholders.some((s) => s.email.toLowerCase() === email.trim().toLowerCase());
    if (exists) {
      return { ok: false, message: 'هذا البريد الإلكتروني مسجل مسبقاً.' };
    }
    const newSh: Shareholder = {
      id: uid('sh'),
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      status: 'pending_review',
      joinedAt: new Date().toISOString(),
      lastActivityAt: new Date().toISOString(),
      wallet: { depositBalance: 0, profitBalance: 0, pendingBalance: 0 },
      kyc: {
        city: '',
        address: '',
        education: '',
        occupation: '',
        idType: 'national_id',
        contractSigned: false,
        contractVersion: db.settings.contractVersion,
      },
    };
    setDb((prev) => ({
      ...prev,
      shareholders: [newSh, ...prev.shareholders],
      auditLogs: [
        buildAudit('إنشاء حساب مساهم', 'مساهم', newSh.fullName, undefined, 'قيد المراجعة'),
        ...prev.auditLogs,
      ],
    }));
    setSession({ persona: 'pending_shareholder', userType: 'shareholder', shareholderId: newSh.id });
    setRoute('portal_kyc');
    return { ok: true, message: 'تم إنشاء الحساب بنجاح. يرجى استكمال التوثيق وتوقيع العقد العام.' };
  };

  const logoutToGuest = () => {
    setSession({ persona: 'guest', userType: 'guest' });
    setRoute('landing');
    toast.success('تم تسجيل الخروج بنجاح');
  };

  // ==================== عمليات المساهم ====================
  const submitKycAndContract = (payload: Partial<KycData>): ActionResult => {
    if (!currentShareholder) return { ok: false, message: 'يرجى تسجيل الدخول أولاً.' };
    const now = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      shareholders: prev.shareholders.map((s) =>
        s.id === currentShareholder.id
          ? {
              ...s,
              lastActivityAt: now,
              kyc: {
                ...s.kyc,
                ...payload,
                submittedAt: now,
                contractSignedAt: payload.contractSigned ? now : s.kyc.contractSignedAt,
              },
            }
          : s
      ),
      auditLogs: [
        buildAudit(
          currentShareholder.status === 'suspended' ? 'إعادة رفع مستندات التوثيق' : 'تحديث ملف التوثيق والعقد',
          'مساهم',
          currentShareholder.fullName
        ),
        ...prev.auditLogs,
      ],
    }));
    toast.success('تم حفظ وإرسال ملف التوثيق والعقد العام للمراجعة');
    return { ok: true, message: 'تم الحفظ بنجاح' };
  };

  const submitDepositRequest = (payload: DepositPayload): ActionResult => {
    if (!currentShareholder) return { ok: false, message: 'يرجى تسجيل الدخول أولاً.' };
    if (currentShareholder.status !== 'active') {
      return { ok: false, message: 'الإيداع متاح للمساهمين المفعّلين فقط.' };
    }
    if (!Number.isFinite(payload.amount) || payload.amount <= 0) {
      return { ok: false, message: 'أدخل مبلغاً صحيحاً أكبر من صفر.' };
    }
    if (!payload.proofImage) {
      return { ok: false, message: 'رفع لقطة شاشة التحويل إلزامي.' };
    }
    const now = new Date().toISOString();
    const depId = uid('dep');
    setDb((prev) => ({
      ...prev,
      depositRequests: [
        {
          id: depId,
          shareholderId: currentShareholder.id,
          amount: Number(payload.amount),
          network: payload.network,
          txId: payload.txId?.trim() || undefined,
          proofImage: payload.proofImage,
          note: payload.note?.trim() || undefined,
          status: 'pending',
          createdAt: now,
        },
        ...prev.depositRequests,
      ],
      shareholders: prev.shareholders.map((s) =>
        s.id === currentShareholder.id ? { ...s, lastActivityAt: now } : s
      ),
      auditLogs: [
        buildAudit('تقديم طلب إيداع', 'طلب إيداع', `${currentShareholder.fullName} — ${formatUSDT(payload.amount)}`),
        ...prev.auditLogs,
      ],
    }));
    toast.success('تم إرسال طلب الإيداع بنجاح وهو الآن قيد مراجعة الإدارة');
    return { ok: true, message: 'تم إرسال الطلب' };
  };

  const submitWithdrawalRequest = (payload: WithdrawalPayload): ActionResult => {
    if (!currentShareholder) return { ok: false, message: 'يرجى تسجيل الدخول أولاً.' };
    if (currentShareholder.status !== 'active') {
      return { ok: false, message: 'السحب متاح للمساهمين المفعّلين فقط.' };
    }
    if (!payload.binanceId.trim() || !payload.binanceName.trim()) {
      return { ok: false, message: 'يرجى إدخال معرف بينانس والاسم المسجل.' };
    }
    const gross = Number(payload.amount);
    if (!Number.isFinite(gross) || gross < db.settings.minWithdrawal) {
      return {
        ok: false,
        message: `الحد الأدنى للسحب هو ${formatUSDT(db.settings.minWithdrawal)}.`,
      };
    }
    if (gross > currentShareholder.wallet.profitBalance) {
      return {
        ok: false,
        message: 'السحب متاح من رصيد الأرباح فقط ولا يمكن تجاوز الرصيد المتاح في هذه الخانة.',
      };
    }
    const feePercent = db.settings.withdrawalFeePercent;
    const feeAmount = Math.round(((gross * feePercent) / 100) * 100) / 100;
    const netAmount = Math.round((gross - feeAmount) * 100) / 100;
    const now = new Date().toISOString();
    const wdId = uid('wd');

    setDb((prev) => ({
      ...prev,
      shareholders: prev.shareholders.map((s) =>
        s.id === currentShareholder.id
          ? {
              ...s,
              lastActivityAt: now,
              wallet: {
                ...s.wallet,
                profitBalance: Math.round((s.wallet.profitBalance - gross) * 100) / 100,
                pendingBalance: Math.round((s.wallet.pendingBalance + gross) * 100) / 100,
              },
            }
          : s
      ),
      withdrawalRequests: [
        {
          id: wdId,
          shareholderId: currentShareholder.id,
          binanceId: payload.binanceId.trim(),
          binanceName: payload.binanceName.trim(),
          grossAmount: gross,
          feePercent,
          feeAmount,
          netAmount,
          status: 'pending',
          createdAt: now,
        },
        ...prev.withdrawalRequests,
      ],
      transactions: [
        {
          id: uid('tx'),
          shareholderId: currentShareholder.id,
          type: 'withdrawal_hold',
          amount: gross,
          bucket: 'profit',
          direction: 'hold',
          title: `حجز طلب سحب أرباح (الصافي ${formatUSDT(netAmount)})`,
          note: `رسوم ${feePercent}%: ${formatUSDT(feeAmount)}`,
          referenceId: wdId,
          createdAt: now,
        },
        ...prev.transactions,
      ],
      auditLogs: [
        buildAudit('تقديم طلب سحب', 'طلب سحب', `${currentShareholder.fullName} — ${formatUSDT(gross)}`),
        ...prev.auditLogs,
      ],
    }));
    toast.success(`تم إرسال طلب السحب وتحويل ${formatUSDT(gross)} إلى الرصيد المعلّق`);
    return { ok: true, message: 'تم إرسال طلب السحب' };
  };

  const submitBookingRequest = (payload: BookingPayload): ActionResult => {
    if (!currentShareholder) return { ok: false, message: 'يرجى تسجيل الدخول أولاً.' };
    if (currentShareholder.status !== 'active') {
      return { ok: false, message: 'حجز الباقات والفرص متاح للمساهمين المفعّلين فقط.' };
    }
    const opp = db.opportunities.find((o) => o.id === payload.opportunityId);
    if (!opp) return { ok: false, message: 'الباقة أو الفرصة غير موجودة.' };
    if (opp.hasCap && opp.maxSubscribers && opp.currentSubscribers >= opp.maxSubscribers) {
      return { ok: false, message: 'اكتمل العدد الأقصى للمشتركين في هذه الفرصة.' };
    }

    const total = Number(payload.amount);
    const fromDeposit = Math.max(0, Number(payload.fromDeposit) || 0);
    const fromProfit = Math.max(0, Number(payload.fromProfit) || 0);

    if (opp.amountMode === 'fixed' && opp.fixedAmount && total !== opp.fixedAmount) {
      return { ok: false, message: `مبلغ هذه الباقة ثابت ويساوي ${formatUSDT(opp.fixedAmount)}.` };
    }
    if (opp.amountMode === 'range') {
      if (opp.minAmount && total < opp.minAmount) {
        return { ok: false, message: `الحد الأدنى للمساهمة هو ${formatUSDT(opp.minAmount)}.` };
      }
      if (opp.maxAmount && total > opp.maxAmount) {
        return { ok: false, message: `الحد الأقصى للمساهمة هو ${formatUSDT(opp.maxAmount)}.` };
      }
    }
    if (Math.abs(fromDeposit + fromProfit - total) > 0.01) {
      return { ok: false, message: 'يجب أن يساوي مجموع المبلغ من الإيداعات والأرباح إجمالي مبلغ الحجز.' };
    }
    if (fromDeposit > currentShareholder.wallet.depositBalance) {
      return { ok: false, message: 'المبلغ المحدد من رصيد الإيداعات يتجاوز الرصيد المتاح.' };
    }
    if (fromProfit > currentShareholder.wallet.profitBalance) {
      return { ok: false, message: 'المبلغ المحدد من رصيد الأرباح يتجاوز الرصيد المتاح.' };
    }

    const now = new Date().toISOString();
    const subId = uid('sub');
    const expectedProfitAmount = Math.round(((total * opp.expectedReturnPercent) / 100) * 100) / 100;
    const endDateObj = new Date();
    endDateObj.setMonth(endDateObj.getMonth() + opp.durationMonths);

    setDb((prev) => ({
      ...prev,
      shareholders: prev.shareholders.map((s) =>
        s.id === currentShareholder.id
          ? {
              ...s,
              lastActivityAt: now,
              wallet: {
                depositBalance: Math.round((s.wallet.depositBalance - fromDeposit) * 100) / 100,
                profitBalance: Math.round((s.wallet.profitBalance - fromProfit) * 100) / 100,
                pendingBalance: Math.round((s.wallet.pendingBalance + total) * 100) / 100,
              },
            }
          : s
      ),
      subscriptions: [
        {
          id: subId,
          shareholderId: currentShareholder.id,
          opportunityId: opp.id,
          amount: total,
          fromDeposit,
          fromProfit,
          paymentSource: payload.source,
          status: 'pending_review',
          termsSnapshot: {
            opportunityTitle: opp.title,
            category: opp.category,
            amount: total,
            expectedReturnPercent: opp.expectedReturnPercent,
            durationMonths: opp.durationMonths,
            payoutCycleLabel: opp.payoutCycleLabel,
            nextPayoutDate: opp.nextPayoutDate,
            maturityDate: opp.maturityDate ?? endDateObj.toISOString().slice(0, 10),
          },
          actualProfitAdded: 0,
          expectedProfitAmount,
          startDate: now,
          createdAt: now,
        },
        ...prev.subscriptions,
      ],
      transactions: [
        {
          id: uid('tx'),
          shareholderId: currentShareholder.id,
          type: 'booking_hold',
          amount: total,
          bucket: payload.source,
          direction: 'hold',
          title: `حجز مبلغ لطلب: ${opp.title}`,
          note: `من الإيداعات: ${formatUSDT(fromDeposit)} | من الأرباح: ${formatUSDT(fromProfit)}`,
          referenceId: subId,
          createdAt: now,
        },
        ...prev.transactions,
      ],
      auditLogs: [
        buildAudit('تقديم طلب حجز', 'مساهمة', `${currentShareholder.fullName} — ${opp.title} (${formatUSDT(total)})`),
        ...prev.auditLogs,
      ],
    }));
    toast.success('تم تقديم طلب الحجز ونُقل المبلغ إلى الرصيد المعلّق بانتظار موافقة الإدارة');
    return { ok: true, message: 'تم تقديم الطلب' };
  };

  const markMessageRead = (messageId: string) => {
    setDb((prev) => ({
      ...prev,
      messages: prev.messages.map((m) => (m.id === messageId ? { ...m, read: true } : m)),
    }));
  };

  const markAllMessagesRead = () => {
    if (!currentShareholder) return;
    setDb((prev) => ({
      ...prev,
      messages: prev.messages.map((m) =>
        m.shareholderId === currentShareholder.id || m.shareholderId === 'all' ? { ...m, read: true } : m
      ),
    }));
    toast.success('تم تعليم جميع الرسائل كمقروءة');
  };

  const createTicket = (subject: string, category: string, body: string): ActionResult => {
    if (!currentShareholder) return { ok: false, message: 'يرجى تسجيل الدخول.' };
    if (!subject.trim() || !body.trim()) {
      return { ok: false, message: 'يرجى إدخال عنوان التذكرة وتفاصيل الاستفسار.' };
    }
    const now = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      tickets: [
        {
          id: uid('tkt'),
          shareholderId: currentShareholder.id,
          subject: subject.trim(),
          category,
          status: 'open',
          createdAt: now,
          updatedAt: now,
          replies: [
            {
              id: uid('rep'),
              senderRole: 'shareholder',
              senderName: currentShareholder.fullName,
              body: body.trim(),
              createdAt: now,
            },
          ],
        },
        ...prev.tickets,
      ],
    }));
    toast.success('تم فتح تذكرة الدعم الفني بنجاح');
    return { ok: true, message: 'تم فتح التذكرة' };
  };

  const replyToTicket = (ticketId: string, body: string, asAdmin = false): ActionResult => {
    if (!body.trim()) return { ok: false, message: 'أدخل نص الرد أولاً.' };
    const now = new Date().toISOString();
    const senderName = asAdmin
      ? currentStaff?.name ?? 'فريق الدعم'
      : currentShareholder?.fullName ?? 'المساهم';
    setDb((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: asAdmin && t.status === 'open' ? 'in_progress' : t.status,
              updatedAt: now,
              replies: [
                ...t.replies,
                {
                  id: uid('rep'),
                  senderRole: asAdmin ? 'admin' : 'shareholder',
                  senderName,
                  body: body.trim(),
                  createdAt: now,
                },
              ],
            }
          : t
      ),
    }));
    toast.success('تم إرسال الرد');
    return { ok: true, message: 'تم الرد' };
  };

  const updateTicketStatus = (ticketId: string, status: TicketStatus) => {
    setDb((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId ? { ...t, status, updatedAt: new Date().toISOString() } : t
      ),
    }));
    toast.success('تم تحديث حالة التذكرة');
  };

  // ==================== عمليات الإدارة ====================
  const activateShareholder = (shareholderId: string): ActionResult => {
    const sh = db.shareholders.find((s) => s.id === shareholderId);
    if (!sh) return { ok: false, message: 'المساهم غير موجود.' };
    setDb((prev) => ({
      ...prev,
      shareholders: prev.shareholders.map((s) =>
        s.id === shareholderId ? { ...s, status: 'active', suspensionReason: undefined } : s
      ),
      messages: [
        buildTemplateMessage(prev, 'account_activated', shareholderId, {
          اسم_المساهم: sh.fullName,
        }),
        ...prev.messages,
      ],
      auditLogs: [
        buildAudit('تفعيل حساب مساهم', 'مساهم', sh.fullName, sh.status, 'active'),
        ...prev.auditLogs,
      ],
    }));
    toast.success(`تم تفعيل حساب ${sh.fullName} وإرسال إشعار للوارد`);
    return { ok: true, message: 'تم التفعيل' };
  };

  const suspendShareholder = (shareholderId: string, reason: string): ActionResult => {
    if (!reason.trim()) return { ok: false, message: 'يرجى كتابة سبب سحب التفعيل ليظهر للمساهم.' };
    const sh = db.shareholders.find((s) => s.id === shareholderId);
    if (!sh) return { ok: false, message: 'المساهم غير موجود.' };
    setDb((prev) => ({
      ...prev,
      shareholders: prev.shareholders.map((s) =>
        s.id === shareholderId ? { ...s, status: 'suspended', suspensionReason: reason.trim() } : s
      ),
      messages: [
        buildTemplateMessage(prev, 'account_suspended', shareholderId, {
          اسم_المساهم: sh.fullName,
          السبب: reason.trim(),
        }),
        ...prev.messages,
      ],
      auditLogs: [
        buildAudit('سحب تفعيل حساب', 'مساهم', sh.fullName, sh.status, `suspended (${reason.trim()})`),
        ...prev.auditLogs,
      ],
    }));
    toast.success(`تم سحب تفعيل حساب ${sh.fullName}`);
    return { ok: true, message: 'تم سحب التفعيل' };
  };

  const approveDeposit = (depositId: string): ActionResult => {
    const dep = db.depositRequests.find((d) => d.id === depositId && d.status === 'pending');
    if (!dep) return { ok: false, message: 'الطلب غير موجود أو تمت مراجعته.' };
    const sh = db.shareholders.find((s) => s.id === dep.shareholderId);
    if (!sh) return { ok: false, message: 'المساهم غير موجود.' };
    const now = new Date().toISOString();

    setDb((prev) => ({
      ...prev,
      depositRequests: prev.depositRequests.map((d) =>
        d.id === depositId
          ? { ...d, status: 'approved', reviewedAt: now, reviewedBy: currentStaff?.name ?? 'الإدارة' }
          : d
      ),
      shareholders: prev.shareholders.map((s) =>
        s.id === dep.shareholderId
          ? {
              ...s,
              wallet: {
                ...s.wallet,
                depositBalance: Math.round((s.wallet.depositBalance + dep.amount) * 100) / 100,
              },
            }
          : s
      ),
      transactions: [
        {
          id: uid('tx'),
          shareholderId: dep.shareholderId,
          type: 'deposit_credit',
          amount: dep.amount,
          bucket: 'deposit',
          direction: 'in',
          title: `اعتماد إيداع عبر بينانس (${dep.network})`,
          referenceId: dep.id,
          createdAt: now,
        },
        ...prev.transactions,
      ],
      messages: [
        buildTemplateMessage(
          prev,
          'deposit_approved',
          dep.shareholderId,
          { اسم_المساهم: sh.fullName, المبلغ: formatUSDT(dep.amount, false) },
          { amount: dep.amount, txId: dep.txId }
        ),
        ...prev.messages,
      ],
      auditLogs: [
        buildAudit(
          'اعتماد إيداع',
          'طلب إيداع',
          `${sh.fullName} (${dep.id})`,
          `معلّق: ${formatUSDT(dep.amount)}`,
          `مضاف لرصيد الإيداعات`
        ),
        ...prev.auditLogs,
      ],
    }));
    toast.success(`تم اعتماد إيداع ${formatUSDT(dep.amount)} وإضافته إلى رصيد الإيداعات`);
    return { ok: true, message: 'تم الاعتماد' };
  };

  const rejectDeposit = (depositId: string, reason: string): ActionResult => {
    if (!reason.trim()) return { ok: false, message: 'أدخل سبب الرفض.' };
    const dep = db.depositRequests.find((d) => d.id === depositId && d.status === 'pending');
    if (!dep) return { ok: false, message: 'الطلب غير موجود.' };
    const sh = db.shareholders.find((s) => s.id === dep.shareholderId);
    if (!sh) return { ok: false, message: 'المساهم غير موجود.' };
    const now = new Date().toISOString();

    setDb((prev) => ({
      ...prev,
      depositRequests: prev.depositRequests.map((d) =>
        d.id === depositId
          ? {
              ...d,
              status: 'rejected',
              rejectionReason: reason.trim(),
              reviewedAt: now,
              reviewedBy: currentStaff?.name ?? 'الإدارة',
            }
          : d
      ),
      messages: [
        buildTemplateMessage(prev, 'deposit_rejected', dep.shareholderId, {
          اسم_المساهم: sh.fullName,
          المبلغ: formatUSDT(dep.amount, false),
          السبب: reason.trim(),
        }),
        ...prev.messages,
      ],
      auditLogs: [
        buildAudit('رفض إيداع', 'طلب إيداع', `${sh.fullName} (${dep.id})`, 'معلّق', `مرفوض: ${reason.trim()}`),
        ...prev.auditLogs,
      ],
    }));
    toast.success('تم رفض طلب الإيداع وإرسال إشعار للمساهم');
    return { ok: true, message: 'تم الرفض' };
  };

  const approveWithdrawal = (
    withdrawalId: string,
    opts?: { receiptImage?: string; transferTxId?: string }
  ): ActionResult => {
    const wd = db.withdrawalRequests.find((w) => w.id === withdrawalId && w.status === 'pending');
    if (!wd) return { ok: false, message: 'الطلب غير موجود أو تمت مراجعته.' };
    const sh = db.shareholders.find((s) => s.id === wd.shareholderId);
    if (!sh) return { ok: false, message: 'المساهم غير موجود.' };
    const now = new Date().toISOString();

    setDb((prev) => ({
      ...prev,
      withdrawalRequests: prev.withdrawalRequests.map((w) =>
        w.id === withdrawalId
          ? {
              ...w,
              status: 'approved',
              receiptImage: opts?.receiptImage,
              transferTxId: opts?.transferTxId?.trim() || undefined,
              reviewedAt: now,
              reviewedBy: currentStaff?.name ?? 'الإدارة',
            }
          : w
      ),
      shareholders: prev.shareholders.map((s) =>
        s.id === wd.shareholderId
          ? {
              ...s,
              wallet: {
                ...s.wallet,
                pendingBalance: Math.max(0, Math.round((s.wallet.pendingBalance - wd.grossAmount) * 100) / 100),
              },
            }
          : s
      ),
      transactions: [
        {
          id: uid('tx'),
          shareholderId: wd.shareholderId,
          type: 'withdrawal_paid',
          amount: wd.grossAmount,
          bucket: 'profit',
          direction: 'out',
          title: `صرف سحب أرباح (الصافي ${formatUSDT(wd.netAmount)})`,
          note: opts?.transferTxId ? `رقم العملية: ${opts.transferTxId}` : `رسوم ${wd.feePercent}%: ${formatUSDT(wd.feeAmount)}`,
          referenceId: wd.id,
          createdAt: now,
        },
        ...prev.transactions,
      ],
      messages: [
        buildTemplateMessage(
          prev,
          'withdrawal_approved',
          wd.shareholderId,
          {
            اسم_المساهم: sh.fullName,
            المبلغ: formatUSDT(wd.grossAmount, false),
            الصافي: formatUSDT(wd.netAmount, false),
            رقم_العملية: opts?.transferTxId?.trim() || 'غير مرفق',
          },
          {
            receiptImage: opts?.receiptImage,
            txId: opts?.transferTxId?.trim() || undefined,
            amount: wd.netAmount,
          }
        ),
        ...prev.messages,
      ],
      auditLogs: [
        buildAudit(
          'اعتماد سحب',
          'طلب سحب',
          `${sh.fullName} (${wd.id})`,
          `معلّق: ${formatUSDT(wd.grossAmount)}`,
          `مصروف صافي ${formatUSDT(wd.netAmount)}`
        ),
        ...prev.auditLogs,
      ],
    }));
    toast.success('تم اعتماد السحب وإرسال الإشعار والإثبات في البريد الوارد للمساهم');
    return { ok: true, message: 'تم الاعتماد' };
  };

  const rejectWithdrawal = (withdrawalId: string, reason: string): ActionResult => {
    if (!reason.trim()) return { ok: false, message: 'أدخل سبب رفض السحب.' };
    const wd = db.withdrawalRequests.find((w) => w.id === withdrawalId && w.status === 'pending');
    if (!wd) return { ok: false, message: 'الطلب غير موجود.' };
    const sh = db.shareholders.find((s) => s.id === wd.shareholderId);
    if (!sh) return { ok: false, message: 'المساهم غير موجود.' };
    const now = new Date().toISOString();

    setDb((prev) => ({
      ...prev,
      withdrawalRequests: prev.withdrawalRequests.map((w) =>
        w.id === withdrawalId
          ? {
              ...w,
              status: 'rejected',
              rejectionReason: reason.trim(),
              reviewedAt: now,
              reviewedBy: currentStaff?.name ?? 'الإدارة',
            }
          : w
      ),
      shareholders: prev.shareholders.map((s) =>
        s.id === wd.shareholderId
          ? {
              ...s,
              wallet: {
                ...s.wallet,
                pendingBalance: Math.max(0, Math.round((s.wallet.pendingBalance - wd.grossAmount) * 100) / 100),
                profitBalance: Math.round((s.wallet.profitBalance + wd.grossAmount) * 100) / 100,
              },
            }
          : s
      ),
      transactions: [
        {
          id: uid('tx'),
          shareholderId: wd.shareholderId,
          type: 'withdrawal_refund',
          amount: wd.grossAmount,
          bucket: 'profit',
          direction: 'in',
          title: 'إعادة مبلغ طلب سحب مرفوض إلى رصيد الأرباح',
          note: reason.trim(),
          referenceId: wd.id,
          createdAt: now,
        },
        ...prev.transactions,
      ],
      messages: [
        buildTemplateMessage(prev, 'withdrawal_rejected', wd.shareholderId, {
          اسم_المساهم: sh.fullName,
          المبلغ: formatUSDT(wd.grossAmount, false),
          السبب: reason.trim(),
        }),
        ...prev.messages,
      ],
      auditLogs: [
        buildAudit(
          'رفض سحب وإعادة الرصيد',
          'طلب سحب',
          `${sh.fullName} (${wd.id})`,
          `معلّق: ${formatUSDT(wd.grossAmount)}`,
          `أُعيد لرصيد الأرباح`
        ),
        ...prev.auditLogs,
      ],
    }));
    toast.success('تم رفض السحب وإعادة المبلغ تلقائياً إلى رصيد الأرباح');
    return { ok: true, message: 'تم الرفض' };
  };

  const approveBooking = (subscriptionId: string): ActionResult => {
    const sub = db.subscriptions.find((s) => s.id === subscriptionId && s.status === 'pending_review');
    if (!sub) return { ok: false, message: 'طلب الحجز غير موجود أو تمت مراجعته.' };
    const sh = db.shareholders.find((s) => s.id === sub.shareholderId);
    if (!sh) return { ok: false, message: 'المساهم غير موجود.' };
    const now = new Date().toISOString();
    const endDateObj = new Date();
    endDateObj.setMonth(endDateObj.getMonth() + sub.termsSnapshot.durationMonths);

    setDb((prev) => ({
      ...prev,
      subscriptions: prev.subscriptions.map((item) =>
        item.id === subscriptionId
          ? {
              ...item,
              status: 'active',
              startDate: now,
              endDate: endDateObj.toISOString(),
              reviewedAt: now,
              reviewedBy: currentStaff?.name ?? 'الإدارة',
            }
          : item
      ),
      opportunities: prev.opportunities.map((o) =>
        o.id === sub.opportunityId
          ? { ...o, currentSubscribers: o.currentSubscribers + 1 }
          : o
      ),
      shareholders: prev.shareholders.map((s) =>
        s.id === sub.shareholderId
          ? {
              ...s,
              wallet: {
                ...s.wallet,
                pendingBalance: Math.max(0, Math.round((s.wallet.pendingBalance - sub.amount) * 100) / 100),
              },
            }
          : s
      ),
      transactions: [
        {
          id: uid('tx'),
          shareholderId: sub.shareholderId,
          type: 'booking_approved',
          amount: sub.amount,
          bucket: sub.paymentSource,
          direction: 'out',
          title: `اعتماد مساهمة: ${sub.termsSnapshot.opportunityTitle}`,
          referenceId: sub.id,
          createdAt: now,
        },
        ...prev.transactions,
      ],
      messages: [
        buildTemplateMessage(prev, 'booking_approved', sub.shareholderId, {
          اسم_المساهم: sh.fullName,
          اسم_الباقة: sub.termsSnapshot.opportunityTitle,
          المبلغ: formatUSDT(sub.amount, false),
        }),
        ...prev.messages,
      ],
      auditLogs: [
        buildAudit(
          'قبول طلب حجز',
          'مساهمة',
          `${sh.fullName} — ${sub.termsSnapshot.opportunityTitle}`,
          `معلّق: ${formatUSDT(sub.amount)}`,
          'نشطة ومثبتة الشروط'
        ),
        ...prev.auditLogs,
      ],
    }));
    toast.success('تم قبول الحجز وتثبيت الشروط للمساهم بنجاح');
    return { ok: true, message: 'تم القبول' };
  };

  const rejectBooking = (subscriptionId: string, reason: string): ActionResult => {
    if (!reason.trim()) return { ok: false, message: 'يرجى إدخال سبب الرفض.' };
    const sub = db.subscriptions.find((s) => s.id === subscriptionId && s.status === 'pending_review');
    if (!sub) return { ok: false, message: 'طلب الحجز غير موجود.' };
    const sh = db.shareholders.find((s) => s.id === sub.shareholderId);
    if (!sh) return { ok: false, message: 'المساهم غير موجود.' };
    const now = new Date().toISOString();

    setDb((prev) => ({
      ...prev,
      subscriptions: prev.subscriptions.map((item) =>
        item.id === subscriptionId
          ? {
              ...item,
              status: 'rejected',
              rejectionReason: reason.trim(),
              reviewedAt: now,
              reviewedBy: currentStaff?.name ?? 'الإدارة',
            }
          : item
      ),
      shareholders: prev.shareholders.map((s) =>
        s.id === sub.shareholderId
          ? {
              ...s,
              wallet: {
                depositBalance: Math.round((s.wallet.depositBalance + sub.fromDeposit) * 100) / 100,
                profitBalance: Math.round((s.wallet.profitBalance + sub.fromProfit) * 100) / 100,
                pendingBalance: Math.max(0, Math.round((s.wallet.pendingBalance - sub.amount) * 100) / 100),
              },
            }
          : s
      ),
      transactions: [
        {
          id: uid('tx'),
          shareholderId: sub.shareholderId,
          type: 'booking_refund',
          amount: sub.amount,
          bucket: sub.paymentSource,
          direction: 'in',
          title: `إعادة مبلغ حجز مرفوض: ${sub.termsSnapshot.opportunityTitle}`,
          note: `إيداعات: ${formatUSDT(sub.fromDeposit)} | أرباح: ${formatUSDT(sub.fromProfit)}`,
          referenceId: sub.id,
          createdAt: now,
        },
        ...prev.transactions,
      ],
      messages: [
        buildTemplateMessage(prev, 'booking_rejected', sub.shareholderId, {
          اسم_المساهم: sh.fullName,
          اسم_الباقة: sub.termsSnapshot.opportunityTitle,
          المبلغ: formatUSDT(sub.amount, false),
          السبب: reason.trim(),
        }),
        ...prev.messages,
      ],
      auditLogs: [
        buildAudit(
          'رفض حجز وإعادة كل مبلغ لخانته',
          'مساهمة',
          `${sh.fullName} — ${sub.termsSnapshot.opportunityTitle}`,
          `معلّق: ${formatUSDT(sub.amount)}`,
          `إيداعات +${formatUSDT(sub.fromDeposit)} / أرباح +${formatUSDT(sub.fromProfit)}`
        ),
        ...prev.auditLogs,
      ],
    }));
    toast.success('تم رفض الحجز وإعادة كل مبلغ تلقائياً إلى نفس الخانة التي خُصم منها');
    return { ok: true, message: 'تم الرفض وإعادة الرصيد' };
  };

  const saveOpportunity = (opp: Partial<Opportunity> & { title: string }): ActionResult => {
    if (!opp.title.trim()) return { ok: false, message: 'أدخل اسم الباقة أو الفرصة.' };
    if (opp.id) {
      setDb((prev) => ({
        ...prev,
        opportunities: prev.opportunities.map((item) =>
          item.id === opp.id ? ({ ...item, ...opp } as Opportunity) : item
        ),
        auditLogs: [
          buildAudit('تعديل باقة/فرصة', 'باقة', opp.title),
          ...prev.auditLogs,
        ],
      }));
      toast.success('تم تحديث الباقة / الفرصة بنجاح');
    } else {
      const created: Opportunity = {
        id: uid('opp'),
        title: opp.title.trim(),
        category: opp.category ?? 'basic',
        shortTeaser: opp.shortTeaser ?? '',
        fullDescription: opp.fullDescription ?? '',
        sector: opp.sector ?? 'التقنية الرقمية',
        amountMode: opp.amountMode ?? 'range',
        fixedAmount: opp.fixedAmount,
        minAmount: opp.minAmount ?? 1000,
        maxAmount: opp.maxAmount ?? 10000,
        expectedReturnPercent: opp.expectedReturnPercent ?? 12,
        durationMonths: opp.durationMonths ?? 6,
        payoutCycleLabel: opp.payoutCycleLabel ?? 'ربع سنوي',
        nextPayoutDate: opp.nextPayoutDate ?? new Date().toISOString().slice(0, 10),
        maturityDate: opp.maturityDate,
        hasCap: Boolean(opp.hasCap),
        maxSubscribers: opp.maxSubscribers,
        currentSubscribers: 0,
        visibility: opp.visibility ?? 'visible',
        highlights: opp.highlights ?? ['شروط مثبتة وقت الحجز'],
        createdAt: new Date().toISOString(),
      };
      setDb((prev) => ({
        ...prev,
        opportunities: [created, ...prev.opportunities],
        auditLogs: [
          buildAudit('إنشاء باقة/فرصة جديدة', 'باقة', created.title),
          ...prev.auditLogs,
        ],
      }));
      toast.success('تمت إضافة الباقة / الفرصة الجديدة');
    }
    return { ok: true, message: 'تم الحفظ' };
  };

  const deleteOpportunity = (opportunityId: string): ActionResult => {
    const opp = db.opportunities.find((o) => o.id === opportunityId);
    setDb((prev) => ({
      ...prev,
      opportunities: prev.opportunities.filter((o) => o.id !== opportunityId),
      auditLogs: [
        buildAudit('حذف باقة/فرصة', 'باقة', opp?.title ?? opportunityId),
        ...prev.auditLogs,
      ],
    }));
    toast.success('تم حذف الباقة / الفرصة');
    return { ok: true, message: 'تم الحذف' };
  };

  const distributeBulkProfits = (
    opportunityId: string,
    entries: BulkProfitEntry[],
    note?: string
  ): ActionResult => {
    const valid = entries.filter((e) => e.included && e.amount > 0);
    if (valid.length === 0) {
      return { ok: false, message: 'لم يتم تحديد أي مشترك بمبلغ أكبر من صفر.' };
    }
    const opp = db.opportunities.find((o) => o.id === opportunityId);
    const now = new Date().toISOString();
    const totalDistributed = valid.reduce((acc, e) => acc + e.amount, 0);

    setDb((prev) => {
      let shareholders = [...prev.shareholders];
      let subscriptions = [...prev.subscriptions];
      const newMessages = [...prev.messages];
      const newTransactions = [...prev.transactions];

      for (const entry of valid) {
        const sh = shareholders.find((s) => s.id === entry.shareholderId);
        const sub = subscriptions.find((s) => s.id === entry.subscriptionId);
        if (!sh || !sub) continue;

        shareholders = shareholders.map((s) =>
          s.id === sh.id
            ? {
                ...s,
                wallet: {
                  ...s.wallet,
                  profitBalance: Math.round((s.wallet.profitBalance + entry.amount) * 100) / 100,
                },
              }
            : s
        );

        subscriptions = subscriptions.map((s) =>
          s.id === sub.id
            ? { ...s, actualProfitAdded: Math.round((s.actualProfitAdded + entry.amount) * 100) / 100 }
            : s
        );

        newTransactions.unshift({
          id: uid('tx'),
          shareholderId: sh.id,
          type: 'profit_credit',
          amount: entry.amount,
          bucket: 'profit',
          direction: 'in',
          title: `توزيع أرباح: ${sub.termsSnapshot.opportunityTitle}`,
          note: note?.trim() || undefined,
          referenceId: sub.id,
          createdAt: now,
        });

        newMessages.unshift(
          buildTemplateMessage(
            prev,
            'profit_distributed',
            sh.id,
            {
              اسم_المساهم: sh.fullName,
              اسم_الباقة: sub.termsSnapshot.opportunityTitle,
              المبلغ: formatUSDT(entry.amount, false),
            },
            { amount: entry.amount }
          )
        );
      }

      return {
        ...prev,
        shareholders,
        subscriptions,
        transactions: newTransactions,
        messages: newMessages,
        auditLogs: [
          buildAudit(
            'توزيع أرباح جماعي',
            'باقة',
            `${opp?.title ?? opportunityId} (${valid.length} مساهم)`,
            undefined,
            `الإجمالي: ${formatUSDT(totalDistributed)}`
          ),
          ...prev.auditLogs,
        ],
      };
    });

    toast.success(`تم توزيع ${formatUSDT(totalDistributed)} على ${valid.length} مساهم وإشعارهم في البريد الوارد`);
    return { ok: true, message: 'تم التوزيع الجماعي' };
  };

  const distributeSingleProfit = (
    subscriptionId: string,
    amount: number,
    note?: string
  ): ActionResult => {
    const sub = db.subscriptions.find((s) => s.id === subscriptionId);
    if (!sub) return { ok: false, message: 'المساهمة غير موجودة.' };
    if (!Number.isFinite(amount) || amount <= 0) return { ok: false, message: 'أدخل مبلغ ربح صحيح.' };
    return distributeBulkProfits(
      sub.opportunityId,
      [{ subscriptionId: sub.id, shareholderId: sub.shareholderId, amount, included: true }],
      note
    );
  };

  const sendAdminMessage: NexoraContextValue['sendAdminMessage'] = (payload) => {
    if (!payload.title.trim() || !payload.body.trim()) {
      return { ok: false, message: 'يرجى إدخال عنوان الرسالة ومحتواها.' };
    }
    let targets: string[] = [];
    if (payload.target === 'all') {
      targets = db.shareholders.map((s) => s.id);
    } else if (payload.target === 'active_investors') {
      const ids = new Set(db.subscriptions.filter((s) => s.status === 'active').map((s) => s.shareholderId));
      targets = Array.from(ids);
    } else if (payload.target === 'idle') {
      const activeIds = new Set(db.subscriptions.filter((s) => s.status === 'active').map((s) => s.shareholderId));
      targets = db.shareholders.filter((s) => !activeIds.has(s.id)).map((s) => s.id);
    } else if (payload.target === 'opportunity' && payload.opportunityId) {
      const ids = new Set(
        db.subscriptions
          .filter((s) => s.opportunityId === payload.opportunityId && s.status === 'active')
          .map((s) => s.shareholderId)
      );
      targets = Array.from(ids);
    } else if (payload.target === 'single' && payload.shareholderId) {
      targets = [payload.shareholderId];
    }

    if (targets.length === 0) {
      return { ok: false, message: 'لا يوجد مساهمون ضمن الفئة المستهدفة.' };
    }

    const now = new Date().toISOString();
    const senderName = currentStaff ? `${currentStaff.name} — نيكسورا` : 'إدارة نيكسورا';
    const created = targets.map((shId) => ({
      id: uid('msg'),
      shareholderId: shId,
      type: (payload.target === 'single' ? 'direct' : 'broadcast') as InboxMessageType,
      title: payload.title.trim(),
      body: payload.body.trim(),
      read: false,
      createdAt: now,
      senderName,
    }));

    setDb((prev) => ({
      ...prev,
      messages: [...created, ...prev.messages],
      auditLogs: [
        buildAudit('إرسال رسالة للمساهمين', 'رسالة', `${payload.title} (${targets.length} مستلم)`),
        ...prev.auditLogs,
      ],
    }));
    toast.success(`تم إرسال الرسالة إلى ${targets.length} مساهم بنجاح`);
    return { ok: true, message: 'تم الإرسال' };
  };

  // ==================== RBAC والإعدادات ====================
  const saveRole = (role: RoleDefinition): ActionResult => {
    if (!role.name.trim()) return { ok: false, message: 'أدخل اسم الدور.' };
    setDb((prev) => {
      const exists = prev.roles.some((r) => r.id === role.id);
      return {
        ...prev,
        roles: exists ? prev.roles.map((r) => (r.id === role.id ? role : r)) : [...prev.roles, role],
        auditLogs: [
          buildAudit(exists ? 'تعديل صلاحيات دور' : 'إنشاء دور جديد', 'RBAC', role.name),
          ...prev.auditLogs,
        ],
      };
    });
    toast.success('تم حفظ الدور والصلاحيات بنجاح');
    return { ok: true, message: 'تم الحفظ' };
  };

  const deleteRole = (roleId: string): ActionResult => {
    const role = db.roles.find((r) => r.id === roleId);
    if (role?.isSystem) return { ok: false, message: 'لا يمكن حذف الدور الأساسي للنظام.' };
    setDb((prev) => ({
      ...prev,
      roles: prev.roles.filter((r) => r.id !== roleId),
      auditLogs: [buildAudit('حذف دور', 'RBAC', role?.name ?? roleId), ...prev.auditLogs],
    }));
    toast.success('تم حذف الدور');
    return { ok: true, message: 'تم الحذف' };
  };

  const saveStaff = (staff: StaffMember): ActionResult => {
    if (!staff.name.trim() || !staff.email.trim()) {
      return { ok: false, message: 'أدخل اسم الموظف وبريده الإلكتروني.' };
    }
    setDb((prev) => {
      const exists = prev.staff.some((s) => s.id === staff.id);
      return {
        ...prev,
        staff: exists ? prev.staff.map((s) => (s.id === staff.id ? staff : s)) : [...prev.staff, staff],
        auditLogs: [
          buildAudit(exists ? 'تعديل بيانات موظف' : 'إضافة موظف جديد', 'فريق الإدارة', staff.name),
          ...prev.auditLogs,
        ],
      };
    });
    toast.success('تم حفظ بيانات الموظف');
    return { ok: true, message: 'تم الحفظ' };
  };

  const toggleStaffActive = (staffId: string) => {
    setDb((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.id === staffId ? { ...s, active: !s.active } : s)),
    }));
    toast.success('تم تحديث حالة الموظف');
  };

  const updatePaymentMethods = (methods: PaymentMethodConfig[]) => {
    setDb((prev) => ({
      ...prev,
      settings: { ...prev.settings, paymentMethods: methods },
      auditLogs: [buildAudit('تحديث وسائل الدفع وبينانس', 'إعدادات', 'وسائل الإيداع'), ...prev.auditLogs],
    }));
    toast.success('تم حفظ إعدادات وسائل الدفع');
  };

  const updateWithdrawalRules = (minWithdrawal: number, feePercent: number, processingLabel: string) => {
    setDb((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        minWithdrawal,
        withdrawalFeePercent: feePercent,
        withdrawalProcessingLabel: processingLabel,
      },
      auditLogs: [
        buildAudit('تحديث قواعد السحب', 'إعدادات', `حد أدنى ${minWithdrawal} — رسوم ${feePercent}%`),
        ...prev.auditLogs,
      ],
    }));
    toast.success('تم حفظ قواعد السحب بنجاح');
  };

  const updateLandingConfig = (landing: LandingContentConfig) => {
    setDb((prev) => ({
      ...prev,
      settings: { ...prev.settings, landing },
      auditLogs: [buildAudit('تحديث محتوى الصفحة الرئيسية', 'إعدادات', 'الواجهة العامة'), ...prev.auditLogs],
    }));
    toast.success('تم حفظ تعديلات الصفحة الرئيسية');
  };

  const updateTemplate = (template: MessageTemplate) => {
    setDb((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        templates: prev.settings.templates.map((t) => (t.key === template.key ? template : t)),
      },
      auditLogs: [buildAudit('تعديل قالب رسالة تلقائية', 'قوالب', template.label), ...prev.auditLogs],
    }));
    toast.success(`تم حفظ قالب "${template.label}"`);
  };

  const updateContractText = (text: string, version: string) => {
    setDb((prev) => ({
      ...prev,
      settings: { ...prev.settings, contractText: text, contractVersion: version },
      auditLogs: [buildAudit('تحديث نص العقد العام', 'إعدادات', version), ...prev.auditLogs],
    }));
    toast.success('تم حفظ نص العقد العام');
  };

  const value: NexoraContextValue = {
    db,
    session,
    route,
    selectedOpportunityId,
    setRoute,
    switchPersona,
    currentShareholder,
    currentStaff,
    currentRole,
    unreadInboxCount,
    hasPermission,
    resetDemoData,
    loginShareholder,
    registerShareholder,
    logoutToGuest,
    submitKycAndContract,
    submitDepositRequest,
    submitWithdrawalRequest,
    submitBookingRequest,
    markMessageRead,
    markAllMessagesRead,
    createTicket,
    replyToTicket,
    updateTicketStatus,
    activateShareholder,
    suspendShareholder,
    approveDeposit,
    rejectDeposit,
    approveWithdrawal,
    rejectWithdrawal,
    approveBooking,
    rejectBooking,
    saveOpportunity,
    deleteOpportunity,
    distributeBulkProfits,
    distributeSingleProfit,
    sendAdminMessage,
    saveRole,
    deleteRole,
    saveStaff,
    toggleStaffActive,
    updatePaymentMethods,
    updateWithdrawalRules,
    updateLandingConfig,
    updateTemplate,
    updateContractText,
  };

  return <NexoraContext.Provider value={value}>{children}</NexoraContext.Provider>;
};

export function useNexora(): NexoraContextValue {
  const ctx = useContext(NexoraContext);
  if (!ctx) throw new Error('useNexora must be used within NexoraProvider');
  return ctx;
}
