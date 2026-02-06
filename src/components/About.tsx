import { Users, Award, History } from 'lucide-react';

export default function About() {
  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Sobre Nosotros
          </h2>
          <div className="w-24 h-1 bg-circulo-gold mx-auto mb-6"></div>
          <p className="text-gray-700 text-lg max-w-2xl mx-auto">
            Un legado de tradición, cultura y compañerismo en el corazón de Mérida
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
          <div className="relative max-w-sm mx-auto lg:mx-0">
            <img
              src="/logo_entero.jpg"
              alt="Logo Círculo Emeritense"
              className="rounded-lg shadow-2xl w-full"
            />
            <div className="absolute inset-0 bg-circulo-green/10 rounded-lg"></div>
          </div>

          <div className="space-y-6">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">
              Un Espacio de Distinción
            </h3>
            <p className="text-gray-700 leading-relaxed">
              El Círculo Emeritense es mucho más que un casino social. Es un punto
              de encuentro para aquellos que valoran la tradición, la cultura y el
              compañerismo. Desde nuestra fundación, hemos sido un referente en
              Mérida, ofreciendo a nuestros socios un espacio donde compartir
              experiencias, conocimientos y momentos inolvidables.
            </p>
            <p className="text-gray-700 leading-relaxed">
              Nuestro compromiso es preservar la esencia de los círculos sociales
              tradicionales, adaptándonos a los tiempos modernos sin perder nuestra
              identidad. Aquí encontrarás un ambiente acogedor, actividades
              culturales variadas y la oportunidad de formar parte de una comunidad
              única.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
          <div className="text-center p-6 bg-gray-50 rounded-lg border border-gray-200 hover:border-circulo-gold/50 transition-all duration-300">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-circulo-gold/10 rounded-full mb-4">
              <History className="w-8 h-8 text-circulo-gold" />
            </div>
            <h4 className="text-xl font-bold text-gray-900 mb-2">Tradición</h4>
            <p className="text-gray-600">
              Décadas de historia preservando la cultura social de Mérida
            </p>
          </div>

          <div className="text-center p-6 bg-gray-50 rounded-lg border border-gray-200 hover:border-circulo-gold/50 transition-all duration-300">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-circulo-gold/10 rounded-full mb-4">
              <Users className="w-8 h-8 text-circulo-gold" />
            </div>
            <h4 className="text-xl font-bold text-gray-900 mb-2">Comunidad</h4>
            <p className="text-gray-600">
              Un espacio para conectar con personas que comparten tus valores
            </p>
          </div>

          <div className="text-center p-6 bg-gray-50 rounded-lg border border-gray-200 hover:border-circulo-gold/50 transition-all duration-300">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-circulo-gold/10 rounded-full mb-4">
              <Award className="w-8 h-8 text-circulo-gold" />
            </div>
            <h4 className="text-xl font-bold text-gray-900 mb-2">Excelencia</h4>
            <p className="text-gray-600">
              Eventos y actividades de la más alta calidad para nuestros socios
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
