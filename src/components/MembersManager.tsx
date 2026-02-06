import { useState, useEffect } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  UserCheck,
  UserX,
  Loader2,
  X,
  Save,
} from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Member {
  id: string;
  code: string;
  name: string;
  email: string | null;
  phone: string | null;
  role: 'admin' | 'socio';
  is_active: boolean;
  created_at: string;
}

interface MemberFormData {
  code: string;
  name: string;
  email: string;
  phone: string;
  role: 'admin' | 'socio';
  is_active: boolean;
}

export default function MembersManager() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [formData, setFormData] = useState<MemberFormData>({
    code: '',
    name: '',
    email: '',
    phone: '',
    role: 'socio',
    is_active: true,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMembers();
  }, []);

  async function fetchMembers() {
    setLoading(true);
    const { data, error } = await supabase
      .from('members')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching members:', error);
    } else {
      setMembers(data || []);
    }
    setLoading(false);
  }

  function openCreateForm() {
    setEditingMember(null);
    setFormData({
      code: '',
      name: '',
      email: '',
      phone: '',
      role: 'socio',
      is_active: true,
    });
    setShowForm(true);
    setError(null);
  }

  function openEditForm(member: Member) {
    setEditingMember(member);
    setFormData({
      code: member.code,
      name: member.name,
      email: member.email || '',
      phone: member.phone || '',
      role: member.role,
      is_active: member.is_active,
    });
    setShowForm(true);
    setError(null);
  }

  async function handleSave() {
    if (!formData.code.trim() || !formData.name.trim()) {
      setError('El codigo y nombre son obligatorios');
      return;
    }

    setSaving(true);
    setError(null);

    const memberData = {
      code: formData.code.trim().toUpperCase(),
      name: formData.name.trim(),
      email: formData.email.trim() || null,
      phone: formData.phone.trim() || null,
      role: formData.role,
      is_active: formData.is_active,
      updated_at: new Date().toISOString(),
    };

    if (editingMember) {
      const { error } = await supabase
        .from('members')
        .update(memberData)
        .eq('id', editingMember.id);

      if (error) {
        setError('Error al actualizar socio: ' + error.message);
      } else {
        setShowForm(false);
        fetchMembers();
      }
    } else {
      const { error } = await supabase.from('members').insert([memberData]);

      if (error) {
        if (error.code === '23505') {
          setError('Ya existe un socio con ese codigo');
        } else {
          setError('Error al crear socio: ' + error.message);
        }
      } else {
        setShowForm(false);
        fetchMembers();
      }
    }

    setSaving(false);
  }

  async function handleDelete(member: Member) {
    if (!confirm(`Estas seguro de eliminar a ${member.name}?`)) return;

    const { error } = await supabase.from('members').delete().eq('id', member.id);

    if (error) {
      alert('Error al eliminar: ' + error.message);
    } else {
      fetchMembers();
    }
  }

  async function toggleActive(member: Member) {
    const { error } = await supabase
      .from('members')
      .update({ is_active: !member.is_active, updated_at: new Date().toISOString() })
      .eq('id', member.id);

    if (error) {
      alert('Error al actualizar: ' + error.message);
    } else {
      fetchMembers();
    }
  }

  const filteredMembers = members.filter(
    (m) =>
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
          <input
            type="text"
            placeholder="Buscar socios..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
        <button
          onClick={openCreateForm}
          className="flex items-center gap-2 px-4 py-2 bg-amber-700 text-white rounded-lg hover:bg-amber-600 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Nuevo Socio
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-neutral-50 border-b border-neutral-200">
              <tr>
                <th className="text-left px-6 py-4 text-sm font-semibold text-neutral-600">
                  Socio
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-neutral-600">
                  Codigo
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-neutral-600">
                  Rol
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-neutral-600">
                  Estado
                </th>
                <th className="text-right px-6 py-4 text-sm font-semibold text-neutral-600">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filteredMembers.map((member) => (
                <tr key={member.id} className="hover:bg-neutral-50">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-neutral-900">{member.name}</p>
                      <p className="text-sm text-neutral-500">{member.email || '--'}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <code className="px-2 py-1 bg-neutral-100 rounded text-sm">
                      {member.code}
                    </code>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        member.role === 'admin'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {member.role === 'admin' ? 'Admin' : 'Socio'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => toggleActive(member)}
                      className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                        member.is_active
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {member.is_active ? (
                        <>
                          <UserCheck className="w-3 h-3" /> Activo
                        </>
                      ) : (
                        <>
                          <UserX className="w-3 h-3" /> Inactivo
                        </>
                      )}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEditForm(member)}
                        className="p-2 text-neutral-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(member)}
                        className="p-2 text-neutral-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredMembers.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-neutral-500">
                    No se encontraron socios
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <h3 className="text-lg font-semibold text-neutral-900">
                {editingMember ? 'Editar Socio' : 'Nuevo Socio'}
              </h3>
              <button
                onClick={() => setShowForm(false)}
                className="text-neutral-500 hover:text-neutral-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Codigo de Acceso *
                </label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) =>
                    setFormData({ ...formData, code: e.target.value.toUpperCase() })
                  }
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 uppercase"
                  placeholder="CODIGO2024"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Nombre *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  placeholder="Nombre del socio"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  placeholder="socio@email.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Telefono
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  placeholder="600 000 000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Rol
                </label>
                <select
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value as 'admin' | 'socio' })
                  }
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="socio">Socio</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="w-4 h-4 text-amber-600 rounded focus:ring-amber-500"
                />
                <label htmlFor="is_active" className="text-sm text-neutral-700">
                  Socio activo
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-neutral-200 bg-neutral-50 rounded-b-xl">
              <button
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-neutral-700 hover:bg-neutral-200 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2 bg-amber-700 text-white rounded-lg hover:bg-amber-600 transition-colors disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                {editingMember ? 'Guardar Cambios' : 'Crear Socio'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
