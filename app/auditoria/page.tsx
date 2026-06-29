'use client';

import React, { useState, useMemo } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { MainLayout } from '@/components/MainLayout';
import { useAdmin } from '@/context/AdminContext';
import { useAuth } from '@/context/AuthContext';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ShieldCheck, Printer, Search, ShieldOff } from 'lucide-react';
import Link from 'next/link';

const accionBadge = (accion: string) => {
  switch (accion) {
    case 'Creación':
      return 'bg-status-success/20 text-status-success';
    case 'Edición':
      return 'bg-status-warning/20 text-status-warning';
    case 'Eliminación':
      return 'bg-status-error/20 text-status-error';
    default:
      return 'bg-neutral-light-gray text-neutral-dark';
  }
};

export default function AuditoriaPage() {
  const { currentUser } = useAuth();
  const { auditLogs } = useAdmin();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLogs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return auditLogs;
    return auditLogs.filter(
      (log) =>
        log.autor.toLowerCase().includes(q) ||
        log.accion.toLowerCase().includes(q) ||
        log.modulo.toLowerCase().includes(q) ||
        log.detalles.toLowerCase().includes(q) ||
        log.fecha.includes(q)
    );
  }, [auditLogs, searchTerm]);

  // Access denied for non-jefe users
  if (currentUser?.role !== 'jefe') {
    return (
      <div className="flex">
        <Sidebar />
        <MainLayout>
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
            <div className="w-24 h-24 bg-status-error/10 rounded-full flex items-center justify-center">
              <ShieldOff size={48} className="text-status-error" />
            </div>
            <h1 className="text-3xl font-bold text-neutral-dark">Acceso Denegado</h1>
            <p className="text-neutral-medium-gray max-w-md">
              No tienes permisos para acceder al módulo de auditoría. Esta sección está restringida al rol de <strong>Jefe</strong>.
            </p>
            <Link href="/">
              <Button className="bg-primary hover:bg-primary/90 text-white">Volver al Inicio</Button>
            </Link>
          </div>
        </MainLayout>
      </div>
    );
  }

  return (
    <div className="flex">
      <Sidebar />
      <MainLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="no-print flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-neutral-dark flex items-center gap-3">
                <ShieldCheck size={28} className="text-primary" />
                Registro de Auditoría
              </h1>
              <p className="text-neutral-medium-gray mt-1">
                Historial de todas las acciones realizadas en el sistema. Estos registros no pueden ser editados ni eliminados.
              </p>
            </div>
            <Button
              onClick={() => window.print()}
              className="no-print bg-primary hover:bg-primary/90 text-white gap-2"
            >
              <Printer size={18} />
              Imprimir Reporte
            </Button>
          </div>

          {/* Search */}
          <div className="no-print relative max-w-xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-medium-gray" size={18} />
            <Input
              type="text"
              placeholder="Buscar por autor, acción, módulo o detalle..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Stats */}
          <div className="no-print grid grid-cols-1 sm:grid-cols-4 gap-3">
            <Card className="p-4 text-center border-l-4 border-l-primary">
              <p className="text-neutral-medium-gray text-xs font-medium">Total Registros</p>
              <p className="text-2xl font-bold text-primary mt-1">{auditLogs.length}</p>
            </Card>
            <Card className="p-4 text-center border-l-4 border-l-status-success">
              <p className="text-neutral-medium-gray text-xs font-medium">Creaciones</p>
              <p className="text-2xl font-bold text-status-success mt-1">
                {auditLogs.filter((l) => l.accion === 'Creación').length}
              </p>
            </Card>
            <Card className="p-4 text-center border-l-4 border-l-status-warning">
              <p className="text-neutral-medium-gray text-xs font-medium">Ediciones</p>
              <p className="text-2xl font-bold text-status-warning mt-1">
                {auditLogs.filter((l) => l.accion === 'Edición').length}
              </p>
            </Card>
            <Card className="p-4 text-center border-l-4 border-l-status-error">
              <p className="text-neutral-medium-gray text-xs font-medium">Eliminaciones</p>
              <p className="text-2xl font-bold text-status-error mt-1">
                {auditLogs.filter((l) => l.accion === 'Eliminación').length}
              </p>
            </Card>
          </div>

          {/* Print-only Header */}
          <div className="print-header hidden">
            <div className="flex items-center gap-3">
              <img
                src="/granjas_la_caridad_logo.png"
                alt="Logo"
                className="w-12 h-12 object-contain"
              />
              <div>
                <h1>Registro de Auditoría</h1>
                <div className="text-xs font-bold text-[#5C2E2E]">Granjas La Caridad C.A.</div>
              </div>
            </div>
            <div className="print-meta">
              <div>Generado: {new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
              <div>Total: {auditLogs.length} registros | Creaciones: {auditLogs.filter(l => l.accion === 'Creación').length} | Ediciones: {auditLogs.filter(l => l.accion === 'Edición').length} | Eliminaciones: {auditLogs.filter(l => l.accion === 'Eliminación').length}</div>
            </div>
          </div>

          {/* Table */}
          <Card className="overflow-hidden audit-table-card">
            <div className="overflow-x-auto">
              <table className="w-full table-responsive" id="audit-table">
                <thead className="bg-primary text-white">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-sm">Fecha</th>
                    <th className="px-4 py-3 text-left font-semibold text-sm">Autor</th>
                    <th className="px-4 py-3 text-left font-semibold text-sm">Acción</th>
                    <th className="px-4 py-3 text-left font-semibold text-sm">Módulo Afectado</th>
                    <th className="px-4 py-3 text-left font-semibold text-sm">Detalles</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-neutral-light-gray transition-colors">
                      <td className="px-4 py-3 text-sm text-neutral-medium-gray whitespace-nowrap font-mono" data-label="Fecha">
                        {log.fecha}
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-neutral-dark" data-label="Autor">
                        {log.autor}
                      </td>
                      <td className="px-4 py-3" data-label="Acción">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${accionBadge(log.accion)}`}>
                          {log.accion}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-neutral-dark" data-label="Módulo">
                        {log.modulo}
                      </td>
                      <td className="px-4 py-3 text-sm text-neutral-medium-gray max-w-xs truncate" data-label="Detalles" title={log.detalles}>
                        {log.detalles}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredLogs.length === 0 && (
                <div className="text-center py-16">
                  <ShieldCheck size={48} className="mx-auto text-neutral-medium-gray mb-4 opacity-40" />
                  <p className="text-neutral-medium-gray text-lg font-medium">
                    {searchTerm ? 'No hay registros que coincidan con la búsqueda' : 'No hay registros de auditoría aún'}
                  </p>
                  <p className="text-neutral-medium-gray text-sm mt-1">
                    Las acciones realizadas en los módulos del sistema aparecerán aquí automáticamente.
                  </p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </MainLayout>
    </div>
  );
}
