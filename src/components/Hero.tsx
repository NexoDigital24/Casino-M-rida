import { ArrowDown } from 'lucide-react';

export default function Hero() {
  const scrollToEvents = () => {
    const element = document.getElementById('eventos');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="inicio"
      className="relative h-screen flex items-center justify-center overflow-hidden"
    >
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: 'url(/terraza_casino.png.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/70"></div>
      </div>

      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
        <h2 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-wide animate-fade-in">
          Bienvenido al
          <span className="block text-circulo-gold mt-2">Círculo Emeritense</span>
        </h2>
        <p className="text-xl md:text-2xl text-gray-200 mb-8 leading-relaxed">
          Un espacio donde la tradición se encuentra con la elegancia.
          <span className="block mt-2">
            Únete a nuestra comunidad y vive experiencias únicas.
          </span>
        </p>
        <button
          onClick={scrollToEvents}
          className="inline-flex items-center space-x-2 bg-circulo-gold hover:bg-circulo-green text-black px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 transform hover:scale-105 shadow-xl"
        >
          <span>Descubre Nuestros Eventos</span>
          <ArrowDown className="w-5 h-5" />
        </button>
      </div>

      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <ArrowDown className="w-8 h-8 text-circulo-gold" />
      </div>
    </section>
  );
}
