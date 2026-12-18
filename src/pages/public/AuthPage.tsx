import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, KeyRound, Mail, User } from 'lucide-react';
import { toast } from 'sonner';
import { useNexora } from '../../context/NexoraContext';
import { Button, FieldLabel, inputClass, NexoraLogo, PillTabs } from '../../components/ui/Primitives';

export const AuthPage: React.FC = () => {
  const { loginShareholder, registerShareholder, switchPersona } = useNexora();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [showReset, setShowReset] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginShareholder(email);
    if (!res.ok) toast.error(res.message);
    else toast.success(res.message);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error('كلمتا المرور غير متطابقتين.');
      return;
    }
    const res = registerShareholder(fullName, email, password);
    if (!res.ok) toast.error(res.message);
    else toast.success(res.message);
  };

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error('يرجى إدخال البريد الإلكتروني.');
      return;
    }
    setResetSent(true);
    toast.success('تم إرسال رابط استعادة كلمة المرور (محاكاة تجريبية)');
  };

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 pt-10 sm:pt-16 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="nx-card p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-col items-center text-center space-y-2">
          <NexoraLogo />
          <h1 className="text-xl font-bold text-[#0F1F38] pt-2">
            {showReset
              ? 'استعادة كلمة المرور'
              : mode === 'login'
              ? 'تسجيل الدخول إلى نيكسورا'
              : 'إنشاء حساب مساهم جديد'}
          </h1>
          <p className="text-xs text-[#6B7280]">
            {showReset
              ? 'أدخل بريدك الإلكتروني المسجل لإرسال رابط إعادة التعيين.'
              : mode === 'register'
              ? 'لا يلزم رفع الهوية في هذه الخطوة؛ يُستكمل التوثيق بعد الدخول.'
              : 'أهلاً بك مجدداً في منصتك الاستثمارية.'}
          </p>
        </div>

        {!showReset && (
          <div className="flex justify-center">
            <PillTabs
              layoutKey="auth-mode"
              activeId={mode}
              onChange={(id) => setMode(id as 'login' | 'register')}
              items={[
                { id: 'login', label: 'تسجيل الدخول' },
                { id: 'register', label: 'إنشاء حساب' },
              ]}
            />
          </div>
        )}

        {showReset ? (
          <form onSubmit={handleReset} className="space-y-4">
            {resetSent ? (
              <div className="p-4 rounded-2xl bg-[#E7F5F0] border border-[#BFE7D8] text-[#0C7455] text-sm flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={1.75} />
                <div>تم إرسال تعليمات استعادة كلمة المرور إلى بريدك الإلكتروني (محاكاة واجهة).</div>
              </div>
            ) : (
              <>
                <FieldLabel label="البريد الإلكتروني المسجل" required>
                  <input
                    type="email"
                    required
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className={`${inputClass} text-left`}
                  />
                </FieldLabel>
                <Button type="submit" fullWidth size="lg">
                  إرسال رابط الاستعادة
                </Button>
              </>
            )}
            <button
              type="button"
              onClick={() => {
                setShowReset(false);
                setResetSent(false);
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#6B7280] hover:text-[#0F1F38] pt-1"
            >
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
              العودة لتسجيل الدخول
            </button>
          </form>
        ) : mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <FieldLabel label="البريد الإلكتروني" required>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#9CA3AF] absolute right-3.5 top-3.5" strokeWidth={1.75} />
                <input
                  type="email"
                  required
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ahmed.shammari@example.com"
                  className={`${inputClass} pr-10 text-left`}
                />
              </div>
            </FieldLabel>
            <div className="space-y-2">
              <FieldLabel label="كلمة المرور" required>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#9CA3AF] absolute right-3.5 top-3.5" strokeWidth={1.75} />
                  <input
                    type="password"
                    required
                    dir="ltr"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`${inputClass} pr-10 text-left`}
                  />
                </div>
              </FieldLabel>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowReset(true)}
                  className="text-xs font-semibold text-[#0F8A65] hover:text-[#0F1F38] transition-colors"
                >
                  نسيت كلمة المرور؟
                </button>
              </div>
            </div>
            <Button type="submit" fullWidth size="lg">
              دخول إلى البوابة
            </Button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            <FieldLabel label="الاسم الكامل" required>
              <div className="relative">
                <User className="w-4 h-4 text-[#9CA3AF] absolute right-3.5 top-3.5" strokeWidth={1.75} />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="الاسم الثلاثي أو الرباعي"
                  className={`${inputClass} pr-10`}
                />
              </div>
            </FieldLabel>
            <FieldLabel label="البريد الإلكتروني" required>
              <input
                type="email"
                required
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className={`${inputClass} text-left`}
              />
            </FieldLabel>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FieldLabel label="كلمة المرور" required>
                <input
                  type="password"
                  required
                  minLength={6}
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="6 أحرف فأكثر"
                  className={`${inputClass} text-left`}
                />
              </FieldLabel>
              <FieldLabel label="إعادة كلمة المرور" required>
                <input
                  type="password"
                  required
                  minLength={6}
                  dir="ltr"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="تأكيد كلمة المرور"
                  className={`${inputClass} text-left`}
                />
              </FieldLabel>
            </div>
            <Button type="submit" variant="accent" fullWidth size="lg">
              إنشاء الحساب والانتقال للتوثيق
            </Button>
          </form>
        )}

        <div className="pt-4 border-t border-[#E6E9EF] space-y-2.5">
          <div className="text-[11px] font-semibold text-[#6B7280] text-center">
            تجربة سريعة لحسابات المعاينة
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button size="sm" variant="secondary" onClick={() => switchPersona('active_shareholder')}>
              مساهم مفعّل
            </Button>
            <Button size="sm" variant="secondary" onClick={() => switchPersona('pending_shareholder')}>
              قيد المراجعة
            </Button>
            <Button size="sm" variant="secondary" onClick={() => switchPersona('suspended_shareholder')}>
              غير مفعّل
            </Button>
            <Button size="sm" variant="secondary" onClick={() => switchPersona('admin_gm')}>
              مدير عام
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
