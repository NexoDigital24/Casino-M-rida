import { useState, useEffect } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Loader2,
  X,
  Save,
  AlertCircle,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Announcement {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'success';
  is_active: boolean;
  author_id: string | null;
  author_name: string | null;
  visibility: 'private' | 'public';
  status: 'draft' | 'pending' | 'published';
  created_at: string;
}

interface FormData {
  title: string;
  content: string;
  type: 'info' | 'warning' | 'success';
  is_active: boolean;
}

export default function DashboardAnnouncements() {
  const { isAdmin, memberId, memberName } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [formData, setFormData] = useState<FormData>({
    title: '',
    content: '',
    type: 'info',
    is_active: true,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  async function fetchAnnouncements() {
    setLoading(true);
    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching announcements:', error);
    } else {
      setAnnouncements(data || []);
    }
    setLoading(false);
  }

  function canEdit(announcement: Announcement): boolean {
    if (isAdmin) return true;
    return announcement.author_id === memberId;
  }

  function canDelete(announcement: Announcement): boolean {
    if (isAdmin) return true;
    return announcement.author_id === memberId;
  }

  function openCreateForm() {
    setEditingAnnouncement(null);
    setFormData({
      title: '',
      content: '',
      type: 'info',
      is_active: true,
    });
    setShowForm(true);
    setError(null);
  }

  function openEditForm(announcement: Announcement) {
    if (!canEdit(announcement)) {
      alert('No tienes permiso para editar este anuncio');
      return;
    }
    setEditingAnnouncement(announcement);
    setFormData({
      title: announcement.title,
      content: announcement.content,
      type: announcement.type,
      is_active: announcement.is_active,
    });
    setShowForm(true);
    setError(null);
  }

  async function handleSave() {
    if (!formData.title.trim() || !formData.content.trim()) {
      setError('El titulo y contenido son obligatorios');
      return;
    }

    setSaving(true);
    setError(null);

    if (editingAnnouncement) {
      const updateData: Record<string, unknown> = {
        title: formData.title.trim(),
        content: formData.content.trim(),
        type: formData.type,
        is_active: formData.is_active,
      };

      const { error } = await supabase
        .from('announcements')
        .update(updateData)
        .eq('id', editingAnnouncement.id);

      if (error) {
        setError('Error al actualizar: ' + error.message);
      } else {
        setShowForm(false);
        fetchAnnouncements();
      }
    } else {
      const newAnnouncement = {
        title: formData.title.trim(),
        content: formData.content.trim(),
        type: formData.type,
        is_active: formData.is_active,
        author_id: memberId,
        author_name: memberName || (isAdmin ? 'Administrador' : 'Socio'),
        visibility: 'private' as const,
        status: 'draft' as const,
      };

      const { error } = await supabase.from('announcements').insert([newAnnouncement]);

      if (error) {
        setError('Error al crear: ' + error.message);
      } else {
        setShowForm(false);
        fetchAnnouncements();
      }
    }

    setSaving(false);
  }

  async function handleDelete(announcement: Announcement) {
    if (!canDelete(announcement)) {
      alert('No tienes permiso para eliminar este anuncio');
      return;
    }

    if (!confirm('Estas seguro de eliminar este anuncio?')) return;

    const { error } = await supabase.from('announcements').delete().eq('id', announcement.id);

    if (error) {
      alert('Error al eliminar: ' + error.message);
    } else {
      fetchAnnouncements();
    }
  }

  async function togglePublish(announcement: Announcement) {
    if (!isAdmin) {
      alert('Solo el administrador puede publicar anuncios en la web');
      return;
    }

    const newVisibility = announcement.visibility === 'public' ? 'private' : 'public';
    const newStatus = newVisibility === 'public' ? 'published' : 'draft';

    const { error } = await supabase
      .from('announcements')
      .update({ visibility: newVisibility, status: newStatus })
      .eq('id', announcement.id);

    if (error) {
      alert('Error al actualizar: ' + error.message);
    } else {
      fetchAnnouncements();
    }
  }

  async function toggleActive(announcement: Announcement) {
    if (!canEdit(announcement)) {
      alert('No tienes permiso para modificar este anuncio');
      return;
    }

    const { error } = await supabase
      .from('announcements')
      .update({ is_active: !announcement.is_active })
      .eq('id', announcement.id);

    if (error) {
      alert('Error al actualizar: ' + error.message);
    } else {
      fetchAnnouncements();
    }
  }

  const typeColors = {
    info: 'bg-blue-100 text-blue-700',
    warning: 'bg-orange-100 text-orange-700',
    success: 'bg-emerald-100 text-emerald-700',
  };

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
        <div>
          <h3 className="text-lg font-semibold text-neutral-900">
            {isAdmin ? 'Gestion de Anuncios' : 'Anuncios del Circulo'}
          </h3>
          <p className="text-sm text-neutral-500">
            {isAdmin
              ? 'Gestiona todos los anuncios y decide cuales se publican en la web'
              : 'Crea tus propios anuncios y ve los de otros socios'}
          </p>
        </div>
        <button
          onClick={openCreateForm}
          className="flex items-center gap-2 px-4 py-2 bg-amber-700 text-white rounded-lg hover:bg-amber-600 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Nuevo Anuncio
        </button>
      </div>

      {!isAdmin && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-amber-800">
            <p className="font-medium mb-1">Informacion sobre permisos:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Puedes ver todos los anuncios del circulo</li>
              <li>Solo puedes editar y eliminar tus propios anuncios</li>
              <li>El administrador decide que anuncios se publican en la web</li>
            </ul>
          </div>
        </div>
      )}

      <div className="grid gap-4">
        {announcements.map((announcement) => {
          const isOwner = announcement.author_id === memberId;
          return (
            <div
              key={announcement.id}
              className={`bg-white rounded-xl shadow-sm border-l-4 ${
                announcement.visibility === 'public'
                  ? 'border-l-emerald-500'
                  : 'border-l-neutral-300'
              } ${!announcement.is_active ? 'opacity-60' : ''}`}
            >
              <div className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-medium ${typeColors[announcement.type]}`}
                      >
                        {announcement.type}
                      </span>
                      {announcement.visibility === 'public' ? (
                        <span className="flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded text-xs font-medium">
                          <Globe className="w-3 h-3" /> Web
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 px-2 py-0.5 bg-neutral-100 text-neutral-600 rounded text-xs font-medium">
                          <Lock className="w-3 h-3" /> Privado
                        </span>
                      )}
                      {!announcement.is_active && (
                        <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded text-xs font-medium">
                          Inactivo
                        </span>
                      )}
                      {isOwner && (
                        <span className="px-2 py-0.5 bg-amber-100 text-amber-700 rounded text-xs font-medium">
                          Tu anuncio
                        </span>
                      )}
                    </div>
                    <h4 className="text-lg font-semibold text-neutral-900 mb-1">
                      {announcement.title}
                    </h4>
                    <p className="text-neutral-600 text-sm mb-3">{announcement.content}</p>
                    <p className="text-xs text-neutral-400">
                      Por {announcement.author_name || 'Sistema'} -{' '}
                      {new Date(announcement.created_at).toLocaleDateString('es-ES')}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    {isAdmin && (
                      <button
                        onClick={() => togglePublish(announcement)}
                        title={
                          announcement.visibility === 'public'
                            ? 'Ocultar de la web'
                            : 'Publicar en la web'
                        }
                        className={`p-2 rounded-lg transition-colors ${
                          announcement.visibility === 'public'
                            ? 'text-emerald-600 hover:bg-emerald-50'
                            : 'text-neutral-400 hover:bg-neutral-100'
                        }`}
                      >
                        {announcement.visibility === 'public' ? (
                          <Globe className="w-5 h-5" />
                        ) : (
                          <Lock className="w-5 h-5" />
                        )}
                      </button>
                    )}
                    {canEdit(announcement) && (
                      <button
                        onClick={() => toggleActive(announcement)}
                        title={announcement.is_active ? 'Desactivar' : 'Activar'}
                        className={`p-2 rounded-lg transition-colors ${
                          announcement.is_active
                            ? 'text-blue-600 hover:bg-blue-50'
                            : 'text-neutral-400 hover:bg-neutral-100'
                        }`}
                      >
                        {announcement.is_active ? (
                          <Eye className="w-5 h-5" />
                        ) : (
                          <EyeOff className="w-5 h-5" />
                        )}
                      </button>
                    )}
                    {canEdit(announcement) && (
                      <button
                        onClick={() => openEditForm(announcement)}
                        className="p-2 text-neutral-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                      >
                        <Pencil className="w-5 h-5" />
                      </button>
                    )}
                    {canDelete(announcement) && (
                      <button
                        onClick={() => handleDelete(announcement)}
                        className="p-2 text-neutral-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {announcements.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <p className="text-neutral-500">No hay anuncios todavia</p>
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 sticky top-0 bg-white">
              <h3 className="text-lg font-semibold text-neutral-900">
                {editingAnnouncement ? 'Editar Anuncio' : 'Nuevo Anuncio'}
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
                  Titulo *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  placeholder="Titulo del anuncio"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Contenido *
                </label>
                <textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  rows={4}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
                  placeholder="Contenido del anuncio"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Tipo
                </label>
                <select
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      type: e.target.value as 'info' | 'warning' | 'success',
                    })
                  }
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="info">Informativo</option>
                  <option value="warning">Aviso</option>
                  <option value="success">Exito</option>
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
                  Anuncio activo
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
                {editingAnnouncement ? 'Guardar' : 'Crear'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
