import { useState } from 'react';
import {
  LayoutDashboard,
  Megaphone,
  Calendar,
  Users,
  LogOut,
  Home,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import MembersManager from './MembersManager';
import DashboardAnnouncements from './DashboardAnnouncements';
import DashboardEvents from './DashboardEvents';

interface DashboardProps {
  onBack: () => void;
}

type Tab = 'overview' | 'announcements' | 'events' | 'members';

export default function Dashboard({ onBack }: DashboardProps) {
  const { role, isAdmin, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSignOut = () => {
    logout();
    onBack();
  };

  const roleLabel = isAdmin ? 'Administrador' : 'Socio';

  const navItems = [
    { id: 'overview' as Tab, label: 'Panel', icon: LayoutDashboard },
    { id: 'announcements' as Tab, label: 'Anuncios', icon: Megaphone },
    { id: 'events' as Tab, label: 'Eventos', icon: Calendar },
    ...(isAdmin ? [{ id: 'members' as Tab, label: 'Socios', icon: Users }] : []),
  ];

  return (
    <div className="min-h-screen bg-neutral-100 flex">
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-neutral-900 transform transition-transform duration-300 lg:translate-x-0 lg:static ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-neutral-800">
            <div className="flex items-center gap-3">
              <img
                src="/logo_sin_fondo.png"
                alt="Logo"
                className="w-12 h-12 object-contain"
              />
              <div>
                <h1 className="text-white font-semibold">Circulo Emeritense</h1>
                <p className="text-neutral-500 text-xs">{roleLabel}</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 p-4 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === item.id
                    ? 'bg-amber-700 text-white'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-neutral-800 space-y-2">
            <button
              onClick={onBack}
              className="w-full flex items-center gap-3 px-4 py-3 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors"
            >
              <Home className="w-5 h-5" />
              <span className="font-medium">Volver a Inicio</span>
            </button>
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:text-red-300 hover:bg-neutral-800 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Cerrar Sesion</span>
            </button>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex-1 flex flex-col min-h-screen">
        <header className="bg-white shadow-sm sticky top-0 z-30">
          <div className="flex items-center justify-between px-4 lg:px-8 py-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden text-neutral-600 hover:text-neutral-900"
              >
                <Menu className="w-6 h-6" />
              </button>
              <h2 className="text-xl font-semibold text-neutral-900">
                {navItems.find((item) => item.id === activeTab)?.label}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-neutral-500 hidden sm:block">
                {role === 'admin' ? 'Admin' : 'Socio'}
              </span>
              <div className="w-8 h-8 bg-amber-700 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-medium">
                  {role === 'admin' ? 'A' : 'S'}
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8">
          {activeTab === 'overview' && <OverviewPanel isAdmin={isAdmin} />}
          {activeTab === 'announcements' && <DashboardAnnouncements />}
          {activeTab === 'events' && <DashboardEvents />}
          {activeTab === 'members' && isAdmin && <MembersManager />}
        </main>
      </div>
    </div>
  );
}

function OverviewPanel({ isAdmin }: { isAdmin: boolean }) {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Anuncios"
          value="--"
          description="Total de anuncios"
          icon={Megaphone}
          color="bg-amber-600"
        />
        <StatCard
          title="Eventos"
          value="--"
          description="Proximos eventos"
          icon={Calendar}
          color="bg-emerald-600"
        />
        {isAdmin && (
          <>
            <StatCard
              title="Socios"
              value="--"
              description="Socios activos"
              icon={Users}
              color="bg-blue-600"
            />
            <StatCard
              title="Pendientes"
              value="--"
              description="Por aprobar"
              icon={LayoutDashboard}
              color="bg-orange-600"
            />
          </>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-neutral-900 mb-4">
          Bienvenido al Panel de {isAdmin ? 'Administracion' : 'Socios'}
        </h3>
        <p className="text-neutral-600">
          {isAdmin
            ? 'Desde aqui puedes gestionar anuncios, eventos y socios del Circulo Emeritense. Utiliza el menu lateral para navegar entre las diferentes secciones.'
            : 'Desde aqui puedes ver los anuncios privados del circulo, crear tus propios anuncios y proponer eventos. Utiliza el menu lateral para navegar.'}
        </p>
      </div>
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string;
  description: string;
  icon: React.ElementType;
  color: string;
}

function StatCard({ title, value, description, icon: Icon, color }: StatCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-neutral-500">{title}</p>
          <p className="text-3xl font-bold text-neutral-900 mt-1">{value}</p>
          <p className="text-xs text-neutral-400 mt-1">{description}</p>
        </div>
        <div className={`${color} p-3 rounded-lg`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );
}
