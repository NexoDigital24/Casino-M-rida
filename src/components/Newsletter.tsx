import { useState, FormEvent } from 'react';
import { Mail, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const { error } = await supabase
        .from('newsletter_subscriptions')
        .insert([{ email }]);

      if (error) {
        if (error.code === '23505') {
          setMessage({
            type: 'error',
            text: 'Este correo ya está suscrito a nuestro boletín.',
          });
        } else {
          throw error;
        }
      } else {
        setMessage({
          type: 'success',
          text: '¡Gracias por suscribirte! Recibirás noticias sobre nuestros eventos.',
        });
        setEmail('');
      }
    } catch (error) {
      console.error('Error subscribing:', error);
      setMessage({
        type: 'error',
        text: 'Hubo un error al procesar tu suscripción. Por favor, inténtalo de nuevo.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="suscribete" className="py-20 bg-gradient-to-b from-white to-gray-50 relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 left-0 w-96 h-96 bg-circulo-gold rounded-full filter blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-circulo-gold rounded-full filter blur-3xl"></div>
      </div>

      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-circulo-gold/10 rounded-full mb-6">
            <Mail className="w-8 h-8 text-circulo-gold" />
          </div>

          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Mantente Informado
          </h2>
          <div className="w-24 h-1 bg-circulo-gold mx-auto mb-6"></div>
          <p className="text-gray-700 text-lg mb-8">
            Suscríbete a nuestro boletín y recibe información exclusiva sobre
            eventos, actividades y novedades del Círculo Emeritense.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 max-w-xl mx-auto">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Tu correo electrónico"
              required
              disabled={loading}
              className="flex-1 px-6 py-4 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:border-circulo-gold transition-colors disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-4 bg-circulo-gold hover:bg-circulo-green text-black font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {loading ? 'Enviando...' : 'Suscribirme'}
            </button>
          </form>

          {message && (
            <div
              className={`mt-6 p-4 rounded-lg flex items-center justify-center space-x-2 ${
                message.type === 'success'
                  ? 'bg-green-500/10 border border-green-500/50'
                  : 'bg-red-500/10 border border-red-500/50'
              }`}
            >
              {message.type === 'success' && (
                <CheckCircle className="w-5 h-5 text-green-500" />
              )}
              <p
                className={
                  message.type === 'success' ? 'text-green-600' : 'text-red-600'
                }
              >
                {message.text}
              </p>
            </div>
          )}

          <p className="text-gray-500 text-sm mt-6">
            Respetamos tu privacidad. Nunca compartiremos tu información.
          </p>
        </div>
      </div>
    </section>
  );
}
