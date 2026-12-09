import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

const AuthContext = createContext(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth ต้องอยู่ภายใน <AuthProvider>');
  return ctx;
}

const makeError = (code, message) => Object.assign(new Error(message || code), { code });

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRecovery, setIsRecovery] = useState(false); // true เมื่อเปิดจากลิงก์ลืมรหัสผ่าน

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next);
      if (event === 'PASSWORD_RECOVERY') setIsRecovery(true);
      if (event === 'SIGNED_OUT') setIsRecovery(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const value = useMemo(() => {
    const redirectTo = window.location.origin;

    return {
      session,
      user: session?.user ?? null,
      loading,
      isRecovery,

      async signUp({ email, password, displayName }) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            data: { display_name: displayName.trim() },
            emailRedirectTo: redirectTo,
          },
        });
        if (error) throw error;

        // อีเมลนี้ถูกสมัครไว้แล้ว: Supabase คืน user กลับมาแต่ identities ว่าง (กันการเดาว่ามีอีเมลในระบบ)
        if (data.user && data.user.identities?.length === 0) {
          throw makeError('already_registered');
        }
        // ถ้าได้ session ทันที แปลว่ายังไม่เปิด Confirm email → ปิดทางไว้เพื่อบังคับยืนยันอีเมลจริง
        if (data.session) {
          await supabase.auth.signOut();
          throw makeError('confirm_disabled');
        }
        return data;
      },

      async signIn({ email, password }) {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });
        if (error) throw error;
      },

      async resendConfirmation(email) {
        const { error } = await supabase.auth.resend({
          type: 'signup',
          email: email.trim().toLowerCase(),
          options: { emailRedirectTo: redirectTo },
        });
        if (error) throw error;
      },

      async sendPasswordReset(email) {
        const { error } = await supabase.auth.resetPasswordForEmail(
          email.trim().toLowerCase(),
          { redirectTo }
        );
        if (error) throw error;
      },

      async updatePassword(newPassword) {
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) throw error;
        setIsRecovery(false); // กลับเข้าหน้าหลักด้วย session ที่ได้จากลิงก์
      },

      async signOut() {
        await supabase.auth.signOut();
      },
    };
  }, [session, loading, isRecovery]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
