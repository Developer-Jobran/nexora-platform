# البنية المعمارية لمنصة «نيكسورا» (Nexora)

تصف هذه الوثيقة كيفية الانتقال السلس من النسخة التفاعلية الحالية (Frontend + `localStorage`) إلى المرحلة الإنتاجية عبر **GitHub** ثم **Cloudflare Pages + D1 + R2** دون إعادة بناء الواجهات.

---

## 1. فصل طبقة البيانات الحالي
- `src/types/nexora.ts`: جميع الكيانات والأنواع مطابقة مباشرة لمخطط الجداول المستقبلي.
- `src/services/storageService.ts`: نقطة القراءة/الحفظ الوحيدة (حالياً `localStorage`)، ويمكن استبدال دوالها بطلبات `fetch('/api/...')` في المرحلة اللاحقة.
- `src/data/mockData.ts`: البيانات التجريبية المستقلة تماماً عن المكونات.

---

## 2. مخطط قاعدة البيانات المقترح لـ Cloudflare D1 (SQLite)

| الجدول | أهم الحقول | الغرض |
|---|---|---|
| `shareholders` | `id`, `full_name`, `email`, `password_hash`, `status`, `suspension_reason`, `deposit_balance`, `profit_balance`, `pending_balance`, `created_at` | حسابات المساهمين والأرصدة الثلاثة المنفصلة |
| `kyc_profiles` | `shareholder_id`, `city`, `address`, `education`, `occupation`, `id_type`, `id_front_key`, `id_back_key`, `passport_key`, `contract_version`, `contract_signed_at`, `signature_method`, `signature_key`, `contract_pdf_key` | بيانات التوثيق والعقد العام الواحد (مفاتيح R2 الخاصة) |
| `opportunities` | `id`, `title`, `category`, `short_teaser`, `full_description`, `amount_mode`, `fixed_amount`, `min_amount`, `max_amount`, `expected_return_pct`, `duration_months`, `payout_cycle`, `next_payout_date`, `has_cap`, `max_subscribers`, `visibility` | الباقات الأساسية والفرص الاستثنائية |
| `subscriptions` | `id`, `shareholder_id`, `opportunity_id`, `amount`, `from_deposit`, `from_profit`, `payment_source`, `status`, `terms_snapshot_json`, `actual_profit_added`, `start_date`, `end_date`, `rejection_reason` | حجوزات المساهمين مع حفظ نسخة ثابتة من الشروط وقت الحجز |
| `deposit_requests` | `id`, `shareholder_id`, `amount`, `network`, `tx_id`, `proof_r2_key`, `note`, `status`, `rejection_reason`, `reviewed_by`, `reviewed_at` | طلبات الإيداع عبر بينانس |
| `withdrawal_requests` | `id`, `shareholder_id`, `binance_id`, `binance_name`, `gross_amount`, `fee_pct`, `fee_amount`, `net_amount`, `status`, `receipt_r2_key`, `transfer_tx_id`, `rejection_reason`, `reviewed_by` | طلبات السحب من رصيد الأرباح فقط |
| `wallet_transactions` | `id`, `shareholder_id`, `type`, `bucket`, `direction`, `amount`, `reference_id`, `title`, `note`, `created_at` | سجل القيود المحاسبية غير القابل للتعديل (Ledger) |
| `inbox_messages` | `id`, `shareholder_id`, `type`, `title`, `body`, `receipt_r2_key`, `tx_id`, `amount`, `is_read`, `sender_name`, `created_at` | البريد الوارد والإشعارات التلقائية والفردية والجماعية |
| `support_tickets` / `ticket_replies` | `id`, `shareholder_id`, `subject`, `category`, `status`, `updated_at` | تذاكر الدعم الفني والمحادثات |
| `roles` / `staff_members` | `id`, `name`, `permissions_json` / `email`, `role_id`, `active` | نظام الصلاحيات المرنة RBAC |
| `settings` / `message_templates` | `key`, `value_json` | إعدادات بينانس، قواعد السحب، محتوى الرئيسية، والقوالب |
| `audit_logs` | `id`, `actor_id`, `actor_role`, `action_type`, `target_type`, `target_id`, `before_val`, `after_val`, `created_at` | سجل التدقيق الكامل لكل حركة إدارية ومالية |

> **ملاحظة محاسبية هامة في D1:** جميع عمليات حجز الرصيد، قبول/رفض الحجز، قبول/رفض السحب، وتوزيع الأرباح يجب تنفيذها داخل **Transaction / `env.DB.batch([...])`** مع قيود تحقق ذرّية (`WHERE profit_balance >= ?`) لمنع أي سباق طلبات (Race Condition).

---

## 3. هيكل التخزين الخاص في Cloudflare R2

**ممنوع جعل الباكت عاماً (`Public Access = Disabled`).** جميع الملفات تُقرأ حصراً عبر نقاط وصول محمية (`Pages Functions`) تتحقق من الجلسة والصلاحية (صاحب الحساب نفسه أو موظف إداري مخوّل):

```text
nexora-private-bucket/
├── kyc/{shareholderId}/id-front.{ext}
├── kyc/{shareholderId}/id-back.{ext}
├── kyc/{shareholderId}/passport.{ext}
├── contracts/{shareholderId}/general-contract-{version}.pdf
├── signatures/{shareholderId}/sig.{png}
├── deposits/{depositId}/proof.{ext}
└── withdrawals/{withdrawalId}/payout-receipt.{ext}
```

**مسار الجلب المحمي المقترح:**
- `GET /api/files/:scope/:id/:filename` — يتحقق من JWT/Cookie، ثم يتحقق أن `session.shareholderId === ownerId` أو أن لدى الموظف صلاحية العرض المناسبة، ثم يبث الملف من R2 عبر `object.body` مع ترويسة `Cache-Control: private, no-store`.

---

## 4. خطوات تجهيز الرفع على GitHub (المرحلة التالية بعد موافقتك)
1. التأكد من نجاح `npm run build`.
2. إنشاء ملف `.gitignore` يستثني `node_modules` و `dist` و `.env`.
3. تهيئة المستودع محلياً (`git init`، `git add .`، `git commit -m "Initial Nexora interactive prototype"`).
4. ربط المستودع بـ GitHub ودفع الفرع الرئيسي.
5. في المرحلة اللاحقة: ربط المستودع بـ **Cloudflare Pages** (أمر البناء `npm run build`، مجلد الإخراج `dist`) وإضافة `D1` و `R2` كـ Bindings.
