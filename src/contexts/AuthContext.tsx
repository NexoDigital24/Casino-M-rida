import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

type UserRole = 'admin' | 'socio' | null;

interface Member {
  id: string;
  code: string;
  name: string;
  role: 'admin' | 'socio';
  is_active: boolean;
}

interface AuthContextType {
  role: UserRole;
  memberId: string | null;
  memberName: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (code: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<UserRole>(null);
  const [memberId, setMemberId] = useState<string | null>(null);
  const [memberName, setMemberName] = useState<string | null>(null);

  useEffect(() => {
    const savedMemberId = localStorage.getItem('circulo_member_id');
    const savedRole = localStorage.getItem('circulo_role') as UserRole;
    const savedName = localStorage.getItem('circulo_member_name');
    if (savedMemberId && savedRole) {
      setMemberId(savedMemberId);
      setRole(savedRole);
      setMemberName(savedName);
    }
  }, []);

  const login = async (code: string): Promise<{ success: boolean; error?: string }> => {
    const trimmedCode = code.trim().toUpperCase();

    const { data: member, error } = await supabase
      .from('members')
      .select('id, code, name, role, is_active')
      .eq('code', trimmedCode)
      .maybeSingle();

    if (error) {
      return { success: false, error: 'Error al verificar el codigo' };
    }

    if (!member) {
      return { success: false, error: 'Codigo de acceso invalido' };
    }

    if (!member.is_active) {
      return { success: false, error: 'Esta cuenta esta desactivada' };
    }

    setRole(member.role);
    setMemberId(member.id);
    setMemberName(member.name);
    localStorage.setItem('circulo_role', member.role);
    localStorage.setItem('circulo_member_id', member.id);
    localStorage.setItem('circulo_member_name', member.name);
    return { success: true };
  };

  const logout = () => {
    setRole(null);
    setMemberId(null);
    setMemberName(null);
    localStorage.removeItem('circulo_role');
    localStorage.removeItem('circulo_member_id');
    localStorage.removeItem('circulo_member_name');
  };

  const value: AuthContextType = {
    role,
    memberId,
    memberName,
    isAuthenticated: role !== null,
    isAdmin: role === 'admin',
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
