import { useState, FormEvent } from 'react';
import { MapPin, Phone, Mail, Send, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const { error } = await supabase
        .from('contact_messages')
        .insert([formData]);

      if (error) throw error;

      setMessage({
        type: 'success',
        text: '¡Mensaje enviado! Nos pondremos en contacto contigo pronto.',
      });
      setFormData({ name: '', email: '', message: '' });
    } catch (error) {
      console.error('Error sending message:', error);
      setMessage({
        type: 'error',
        text: 'Hubo un error al enviar tu mensaje. Por favor, inténtalo de nuevo.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contacto" className="py-20 bg-white">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Contáctanos
          </h2>
          <div className="w-24 h-1 bg-circulo-gold mx-auto mb-6"></div>
          <p className="text-gray-700 text-lg max-w-2xl mx-auto">
            ¿Tienes alguna pregunta o deseas más información? Estamos aquí para
            ayudarte
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          <div>
            <h3 className="text-2xl font-bold text-gray-900 mb-6">
              Información de Contacto
            </h3>

            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 bg-circulo-gold/10 rounded-lg flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-circulo-gold" />
                </div>
                <div>
                  <h4 className="text-gray-900 font-semibold mb-1">Dirección</h4>
                  <p className="text-gray-600">
                    Plaza de España, 1<br />
                    06800 Mérida, Badajoz
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 bg-circulo-gold/10 rounded-lg flex items-center justify-center">
                  <Phone className="w-6 h-6 text-circulo-gold" />
                </div>
                <div>
                  <h4 className="text-gray-900 font-semibold mb-1">Teléfono</h4>
                  <p className="text-gray-600">+34 924 123 456</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 bg-circulo-gold/10 rounded-lg flex items-center justify-center">
                  <Mail className="w-6 h-6 text-circulo-gold" />
                </div>
                <div>
                  <h4 className="text-gray-900 font-semibold mb-1">Email</h4>
                  <p className="text-gray-600">info@circuloemerense.es</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-2xl font-bold text-gray-900 mb-6">
              Envíanos un Mensaje
            </h3>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-gray-700 mb-2">
                  Nombre
                </label>
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                  disabled={loading}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:border-circulo-gold transition-colors disabled:opacity-50"
                  placeholder="Tu nombre"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  required
                  disabled={loading}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:border-circulo-gold transition-colors disabled:opacity-50"
                  placeholder="tu@email.com"
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-gray-700 mb-2">
                  Mensaje
                </label>
                <textarea
                  id="message"
                  value={formData.message}
                  onChange={(e) =>
                    setFormData({ ...formData, message: e.target.value })
                  }
                  required
                  disabled={loading}
                  rows={5}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:border-circulo-gold transition-colors resize-none disabled:opacity-50"
                  placeholder="Escribe tu mensaje aquí..."
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full px-6 py-4 bg-circulo-gold hover:bg-circulo-green text-black font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center space-x-2"
              >
                <span>{loading ? 'Enviando...' : 'Enviar Mensaje'}</span>
                <Send className="w-5 h-5" />
              </button>

              {message && (
                <div
                  className={`p-4 rounded-lg flex items-center space-x-2 ${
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
                      message.type === 'success'
                        ? 'text-green-600'
                        : 'text-red-600'
                    }
                  >
                    {message.text}
                  </p>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
