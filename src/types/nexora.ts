// ============================================
// أنواع وكيانات منصة «نيكسورا — الطاقة الشمسية»
// محفظة موحّدة (بدون فصل إيداعات/أرباح، وبدون عرض المعلّق للعميل)
// ============================================

export type ShareholderStatus = 'pending_review' | 'active' | 'suspended';

export type OpportunityCategory = 'basic' | 'exceptional';
export type OpportunityVisibility = 'visible' | 'hidden' | 'completed';
export type OpportunityAmountMode = 'fixed' | 'range';
export type PayoutMode = 'monthly_installments' | 'lump_sum';

export type RequestStatus = 'pending' | 'approved' | 'rejected';

export type SubscriptionStatus = 'pending_review' | 'active' | 'completed' | 'rejected';

export type TicketStatus = 'open' | 'in_progress' | 'closed';

export type IdDocumentType = 'national_id' | 'passport';

export type SignatureMethod = 'draw' | 'typed';

export type AdminPermissionAction =
  | 'view'
  | 'create'
  | 'edit'
  | 'approve_financial'
  | 'export'
  | 'delete';

export type AdminModuleKey =
  | 'overview'
  | 'shareholders'
  | 'treasury'
  | 'opportunities'
  | 'bookings'
  | 'profits'
  | 'messages'
  | 'team'
  | 'settings';

export interface RolePermissionMap {
  [moduleKey: string]: AdminPermissionAction[];
}

export interface RoleDefinition {
  id: string;
  name: string;
  description: string;
  isSystem?: boolean;
  permissions: RolePermissionMap;
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  title: string;
  roleId: string;
  active: boolean;
  createdAt: string;
}

export interface KycData {
  city: string;
  address: string;
  education: string;
  occupation: string;
  idType: IdDocumentType;
  idFrontImage?: string;
  idBackImage?: string;
  passportImage?: string;
  submittedAt?: string;
  contractSigned: boolean;
  contractSignedAt?: string;
  signatureMethod?: SignatureMethod;
  signatureData?: string;
  contractVersion: string;
}

export interface WalletBalances {
  /** رصيد المحفظة الموحّد المتاح للمساهم (للمساهمة أو السحب مباشرة) */
  balance: number;
  /** مبلغ محتجز داخلياً للنظام لطلبات معلّقة (لا يُعرض للمساهم) */
  heldBalance: number;
}

export interface Shareholder {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  status: ShareholderStatus;
  suspensionReason?: string;
  joinedAt: string;
  lastActivityAt: string;
  wallet: WalletBalances;
  kyc: KycData;
}

export interface ReturnTier {
  minAmount: number;
  maxAmount: number | null; // null = مفتوح فأكثر
  returnPercent: number;
  durationMonths: number;
  label: string;
}

export interface OperatingMarket {
  id: string;
  isoNumeric: string; // مطابق لـ world-atlas countries-110m
  nameAr: string;
  cityLabel: string;
  role: 'hq' | 'agent';
  coordinates: [number, number]; // [lng, lat]
  agentsCount: number;
  projectsCount: number;
  capacityLabel: string;
  summary: string;
}

export interface Opportunity {
  id: string;
  title: string;
  category: OpportunityCategory;
  shortTeaser: string;
  fullDescription: string;
  sector: string; // مثل: اليمن / سوريا / السودان / إثيوبيا / متعدد الدول
  country?: string;
  payoutMode: PayoutMode;
  amountMode: OpportunityAmountMode;
  fixedAmount?: number;
  minAmount?: number;
  maxAmount?: number;
  expectedReturnPercent: number;
  durationMonths: number;
  /** شرائح العائد للباقة الأساسية الواحدة */
  tiers?: ReturnTier[];
  payoutCycleLabel: string;
  nextPayoutDate: string;
  maturityDate?: string;
  hasCap: boolean;
  maxSubscribers?: number;
  currentSubscribers: number;
  visibility: OpportunityVisibility;
  highlights: string[];
  createdAt: string;
}

export interface BookingTermsSnapshot {
  opportunityTitle: string;
  category: OpportunityCategory;
  payoutMode: PayoutMode;
  amount: number;
  expectedReturnPercent: number;
  durationMonths: number;
  totalReturnAmount: number; // أصل المبلغ + الفائدة
  expectedProfitOnly: number; // الفائدة الصافية فقط
  installmentAmount: number; // القسط الشهري (أو كامل المبلغ إذا lump_sum)
  totalInstallments: number; // 5–6 للأساسية أو 1 للفرص القصيرة
  payoutCycleLabel: string;
  nextPayoutDate: string;
  maturityDate?: string;
}

export interface Subscription {
  id: string;
  shareholderId: string;
  opportunityId: string;
  amount: number;
  status: SubscriptionStatus;
  termsSnapshot: BookingTermsSnapshot;
  /** إجمالي ما أُعيد وأُضيف للمحفظة فعلياً (أصل + ربح) */
  actualPaidOut: number;
  /** عدد الأقساط/الدفعات المصرّح بها والموزّعة */
  paidInstallments: number;
  startDate: string;
  endDate?: string;
  rejectionReason?: string;
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface DepositRequest {
  id: string;
  shareholderId: string;
  amount: number;
  network: string;
  txId?: string;
  proofImage: string;
  note?: string;
  status: RequestStatus;
  rejectionReason?: string;
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface WithdrawalRequest {
  id: string;
  shareholderId: string;
  binanceId: string;
  binanceName: string;
  grossAmount: number;
  feePercent: number;
  feeAmount: number;
  netAmount: number;
  status: RequestStatus;
  rejectionReason?: string;
  receiptImage?: string;
  transferTxId?: string;
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface LedgerTransaction {
  id: string;
  shareholderId: string;
  type:
    | 'deposit_credit'
    | 'withdrawal_request'
    | 'withdrawal_refund'
    | 'withdrawal_paid'
    | 'booking_deduct'
    | 'booking_approved'
    | 'booking_refund'
    | 'payout_credit';
  amount: number;
  direction: 'in' | 'out';
  title: string;
  note?: string;
  referenceId?: string;
  createdAt: string;
}

export type InboxMessageType =
  | 'broadcast'
  | 'direct'
  | 'deposit_approved'
  | 'deposit_rejected'
  | 'withdrawal_approved'
  | 'withdrawal_rejected'
  | 'account_activated'
  | 'account_suspended'
  | 'booking_approved'
  | 'booking_rejected'
  | 'profit_distributed';

export interface InboxMessage {
  id: string;
  shareholderId: string;
  type: InboxMessageType;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
  senderName: string;
  receiptImage?: string;
  txId?: string;
  amount?: number;
}

export interface TicketReply {
  id: string;
  senderRole: 'shareholder' | 'admin';
  senderName: string;
  body: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  shareholderId: string;
  subject: string;
  category: string;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  replies: TicketReply[];
}

export interface PaymentMethodConfig {
  id: string;
  name: string;
  network: string;
  address: string;
  customQrImage?: string;
  useCustomQr: boolean;
  enabled: boolean;
  guideSteps: string[];
}

export interface MessageTemplate {
  key:
    | 'deposit_approved'
    | 'deposit_rejected'
    | 'withdrawal_approved'
    | 'withdrawal_rejected'
    | 'account_activated'
    | 'account_suspended'
    | 'booking_approved'
    | 'booking_rejected'
    | 'profit_distributed';
  label: string;
  title: string;
  body: string;
}

export interface LandingContentConfig {
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutTitle: string;
  aboutBody: string;
  foundedYear: string;
  regionsLabel: string;
  showStats: boolean;
  statShareholdersValue: string;
  statShareholdersLabel: string;
  statProjectsValue: string;
  statProjectsLabel: string;
  statFoundedValue: string;
  statFoundedLabel: string;
  showSteps: boolean;
  showOpportunities: boolean;
  showContact: boolean;
  whatsappUrl: string;
  telegramUrl: string;
  supportEmail: string;
}

export interface PlatformSettings {
  currency: string;
  minWithdrawal: number;
  withdrawalFeePercent: number;
  withdrawalProcessingLabel: string;
  contractText: string;
  contractVersion: string;
  paymentMethods: PaymentMethodConfig[];
  landing: LandingContentConfig;
  templates: MessageTemplate[];
}

export interface AuditLogEntry {
  id: string;
  actorName: string;
  actorRole: string;
  actionType: string;
  targetType: string;
  targetLabel: string;
  beforeValue?: string;
  afterValue?: string;
  createdAt: string;
}

export type DemoPersonaId =
  | 'guest'
  | 'pending_shareholder'
  | 'active_shareholder'
  | 'suspended_shareholder'
  | 'admin_gm'
  | 'admin_finance'
  | 'admin_relations';

export interface ActiveSession {
  persona: DemoPersonaId;
  userType: 'guest' | 'shareholder' | 'admin';
  shareholderId?: string;
  staffId?: string;
}

export interface NexoraDatabase {
  shareholders: Shareholder[];
  opportunities: Opportunity[];
  subscriptions: Subscription[];
  depositRequests: DepositRequest[];
  withdrawalRequests: WithdrawalRequest[];
  transactions: LedgerTransaction[];
  messages: InboxMessage[];
  tickets: SupportTicket[];
  roles: RoleDefinition[];
  staff: StaffMember[];
  settings: PlatformSettings;
  auditLogs: AuditLogEntry[];
  markets: OperatingMarket[];
}
