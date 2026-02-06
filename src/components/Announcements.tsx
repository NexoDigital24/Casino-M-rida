import { useState, useEffect } from 'react';
import { Megaphone } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Announcement {
  id: string;
  title: string;
  content: string;
  created_at: string;
}

export default function Announcements() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .eq('visibility', 'public')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(3);

      if (error) throw error;
      setAnnouncements(data || []);
    } catch (error) {
      console.error('Error fetching announcements:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return null;
  }

  if (announcements.length === 0) {
    return null;
  }

  return (
    <section className="py-20 bg-gradient-to-b from-gray-900 to-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Megaphone className="w-10 h-10 text-circulo-gold" />
            <h2 className="text-4xl font-bold text-white">Anuncios</h2>
          </div>
          <p className="text-xl text-gray-400">
            Ultimas novedades del Circulo Emeritense
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {announcements.map((announcement) => (
            <div
              key={announcement.id}
              className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg p-6 border border-circulo-gold/20 hover:border-circulo-gold/50 transition-all duration-300 hover:shadow-xl hover:shadow-circulo-gold/10"
            >
              <div className="flex items-start gap-3 mb-4">
                <div className="p-2 bg-circulo-gold/10 rounded-lg">
                  <Megaphone className="w-5 h-5 text-circulo-gold" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-2">
                    {announcement.title}
                  </h3>
                  <p className="text-sm text-gray-400 mb-3">
                    {new Date(announcement.created_at).toLocaleDateString('es-ES', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>
              <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
                {announcement.content}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
