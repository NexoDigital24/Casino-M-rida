import { Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-gradient-to-b from-gray-50 to-white border-t border-gray-200">
      <div className="container mx-auto px-4 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <img
                src="/logo_sin_fondo.png"
                alt="Círculo Emeritense Logo"
                className="w-12 h-12 object-contain"
              />
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  Círculo Emeritense
                </h3>
              </div>
            </div>
            <p className="text-gray-600 text-sm leading-relaxed">
              Un espacio de tradición, cultura y compañerismo en el corazón de
              Mérida.
            </p>
          </div>

          <div>
            <h4 className="text-gray-900 font-semibold mb-4">Enlaces Rápidos</h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => scrollToSection('inicio')}
                  className="text-gray-600 hover:text-circulo-gold transition-colors text-sm"
                >
                  Inicio
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection('eventos')}
                  className="text-gray-600 hover:text-circulo-gold transition-colors text-sm"
                >
                  Eventos
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection('suscribete')}
                  className="text-gray-600 hover:text-circulo-gold transition-colors text-sm"
                >
                  Suscríbete
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection('contacto')}
                  className="text-gray-600 hover:text-circulo-gold transition-colors text-sm"
                >
                  Contacto
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-gray-900 font-semibold mb-4">Contacto</h4>
            <ul className="space-y-3">
              <li className="flex items-center space-x-2 text-sm text-gray-600">
                <MapPin className="w-4 h-4 text-circulo-gold flex-shrink-0" />
                <span>Plaza de España, 1<br />06800 Mérida</span>
              </li>
              <li className="flex items-center space-x-2 text-sm text-gray-600">
                <Phone className="w-4 h-4 text-circulo-gold flex-shrink-0" />
                <span>+34 924 123 456</span>
              </li>
              <li className="flex items-center space-x-2 text-sm text-gray-600">
                <Mail className="w-4 h-4 text-circulo-gold flex-shrink-0" />
                <span>info@circuloemerense.es</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-200 pt-8 text-center">
          <p className="text-gray-500 text-sm">
            {new Date().getFullYear()} Círculo Emeritense. Todos los derechos
            reservados.
          </p>
          <p className="text-gray-400 text-xs mt-2">
            Casino social y cultural, no relacionado con juegos de azar online.
          </p>
          <p className="text-gray-500 text-sm mt-3">
            Desarrollado por{' '}
            <a
              href="https://radicalxperience.es"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:text-blue-600 transition-colors duration-300 font-semibold text-base"
            >
              RadicalXperience
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
