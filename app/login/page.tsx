'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Eye, EyeOff, Lock, User, AlertCircle, Loader2, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login, currentUser } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (currentUser) {
      router.push('/');
    }
  }, [currentUser, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!username.trim() || !password) {
      setError('Por favor completa todos los campos.');
      return;
    }

    setIsLoading(true);
    
    // Simulate a brief premium loading transition (600ms)
    setTimeout(() => {
      const success = login(username.trim(), password);
      if (!success) {
        setError('Usuario o contraseña incorrectos.');
        setIsLoading(false);
      }
    }, 600);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 min-h-screen bg-neutral-cream font-sans">
      {/* Panel Izquierdo: Visual & Branding (Oculto en móvil) */}
      <div 
        className="lg:col-span-5 hidden lg:flex flex-col justify-between p-12 text-white relative overflow-hidden bg-gradient-to-br from-[#5C2E2E] to-[#2D5016]"
      >
        {/* Decoración geométrica de fondo */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-12 translate-x-12 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-black/20 rounded-full blur-3xl translate-y-12 -translate-x-12 pointer-events-none" />

        {/* Logo/Marca superior */}
        <div className="flex items-center gap-4 relative z-10">
          <img 
            src="/granjas_la_caridad_logo.png" 
            alt="Granjas La Caridad Logo" 
            className="w-16 h-16 object-contain rounded-xl bg-white p-1"
          />
          <div>
            <span className="text-xl font-extrabold tracking-wider uppercase text-white block">Granjas</span>
            <span className="text-sm block opacity-90 font-bold -mt-1 text-white">La Caridad C.A.</span>
          </div>
        </div>

        {/* Mensaje principal */}
        <div className="space-y-6 relative z-10 my-auto">
          <h1 className="text-4xl xl:text-5xl font-extrabold leading-tight tracking-tight text-balance">
            Control total de tu producción avícola
          </h1>
          <p className="text-white/80 text-base max-w-md leading-relaxed">
            Plataforma centralizada para la administración de personal, asistencia diaria, liquidación de nóminas e inventario general de medicamentos e insumos.
          </p>

          {/* Tarjeta con efecto Glassmorphism */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-2xl space-y-4 max-w-sm">
            <div className="flex items-center gap-3">
              <ShieldCheck size={20} className="text-white" />
              <h3 className="font-bold text-sm tracking-wide">Acceso Seguro & Roles</h3>
            </div>
            <p className="text-xs text-white/70 leading-relaxed">
              Módulos protegidos según su perfil de usuario para resguardar la confidencialidad y asegurar la auditoría de cada transacción.
            </p>
          </div>
        </div>

        {/* Footer izquierdo */}
        <div className="relative z-10 text-xs text-white/50">
          © {new Date().getFullYear()} Granjas La Caridad C.A. Todos los derechos reservados.
        </div>
      </div>

      {/* Panel Derecho: Formulario de Login */}
      <div className="lg:col-span-7 flex flex-col justify-center items-center p-6 sm:p-12 md:p-20 bg-[#F5F1E8]">
        <div className="w-full max-w-md space-y-8 bg-white p-8 sm:p-10 rounded-3xl shadow-xl border border-neutral-light-gray transition-all">
          <div className="space-y-2">
            <h2 className="text-3xl font-extrabold text-neutral-dark tracking-tight">Iniciar sesión</h2>
            <p className="text-sm text-neutral-medium-gray">
              Accede a la plataforma para gestionar tus operaciones diarias.
            </p>
          </div>

          {/* Formulario */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-status-error/10 border border-status-error/20 text-status-error p-3.5 rounded-xl flex items-center gap-2.5 text-sm animate-shake">
                <AlertCircle size={18} className="shrink-0" />
                <span className="font-medium">{error}</span>
              </div>
            )}

            {/* Input de Usuario */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-dark uppercase tracking-wider">Usuario</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-medium-gray">
                  <User size={18} />
                </span>
                <Input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Ingrese su usuario"
                  disabled={isLoading}
                  className="pl-11 pr-4 h-11 bg-[#F5F1E8]/40 border-neutral-light-gray focus-visible:ring-2 focus-visible:ring-[#5C2E2E] focus-visible:border-transparent rounded-xl transition-all"
                />
              </div>
            </div>

            {/* Input de Contraseña */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-dark uppercase tracking-wider">Contraseña</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-medium-gray">
                  <Lock size={18} />
                </span>
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingrese su contraseña"
                  disabled={isLoading}
                  className="pl-11 pr-11 h-11 bg-[#F5F1E8]/40 border-neutral-light-gray focus-visible:ring-2 focus-visible:ring-[#5C2E2E] focus-visible:border-transparent rounded-xl transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-medium-gray hover:text-neutral-dark transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Botón Ingresar */}
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 bg-[#5C2E2E] hover:bg-[#8B4545] text-white font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2 mt-2"
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>Verificando credenciales...</span>
                </>
              ) : (
                <span>Ingresar al Sistema</span>
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
