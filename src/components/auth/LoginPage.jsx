import { useEffect, useState } from 'react';
import {
  Mail, Lock, User, Eye, EyeOff, ArrowLeft, Loader2, CheckCircle2, AlertCircle,
} from 'lucide-react';
import AuthLayout from './AuthLayout';
import { useAuth } from '../../context/AuthContext';
import { validateEmail, validatePassword, friendlyAuthError } from '../../lib/authHelpers';

const inputBase =
  'w-full rounded-lg border bg-white pl-10 pr-3 py-2.5 text-sm placeholder:text-gray-400 ' +
  'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500';

function TextField({ id, label, icon: Icon, error, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <div className="relative">
        <Icon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          id={id}
          aria-invalid={!!error}
          className={`${inputBase} ${error ? 'border-red-400' : 'border-gray-300'}`}
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function PasswordField({ id, label, error, ...props }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <div className="relative">
        <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          id={id}
          type={show ? 'text' : 'password'}
          aria-invalid={!!error}
          className={`${inputBase} pr-10 ${error ? 'border-red-400' : 'border-gray-300'}`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100"
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function Alert({ kind = 'error', children }) {
  const isError = kind === 'error';
  const Icon = isError ? AlertCircle : CheckCircle2;
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex items-start gap-2 rounded-lg px-3 py-2.5 text-sm ${
        isError ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
      }`}
    >
      <Icon size={18} className="mt-0.5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

export function PrimaryButton({ loading, children, ...props }) {
  return (
    <button
      disabled={loading}
      className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium py-2.5 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      {...props}
    >
      {loading && <Loader2 size={18} className="animate-spin" />}
      {children}
    </button>
  );
}

function BackLink({ onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6"
    >
      <ArrowLeft size={16} /> {children}
    </button>
  );
}

export default function LoginPage() {
  const { signIn, signUp, resendConfirmation, sendPasswordReset } = useAuth();

  // mode: login | register | forgot | check-email | reset-sent
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: '' }));
    setFormError('');
  };

  const go = (next) => {
    setMode(next);
    setErrors({});
    setFormError('');
    setNotice('');
    setNeedsConfirm(false);
    setForm((f) => ({ ...f, password: '', confirm: '' }));
  };

  const handleLogin = async () => {
    const errs = {};
    if (!form.email.trim()) errs.email = 'กรุณากรอกอีเมล';
    if (!form.password) errs.password = 'กรุณากรอกรหัสผ่าน';
    if (Object.keys(errs).length) return setErrors(errs);

    setLoading(true);
    try {
      await signIn(form);
      // สำเร็จ: AuthContext อัปเดต session แล้ว App จะพาไปหน้าหลักเอง
    } catch (err) {
      if (err.code === 'email_not_confirmed') setNeedsConfirm(true);
      setFormError(friendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'กรุณากรอกชื่อที่ใช้แสดง';
    const emailErr = validateEmail(form.email);
    if (emailErr) errs.email = emailErr;
    const pwErr = validatePassword(form.password);
    if (pwErr) errs.password = pwErr;
    if (!errs.password && form.password !== form.confirm) errs.confirm = 'รหัสผ่านไม่ตรงกัน';
    if (Object.keys(errs).length) return setErrors(errs);

    setLoading(true);
    try {
      await signUp({ email: form.email, password: form.password, displayName: form.name });
      setCooldown(60);
      setMode('check-email');
    } catch (err) {
      setFormError(friendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async () => {
    const emailErr = validateEmail(form.email);
    if (emailErr) return setErrors({ email: emailErr });

    setLoading(true);
    try {
      await sendPasswordReset(form.email);
      setCooldown(60);
      setMode('reset-sent');
    } catch (err) {
      setFormError(friendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || !form.email.trim()) return;
    setLoading(true);
    setFormError('');
    try {
      await resendConfirmation(form.email);
      setNotice('ส่งอีเมลยืนยันอีกครั้งแล้ว');
    } catch (err) {
      setFormError(friendlyAuthError(err));
    } finally {
      setCooldown(60);
      setLoading(false);
    }
  };

  const handleResendReset = async () => {
    if (cooldown > 0) return;
    setLoading(true);
    setFormError('');
    try {
      await sendPasswordReset(form.email);
      setNotice('ส่งลิงก์อีกครั้งแล้ว');
    } catch (err) {
      setFormError(friendlyAuthError(err));
    } finally {
      setCooldown(60);
      setLoading(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (loading) return;
    if (mode === 'login') handleLogin();
    else if (mode === 'register') handleRegister();
    else if (mode === 'forgot') handleForgot();
  };

  const resendLabel = (base) => (cooldown > 0 ? `${base} (รอ ${cooldown} วินาที)` : base);

  // ---------- หน้าแจ้งผล ----------
  if (mode === 'check-email') {
    return (
      <AuthLayout>
        <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-5">
          <Mail size={28} />
        </div>
        <h1 className="text-2xl font-semibold">ตรวจสอบอีเมลของคุณ</h1>
        <p className="mt-2 text-sm text-gray-600 leading-relaxed">
          เราส่งลิงก์ยืนยันไปที่ <span className="font-medium text-gray-800 break-all">{form.email.trim()}</span>{' '}
          กดลิงก์ในอีเมลเพื่อเปิดใช้งานบัญชี หากไม่พบ ให้ตรวจสอบในจดหมายขยะ
        </p>
        <div className="mt-6 space-y-3">
          {notice && <Alert kind="success">{notice}</Alert>}
          {formError && <Alert>{formError}</Alert>}
          <button
            type="button"
            onClick={handleResend}
            disabled={cooldown > 0 || loading}
            className="w-full rounded-lg border border-gray-300 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {resendLabel('ส่งอีเมลอีกครั้ง')}
          </button>
          <button
            type="button"
            onClick={() => go('login')}
            className="w-full text-sm text-blue-600 hover:underline py-1"
          >
            กลับไปเข้าสู่ระบบ
          </button>
        </div>
      </AuthLayout>
    );
  }

  if (mode === 'reset-sent') {
    return (
      <AuthLayout>
        <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-5">
          <Mail size={28} />
        </div>
        <h1 className="text-2xl font-semibold">ส่งลิงก์รีเซ็ตรหัสผ่านแล้ว</h1>
        <p className="mt-2 text-sm text-gray-600 leading-relaxed">
          หาก <span className="font-medium text-gray-800 break-all">{form.email.trim()}</span> มีบัญชีอยู่ในระบบ
          คุณจะได้รับอีเมลสำหรับตั้งรหัสผ่านใหม่ภายในไม่กี่นาที
        </p>
        <div className="mt-6 space-y-3">
          {notice && <Alert kind="success">{notice}</Alert>}
          {formError && <Alert>{formError}</Alert>}
          <button
            type="button"
            onClick={handleResendReset}
            disabled={cooldown > 0 || loading}
            className="w-full rounded-lg border border-gray-300 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {resendLabel('ส่งลิงก์อีกครั้ง')}
          </button>
          <button
            type="button"
            onClick={() => go('login')}
            className="w-full text-sm text-blue-600 hover:underline py-1"
          >
            กลับไปเข้าสู่ระบบ
          </button>
        </div>
      </AuthLayout>
    );
  }

  // ---------- ฟอร์ม ----------
  const titles = {
    login: ['เข้าสู่ระบบ', 'ยินดีต้อนรับกลับ เข้าสู่ TEAMCLASS ด้วยบัญชีของคุณ'],
    register: ['สร้างบัญชี', 'ใช้อีเมลที่ใช้งานจริง เราจะส่งลิงก์ยืนยันให้'],
    forgot: ['ลืมรหัสผ่าน', 'กรอกอีเมลที่ใช้สมัคร เราจะส่งลิงก์ตั้งรหัสผ่านใหม่ให้'],
  };
  const [title, subtitle] = titles[mode];

  return (
    <AuthLayout>
      {mode === 'forgot' && <BackLink onClick={() => go('login')}>กลับไปเข้าสู่ระบบ</BackLink>}

      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-1 text-sm text-gray-500">{subtitle}</p>

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
        {mode === 'register' && (
          <TextField
            id="name" label="ชื่อที่ใช้แสดง" icon={User} autoComplete="name"
            placeholder="เช่น สมชาย ใจดี" value={form.name} onChange={set('name')} error={errors.name}
          />
        )}

        <TextField
          id="email" label="อีเมล" icon={Mail} type="email" autoComplete="email"
          placeholder="you@example.com" value={form.email} onChange={set('email')} error={errors.email}
        />

        {mode !== 'forgot' && (
          <div>
            <PasswordField
              id="password" label="รหัสผ่าน" error={errors.password}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              placeholder={mode === 'register' ? 'อย่างน้อย 8 ตัว มีตัวอักษรและตัวเลข' : 'รหัสผ่านของคุณ'}
              value={form.password} onChange={set('password')}
            />
            {mode === 'login' && (
              <div className="mt-2 text-right">
                <button type="button" onClick={() => go('forgot')} className="text-sm text-blue-600 hover:underline">
                  ลืมรหัสผ่าน?
                </button>
              </div>
            )}
          </div>
        )}

        {mode === 'register' && (
          <PasswordField
            id="confirm" label="ยืนยันรหัสผ่าน" autoComplete="new-password"
            placeholder="กรอกรหัสผ่านอีกครั้ง" value={form.confirm} onChange={set('confirm')} error={errors.confirm}
          />
        )}

        {formError && <Alert>{formError}</Alert>}
        {notice && <Alert kind="success">{notice}</Alert>}

        {needsConfirm && (
          <button
            type="button"
            onClick={handleResend}
            disabled={cooldown > 0 || loading}
            className="w-full rounded-lg border border-gray-300 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {resendLabel('ส่งอีเมลยืนยันอีกครั้ง')}
          </button>
        )}

        <PrimaryButton type="submit" loading={loading}>
          {mode === 'login' && 'เข้าสู่ระบบ'}
          {mode === 'register' && 'สมัครสมาชิก'}
          {mode === 'forgot' && 'ส่งลิงก์รีเซ็ตรหัสผ่าน'}
        </PrimaryButton>
      </form>

      {mode !== 'forgot' && (
        <p className="mt-6 text-center text-sm text-gray-600">
          {mode === 'login' ? 'ยังไม่มีบัญชี?' : 'มีบัญชีอยู่แล้ว?'}{' '}
          <button
            type="button"
            onClick={() => go(mode === 'login' ? 'register' : 'login')}
            className="font-medium text-blue-600 hover:underline"
          >
            {mode === 'login' ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ'}
          </button>
        </p>
      )}
    </AuthLayout>
  );
}
