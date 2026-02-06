import { useState, useEffect } from 'react';
import { Menu, X, UserCircle, LayoutDashboard } from 'lucide-react';

interface HeaderProps {
  onLoginClick: () => void;
  onPanelClick: () => void;
  isLoggedIn: boolean;
}

export default function Header({ onLoginClick, onPanelClick, isLoggedIn }: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-black/95 backdrop-blur-sm shadow-lg' : 'bg-transparent'
      }`}
    >
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex items-center justify-between h-24">
          <button
            onClick={() => scrollToSection('inicio')}
            className="group"
          >
            <img
              src="/logo_sin_fondo.png"
              alt="Círculo Emeritense Logo"
              className="w-20 h-20 object-contain group-hover:scale-105 transition-transform"
            />
          </button>

          <nav className="hidden md:flex items-center justify-center space-x-10 flex-1">
            <button
              onClick={() => scrollToSection('inicio')}
              className="text-white hover:text-circulo-gold transition-colors font-medium text-lg"
            >
              Inicio
            </button>
            <button
              onClick={() => scrollToSection('eventos')}
              className="text-white hover:text-circulo-gold transition-colors font-medium text-lg"
            >
              Eventos
            </button>
            <button
              onClick={() => scrollToSection('suscribete')}
              className="text-white hover:text-circulo-gold transition-colors font-medium text-lg"
            >
              Suscríbete
            </button>
            <button
              onClick={() => scrollToSection('contacto')}
              className="text-white hover:text-circulo-gold transition-colors font-medium text-lg"
            >
              Contacto
            </button>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {isLoggedIn ? (
              <button
                onClick={onPanelClick}
                className="flex items-center gap-2 px-6 py-2 bg-circulo-gold text-white rounded-full hover:bg-opacity-90 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <LayoutDashboard className="w-5 h-5" />
                Mi Panel
              </button>
            ) : (
              <button
                onClick={onLoginClick}
                className="flex items-center gap-2 px-6 py-2 bg-circulo-gold text-white rounded-full hover:bg-opacity-90 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <UserCircle className="w-5 h-5" />
                Acceso Socios
              </button>
            )}
          </div>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden text-white hover:text-circulo-gold transition-colors"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="md:hidden bg-black/98 backdrop-blur-sm border-t border-circulo-gold/20">
          <nav className="container mx-auto px-4 py-6 flex flex-col space-y-4">
            <button
              onClick={() => scrollToSection('inicio')}
              className="text-white hover:text-circulo-gold transition-colors font-medium text-lg py-2"
            >
              Inicio
            </button>
            <button
              onClick={() => scrollToSection('eventos')}
              className="text-white hover:text-circulo-gold transition-colors font-medium text-lg py-2"
            >
              Eventos
            </button>
            <button
              onClick={() => scrollToSection('suscribete')}
              className="text-white hover:text-circulo-gold transition-colors font-medium text-lg py-2"
            >
              Suscríbete
            </button>
            <button
              onClick={() => scrollToSection('contacto')}
              className="text-white hover:text-circulo-gold transition-colors font-medium text-lg py-2"
            >
              Contacto
            </button>
            {isLoggedIn ? (
              <button
                onClick={() => {
                  onPanelClick();
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-circulo-gold text-white rounded-full hover:bg-opacity-90 transition-colors font-semibold mt-4"
              >
                <LayoutDashboard className="w-5 h-5" />
                Mi Panel
              </button>
            ) : (
              <button
                onClick={() => {
                  onLoginClick();
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-circulo-gold text-white rounded-full hover:bg-opacity-90 transition-colors font-semibold mt-4"
              >
                <UserCircle className="w-5 h-5" />
                Acceso Socios
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
