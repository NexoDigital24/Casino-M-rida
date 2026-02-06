import { useState, useEffect } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Calendar,
  Loader2,
  X,
  Save,
  Globe,
  Lock,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  image_url: string | null;
  category: string;
  visibility: 'private' | 'public';
  created_at: string;
}

interface FormData {
  title: string;
  description: string;
  date: string;
  time: string;
  image_url: string;
  category: string;
  visibility: 'private' | 'public';
}

const categories = [
  { value: 'cultural', label: 'Cultural' },
  { value: 'social', label: 'Social' },
  { value: 'deportivo', label: 'Deportivo' },
  { value: 'gastronomico', label: 'Gastronomico' },
  { value: 'formativo', label: 'Formativo' },
  { value: 'otro', label: 'Otro' },
];

export default function DashboardEvents() {
  const { isAdmin } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [formData, setFormData] = useState<FormData>({
    title: '',
    description: '',
    date: '',
    time: '',
    image_url: '',
    category: 'social',
    visibility: 'private',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  async function fetchEvents() {
    setLoading(true);
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('date', { ascending: true });

    if (error) {
      console.error('Error fetching events:', error);
    } else {
      setEvents(data || []);
    }
    setLoading(false);
  }

  function openCreateForm() {
    setEditingEvent(null);
    setFormData({
      title: '',
      description: '',
      date: '',
      time: '',
      image_url: '',
      category: 'social',
      visibility: 'private',
    });
    setShowForm(true);
    setError(null);
  }

  function openEditForm(event: Event) {
    setEditingEvent(event);
    const eventDate = new Date(event.date);
    setFormData({
      title: event.title,
      description: event.description,
      date: eventDate.toISOString().split('T')[0],
      time: eventDate.toTimeString().slice(0, 5),
      image_url: event.image_url || '',
      category: event.category,
      visibility: event.visibility || 'private',
    });
    setShowForm(true);
    setError(null);
  }

  async function handleSave() {
    if (!formData.title.trim() || !formData.description.trim() || !formData.date) {
      setError('Titulo, descripcion y fecha son obligatorios');
      return;
    }

    setSaving(true);
    setError(null);

    const dateTime = formData.time
      ? `${formData.date}T${formData.time}:00`
      : `${formData.date}T00:00:00`;

    const eventData = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      date: dateTime,
      image_url: formData.image_url.trim() || null,
      category: formData.category,
      visibility: isAdmin ? formData.visibility : 'private',
    };

    if (editingEvent) {
      const { error } = await supabase
        .from('events')
        .update(eventData)
        .eq('id', editingEvent.id);

      if (error) {
        setError('Error al actualizar: ' + error.message);
      } else {
        setShowForm(false);
        fetchEvents();
      }
    } else {
      const { error } = await supabase.from('events').insert([eventData]);

      if (error) {
        setError('Error al crear: ' + error.message);
      } else {
        setShowForm(false);
        fetchEvents();
      }
    }

    setSaving(false);
  }

  async function handleDelete(event: Event) {
    if (!isAdmin) {
      alert('Solo el administrador puede eliminar eventos');
      return;
    }

    if (!confirm(`Estas seguro de eliminar "${event.title}"?`)) return;

    const { error } = await supabase.from('events').delete().eq('id', event.id);

    if (error) {
      alert('Error al eliminar: ' + error.message);
    } else {
      fetchEvents();
    }
  }

  async function toggleVisibility(event: Event) {
    if (!isAdmin) {
      alert('Solo el administrador puede cambiar la visibilidad');
      return;
    }

    const newVisibility = event.visibility === 'public' ? 'private' : 'public';

    const { error } = await supabase
      .from('events')
      .update({ visibility: newVisibility })
      .eq('id', event.id);

    if (error) {
      alert('Error al actualizar: ' + error.message);
    } else {
      fetchEvents();
    }
  }

  function formatDate(dateString: string) {
    return new Date(dateString).toLocaleDateString('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  function formatTime(dateString: string) {
    return new Date(dateString).toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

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
          <h3 className="text-lg font-semibold text-neutral-900">Gestion de Eventos</h3>
          <p className="text-sm text-neutral-500">
            {isAdmin
              ? 'Crea, edita y decide que eventos se muestran en la web'
              : 'Ve los eventos del circulo'}
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={openCreateForm}
            className="flex items-center gap-2 px-4 py-2 bg-amber-700 text-white rounded-lg hover:bg-amber-600 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Nuevo Evento
          </button>
        )}
      </div>

      <div className="grid gap-4">
        {events.map((event) => (
          <div
            key={event.id}
            className={`bg-white rounded-xl shadow-sm overflow-hidden border-l-4 ${
              event.visibility === 'public'
                ? 'border-l-emerald-500'
                : 'border-l-neutral-300'
            }`}
          >
            <div className="flex flex-col md:flex-row">
              {event.image_url && (
                <div className="md:w-48 h-32 md:h-auto flex-shrink-0">
                  <img
                    src={event.image_url}
                    alt={event.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="flex-1 p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className="px-2 py-0.5 bg-neutral-100 text-neutral-600 rounded text-xs font-medium capitalize">
                        {event.category}
                      </span>
                      {event.visibility === 'public' ? (
                        <span className="flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded text-xs font-medium">
                          <Globe className="w-3 h-3" /> Web
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 px-2 py-0.5 bg-neutral-100 text-neutral-600 rounded text-xs font-medium">
                          <Lock className="w-3 h-3" /> Privado
                        </span>
                      )}
                    </div>
                    <h4 className="text-lg font-semibold text-neutral-900 mb-2">
                      {event.title}
                    </h4>
                    <p className="text-neutral-600 text-sm mb-3 line-clamp-2">
                      {event.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-neutral-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {formatDate(event.date)} - {formatTime(event.date)}
                      </span>
                    </div>
                  </div>

                  {isAdmin && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => toggleVisibility(event)}
                        title={
                          event.visibility === 'public'
                            ? 'Hacer privado'
                            : 'Publicar en web'
                        }
                        className={`p-2 rounded-lg transition-colors ${
                          event.visibility === 'public'
                            ? 'text-emerald-600 hover:bg-emerald-50'
                            : 'text-neutral-400 hover:bg-neutral-100'
                        }`}
                      >
                        {event.visibility === 'public' ? (
                          <Globe className="w-5 h-5" />
                        ) : (
                          <Lock className="w-5 h-5" />
                        )}
                      </button>
                      <button
                        onClick={() => openEditForm(event)}
                        className="p-2 text-neutral-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                      >
                        <Pencil className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(event)}
                        className="p-2 text-neutral-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}

        {events.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <p className="text-neutral-500">No hay eventos todavia</p>
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 sticky top-0 bg-white">
              <h3 className="text-lg font-semibold text-neutral-900">
                {editingEvent ? 'Editar Evento' : 'Nuevo Evento'}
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
                  placeholder="Titulo del evento"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Descripcion *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
                  placeholder="Descripcion del evento"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Fecha *
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Hora
                  </label>
                  <input
                    type="time"
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  URL de Imagen
                </label>
                <input
                  type="url"
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  placeholder="https://..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Categoria
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  {categories.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              {isAdmin && (
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Visibilidad
                  </label>
                  <select
                    value={formData.visibility}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        visibility: e.target.value as 'private' | 'public',
                      })
                    }
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="private">Privado (solo dashboard)</option>
                    <option value="public">Publico (visible en web)</option>
                  </select>
                </div>
              )}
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
                {editingEvent ? 'Guardar' : 'Crear'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
