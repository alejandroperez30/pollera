'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Users, Clock, FileText, BarChart3, Home, Pill, Package, Menu, X, ShieldCheck, Activity } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { useAuth } from '@/context/AuthContext';

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(false);
  const { logout, currentUser } = useAuth();

  const menuItems = [
    { label: 'Inicio', href: '/', icon: Home },
    { label: 'Personal', href: '/personal', icon: Users },
    { label: 'Asistencia', href: '/asistencia', icon: Clock },
    { label: 'Nómina', href: '/nomina', icon: FileText },
    { label: 'Medicinas', href: '/medicinas', icon: Pill },
    { label: 'Insumos', href: '/insumos', icon: Package },
    { label: 'Reportes', href: '/reportes', icon: BarChart3 },
    { label: 'Gráficas', href: '/graficas', icon: Activity },
    ...(currentUser?.role === 'jefe' ? [{ label: 'Auditoría', href: '/auditoria', icon: ShieldCheck }] : []),
    { label: 'Salir', action: 'logout', icon: X },
  ];

  const handleLinkClick = () => {
    if (isMobile) setIsOpen(false);
  };

  const sidebarContent = (
    <>
      {isMobile ? (
        <div className="p-4 border-b border-sidebar-border flex justify-between items-center">
          <div className="flex items-center gap-3">
            <img 
              src="/granjas_la_caridad_logo.png" 
              alt="Logo" 
              className="w-10 h-10 object-contain rounded-lg bg-white p-0.5"
            />
            <div>
              <h1 className="text-sm font-bold leading-tight">La Caridad C.A.</h1>
              <p className="text-[10px] text-opacity-80">Administración</p>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-primary-burgundy-light rounded-lg">
            <X size={24} />
          </button>
        </div>
      ) : (
        <div className="p-5 border-b border-sidebar-border flex items-center gap-3">
          <img 
            src="/granjas_la_caridad_logo.png" 
            alt="Logo" 
            className="w-10 h-10 object-contain rounded-lg bg-white p-0.5"
          />
          <div>
            <h1 className="text-sm font-extrabold leading-tight text-white">La Caridad C.A.</h1>
            <p className="text-[10px] text-white/70">Administración</p>
          </div>
        </div>
      )}
      <nav className={`flex-1 p-4 ${isMobile ? 'space-y-2' : 'space-y-2'} overflow-y-auto sidebar-nav`}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          if (item.action === 'logout') {
            return (
              <button
                key="logout"
                type="button"
                onClick={() => {
                  logout();
                  router.push('/login');
                  if (isMobile) setIsOpen(false);
                }}
                className="w-full text-left flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-sidebar-foreground hover:bg-primary-burgundy-light hover:text-white"
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </button>
            );
          }

          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href!}
              onClick={handleLinkClick}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground font-semibold'
                  : 'text-sidebar-foreground hover:bg-primary-burgundy-light hover:text-white'
              }`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      {!isMobile && (
        <div className="p-4 border-t border-sidebar-border">
          <p className="text-[10px] text-center text-opacity-70 leading-normal">
            © {new Date().getFullYear()} Granjas La Caridad C.A.
          </p>
        </div>
      )}
    </>
  );

  if (isMobile) {
    return (
      <>
        <button
          onClick={() => setIsOpen(true)}
          className="fixed top-4 left-4 z-40 p-2 bg-primary text-white rounded-lg shadow-lg"
        >
          <Menu size={24} />
        </button>
        {isOpen && (
          <div className="fixed inset-0 z-50">
            <div className="absolute inset-0 bg-black/50" onClick={() => setIsOpen(false)} />
            <aside className="absolute left-0 top-0 h-full w-56 bg-primary text-sidebar-foreground shadow-lg flex flex-col animate-in slide-in-from-left">
              {sidebarContent}
            </aside>
          </div>
        )}
      </>
    );
  }

  return (
    <aside className="fixed left-0 top-0 h-screen w-56 bg-primary text-sidebar-foreground shadow-lg flex flex-col">
      {sidebarContent}
    </aside>
  );
}