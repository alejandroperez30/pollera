'use client';

import React, { useState, useMemo, useRef, useCallback } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { MainLayout } from '@/components/MainLayout';
import { useAdmin } from '@/context/AdminContext';
import { useAuth } from '@/context/AuthContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import {
  TrendingUp, Users, Package, Pill, DollarSign, AlertTriangle,
  Calendar, Printer, Activity, Download,
} from 'lucide-react';

type TimeFilter = '7d' | '30d' | '90d' | 'all';

const TIME_LABELS: Record<TimeFilter, string> = {
  '7d': 'Últimos 7 días',
  '30d': 'Último mes',
  '90d': 'Último trimestre',
  'all': 'Todo el historial',
};

const DONUT_COLORS = ['#5C2E2E', '#2D5016', '#0052CC', '#FF9800', '#4CAF50', '#9C27B0'];

function getDateThreshold(filter: TimeFilter): Date | null {
  if (filter === 'all') return null;
  const now = new Date();
  const days = filter === '7d' ? 7 : filter === '30d' ? 30 : 90;
  now.setDate(now.getDate() - days);
  now.setHours(0, 0, 0, 0);
  return now;
}

/**
 * Opens a clean print window containing only the chart content.
 * Filters out Lucide icon SVGs and keeps only the Recharts chart SVG.
 */
function printChart(ref: React.RefObject<HTMLDivElement | null>, title: string) {
  const el = ref.current;
  if (!el) return;

  const printWin = window.open('', '_blank', 'width=900,height=700');
  if (!printWin) return;

  // Clone the element
  const clone = el.cloneNode(true) as HTMLElement;

  // Remove print buttons
  clone.querySelectorAll('[data-no-print]').forEach(b => b.remove());

  // Remove all Lucide icon SVGs (they are standalone, NOT inside .recharts-wrapper)
  clone.querySelectorAll('svg:not(.recharts-surface)').forEach(svg => {
    // Keep SVGs that are inside a recharts wrapper (they are the chart)
    if (!svg.closest('.recharts-wrapper')) {
      svg.remove();
    }
  });

  // Extract subtitle text (the <p> tag with description)
  const subtitleEl = clone.querySelector('p');
  const subtitle = subtitleEl?.textContent || '';

  // Remove the title/subtitle elements from the clone to avoid duplication
  clone.querySelectorAll('h2, h2 + p').forEach(el => el.remove());
  // Also remove any leftover empty flex containers from the title row
  clone.querySelectorAll('div:empty').forEach(el => el.remove());

  const fecha = new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });

  printWin.document.write(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>${title} - Granjas La Caridad C.A.</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 32px; background: #fff; color: #333; }
    .header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 24px; border-bottom: 3px solid #5C2E2E; padding-bottom: 12px; }
    .header h1 { font-size: 20px; color: #5C2E2E; font-weight: 800; }
    .header .meta { text-align: right; font-size: 10px; color: #888; line-height: 1.6; }
    .subtitle { font-size: 12px; color: #666; margin-bottom: 20px; }
    .chart-container { width: 100%; margin: 0 auto; }
    /* Only scale recharts SVGs, not icon SVGs */
    .chart-container .recharts-wrapper { width: 100% !important; }
    .chart-container .recharts-surface { width: 100% !important; height: auto !important; }
    @media print {
      body { padding: 16px; }
      @page { margin: 15mm 10mm; size: A4 portrait; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>${title}</h1>
    <div class="meta">
      <div>Granjas La Caridad C.A.</div>
      <div>Generado el ${fecha}</div>
    </div>
  </div>
  ${subtitle ? `<p class="subtitle">${subtitle}</p>` : ''}
  <div class="chart-container">${clone.innerHTML}</div>
  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); window.close(); }, 400);
    };
  </script>
</body>
</html>`);
  printWin.document.close();
}

/** Small print icon button for chart cards */
function ChartPrintButton({ chartRef, title }: { chartRef: React.RefObject<HTMLDivElement | null>; title: string }) {
  return (
    <button
      data-no-print
      onClick={() => printChart(chartRef, title)}
      className="no-print ml-auto p-2 rounded-lg hover:bg-neutral-light-gray/50 text-neutral-medium-gray hover:text-primary transition-colors"
      title={`Imprimir: ${title}`}
    >
      <Download size={16} />
    </button>
  );
}

export default function GraficasPage() {
  const { currentUser } = useAuth();
  const {
    workers, attendance, payroll,
    medicamentos, usosMedicamentos,
    insumos, usosInsumos,
  } = useAdmin();

  const [timeFilter, setTimeFilter] = useState<TimeFilter>('30d');
  const threshold = useMemo(() => getDateThreshold(timeFilter), [timeFilter]);
  const isJefe = currentUser?.role === 'jefe';

  // Chart refs for individual printing
  const refAttendance = useRef<HTMLDivElement>(null);
  const refResources = useRef<HTMLDivElement>(null);
  const refStock = useRef<HTMLDivElement>(null);
  const refPayroll = useRef<HTMLDivElement>(null);

  // --- Helper: filter by date ---
  const inRange = useCallback((dateStr: string) => {
    if (!threshold) return true;
    const d = new Date(dateStr);
    return d >= threshold;
  }, [threshold]);

  // ========== KPIs ==========
  const filteredAttendance = useMemo(() => attendance.filter(a => inRange(a.fecha)), [attendance, inRange]);
  const presentCount = filteredAttendance.filter(a => a.estado === 'Presente').length;
  const absentCount = filteredAttendance.filter(a => a.estado === 'Ausente').length;
  const attendanceRate = filteredAttendance.length > 0
    ? Math.round((presentCount / filteredAttendance.length) * 100)
    : 0;

  const lowStockMedicinas = medicamentos.filter(m => m.cantidadActual <= m.cantidadInicial * 0.2).length;
  const lowStockInsumos = insumos.filter(i => i.cantidadActual <= i.cantidadInicial * 0.2).length;
  const totalLowStock = lowStockMedicinas + lowStockInsumos;

  // ========== 1. Tendencia de Asistencia Semanal ==========
  const weeklyAttendance = useMemo(() => {
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const dayStats: Record<string, { total: number; presente: number }> = {};
    days.forEach(d => { dayStats[d] = { total: 0, presente: 0 }; });

    filteredAttendance.forEach(a => {
      const dayName = days[new Date(a.fecha + 'T12:00:00').getDay()];
      dayStats[dayName].total++;
      if (a.estado === 'Presente') dayStats[dayName].presente++;
    });

    return days.map(d => ({
      dia: d.substring(0, 3),
      tasa: dayStats[d].total > 0 ? Math.round((dayStats[d].presente / dayStats[d].total) * 100) : 0,
      presentes: dayStats[d].presente,
      total: dayStats[d].total,
    }));
  }, [filteredAttendance]);

  // ========== 2. Niveles de Stock (Barras Horizontales) ==========
  const stockLevels = useMemo(() => {
    const medItems = medicamentos.slice(0, 6).map(m => ({
      nombre: m.nombre.length > 18 ? m.nombre.substring(0, 18) + '…' : m.nombre,
      actual: m.cantidadActual,
      inicial: m.cantidadInicial,
      porcentaje: Math.round((m.cantidadActual / (m.cantidadInicial || 1)) * 100),
      tipo: 'Medicina' as const,
    }));
    const insItems = insumos.slice(0, 6).map(i => ({
      nombre: i.nombre.length > 18 ? i.nombre.substring(0, 18) + '…' : i.nombre,
      actual: i.cantidadActual,
      inicial: i.cantidadInicial,
      porcentaje: Math.round((i.cantidadActual / (i.cantidadInicial || 1)) * 100),
      tipo: 'Insumo' as const,
    }));
    return [...medItems, ...insItems].sort((a, b) => a.porcentaje - b.porcentaje);
  }, [medicamentos, insumos]);

  // ========== 3. Uso de Recursos (Donut) ==========
  const resourceUsage = useMemo(() => {
    const catUsage: Record<string, number> = {};

    usosMedicamentos.filter(u => inRange(u.fecha)).forEach(u => {
      const med = medicamentos.find(m => m.id === u.medicinaId);
      const cat = med?.categoria || 'Otro';
      catUsage[cat] = (catUsage[cat] || 0) + u.cantidad;
    });

    usosInsumos.filter(u => inRange(u.fecha)).forEach(u => {
      const ins = insumos.find(i => i.id === u.insumoId);
      const cat = ins?.categoria || 'Otro';
      catUsage[cat] = (catUsage[cat] || 0) + u.cantidad;
    });

    return Object.entries(catUsage)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [usosMedicamentos, usosInsumos, medicamentos, insumos, inRange]);

  // ========== 4. Histórico de Nómina (Solo Jefe) ==========
  const payrollHistory = useMemo(() => {
    if (!isJefe) return [];

    const monthMap: Record<string, { salario: number; bonificacion: number; descuentos: number }> = {};

    payroll.forEach(p => {
      const key = `${p.mes}/${p.año}`;
      if (!monthMap[key]) monthMap[key] = { salario: 0, bonificacion: 0, descuentos: 0 };
      monthMap[key].salario += p.salarioNeto;
      monthMap[key].bonificacion += p.bonificacion;
      monthMap[key].descuentos += p.descuentos;
    });

    return Object.entries(monthMap)
      .map(([periodo, data]) => ({ periodo, ...data }))
      .sort((a, b) => {
        const [mA, yA] = a.periodo.split('/');
        const [mB, yB] = b.periodo.split('/');
        return Number(yA) - Number(yB) || Number(mA) - Number(mB);
      })
      .slice(-12);
  }, [payroll, isJefe]);

  // ========== Custom Tooltip ==========
  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-white shadow-xl border border-neutral-light-gray rounded-xl p-3 text-sm">
        <p className="font-bold text-neutral-dark mb-1">{label}</p>
        {payload.map((entry, i) => (
          <p key={i} style={{ color: entry.color }} className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: entry.color }} />
            {entry.name}: <strong>{entry.value.toLocaleString()}</strong>
          </p>
        ))}
      </div>
    );
  };

  return (
    <div className="flex">
      <Sidebar />
      <MainLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="no-print flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-neutral-dark flex items-center gap-3">
                <Activity size={28} className="text-primary" />
                Panel de Gráficas
              </h1>
              <p className="text-neutral-medium-gray mt-1">
                Indicadores de rendimiento y análisis visual del sistema. Usa el botón <Download size={13} className="inline -mt-0.5" /> en cada gráfica para imprimirla individualmente.
              </p>
            </div>
          </div>

          {/* Time Filter */}
          <div className="no-print flex flex-wrap gap-2">
            {(Object.keys(TIME_LABELS) as TimeFilter[]).map(key => (
              <button
                key={key}
                onClick={() => setTimeFilter(key)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  timeFilter === key
                    ? 'bg-primary text-white shadow-md'
                    : 'bg-white border border-neutral-light-gray text-neutral-dark hover:bg-neutral-light-gray/50'
                }`}
              >
                <Calendar size={14} className="inline mr-1.5 -mt-0.5" />
                {TIME_LABELS[key]}
              </button>
            ))}
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-5 border-l-4 border-l-secondary-green">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-neutral-medium-gray text-xs font-semibold uppercase tracking-wider">Tasa de Asistencia</p>
                  <p className="text-3xl font-extrabold text-secondary-green mt-1">{attendanceRate}%</p>
                  <p className="text-[11px] text-neutral-medium-gray mt-0.5">{presentCount} presentes de {filteredAttendance.length}</p>
                </div>
                <div className="p-2.5 bg-secondary-green/10 rounded-xl"><TrendingUp size={22} className="text-secondary-green" /></div>
              </div>
            </Card>
            <Card className="p-5 border-l-4 border-l-status-error">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-neutral-medium-gray text-xs font-semibold uppercase tracking-wider">Ausencias</p>
                  <p className="text-3xl font-extrabold text-status-error mt-1">{absentCount}</p>
                  <p className="text-[11px] text-neutral-medium-gray mt-0.5">en el período seleccionado</p>
                </div>
                <div className="p-2.5 bg-status-error/10 rounded-xl"><Users size={22} className="text-status-error" /></div>
              </div>
            </Card>
            <Card className={`p-5 border-l-4 ${totalLowStock > 0 ? 'border-l-status-warning' : 'border-l-secondary-green'}`}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-neutral-medium-gray text-xs font-semibold uppercase tracking-wider">Stock Bajo</p>
                  <p className={`text-3xl font-extrabold mt-1 ${totalLowStock > 0 ? 'text-status-warning' : 'text-secondary-green'}`}>{totalLowStock}</p>
                  <p className="text-[11px] text-neutral-medium-gray mt-0.5">{lowStockMedicinas} medicinas · {lowStockInsumos} insumos</p>
                </div>
                <div className={`p-2.5 rounded-xl ${totalLowStock > 0 ? 'bg-status-warning/10' : 'bg-secondary-green/10'}`}>
                  <AlertTriangle size={22} className={totalLowStock > 0 ? 'text-status-warning' : 'text-secondary-green'} />
                </div>
              </div>
            </Card>
            <Card className="p-5 border-l-4 border-l-accent-blue">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-neutral-medium-gray text-xs font-semibold uppercase tracking-wider">Recursos Usados</p>
                  <p className="text-3xl font-extrabold text-accent-blue mt-1">
                    {usosMedicamentos.filter(u => inRange(u.fecha)).length + usosInsumos.filter(u => inRange(u.fecha)).length}
                  </p>
                  <p className="text-[11px] text-neutral-medium-gray mt-0.5">registros de consumo</p>
                </div>
                <div className="p-2.5 bg-accent-blue/10 rounded-xl"><Package size={22} className="text-accent-blue" /></div>
              </div>
            </Card>
          </div>

          {/* Charts Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Tendencia de Asistencia Semanal */}
            <Card className="p-6" ref={refAttendance}>
              <div className="flex items-start gap-2 mb-1">
                <h2 className="text-lg font-bold text-neutral-dark flex items-center gap-2">
                  <TrendingUp size={20} className="text-secondary-green" />
                  Tendencia de Asistencia Semanal
                </h2>
                <ChartPrintButton chartRef={refAttendance} title="Tendencia de Asistencia Semanal" />
              </div>
              <p className="text-xs text-neutral-medium-gray mb-4">Tasa de presentismo por día de la semana</p>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={weeklyAttendance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="dia" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} unit="%" />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="tasa"
                    name="Tasa %"
                    stroke="#2D5016"
                    strokeWidth={3}
                    dot={{ r: 5, fill: '#2D5016', stroke: '#fff', strokeWidth: 2 }}
                    activeDot={{ r: 7, fill: '#4A7C2E' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Card>

            {/* Distribución de Uso de Recursos */}
            <Card className="p-6" ref={refResources}>
              <div className="flex items-start gap-2 mb-1">
                <h2 className="text-lg font-bold text-neutral-dark flex items-center gap-2">
                  <Pill size={20} className="text-primary" />
                  Distribución de Uso de Recursos
                </h2>
                <ChartPrintButton chartRef={refResources} title="Distribución de Uso de Recursos" />
              </div>
              <p className="text-xs text-neutral-medium-gray mb-4">Consumo por categoría de medicinas e insumos</p>
              {resourceUsage.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-[280px] text-neutral-medium-gray">
                  <Package size={40} className="opacity-30 mb-3" />
                  <p className="text-sm font-medium">Sin registros de consumo</p>
                  <p className="text-xs mt-1">Los datos aparecerán al registrar usos de recursos.</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={resourceUsage}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={4}
                      dataKey="value"
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                      labelLine={{ strokeWidth: 1 }}
                    >
                      {resourceUsage.map((_, i) => (
                        <Cell key={i} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => `${value} unidades`} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </Card>
          </div>

          {/* Chart: Niveles de Stock */}
          <Card className="p-6" ref={refStock}>
            <div className="flex items-start gap-2 mb-1">
              <h2 className="text-lg font-bold text-neutral-dark flex items-center gap-2">
                <AlertTriangle size={20} className="text-status-warning" />
                Control de Stock y Niveles Críticos
              </h2>
              <ChartPrintButton chartRef={refStock} title="Control de Stock y Niveles Críticos" />
            </div>
            <p className="text-xs text-neutral-medium-gray mb-4">Cantidad actual vs. cantidad inicial de medicinas e insumos</p>
            {stockLevels.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-[280px] text-neutral-medium-gray">
                <Package size={40} className="opacity-30 mb-3" />
                <p className="text-sm font-medium">Sin productos registrados</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={Math.max(280, stockLevels.length * 40)}>
                <BarChart data={stockLevels} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 12 }} />
                  <YAxis
                    type="category"
                    dataKey="nombre"
                    width={140}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      `${value.toLocaleString()} unid.`,
                      name === 'actual' ? 'Stock Actual' : 'Stock Inicial',
                    ]}
                  />
                  <Legend
                    formatter={(value) => (value === 'inicial' ? 'Stock Inicial' : 'Stock Actual')}
                  />
                  <Bar dataKey="inicial" fill="#EEEBE3" radius={[0, 4, 4, 0]} name="inicial" />
                  <Bar dataKey="actual" radius={[0, 4, 4, 0]} name="actual">
                    {stockLevels.map((entry, i) => (
                      <Cell
                        key={i}
                        fill={entry.porcentaje <= 20 ? '#F44336' : entry.porcentaje <= 50 ? '#FF9800' : '#4CAF50'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>

          {/* Chart: Histórico de Nómina (SOLO JEFE) */}
          {isJefe && (
            <Card className="p-6" ref={refPayroll}>
              <div className="flex items-start gap-2 mb-1">
                <h2 className="text-lg font-bold text-neutral-dark flex items-center gap-2">
                  <DollarSign size={20} className="text-accent-blue" />
                  Histórico del Gasto de Nómina
                  <span className="ml-2 px-2.5 py-0.5 bg-accent-blue/10 text-accent-blue text-[10px] font-bold rounded-full uppercase tracking-wider">Solo Jefe</span>
                </h2>
                <ChartPrintButton chartRef={refPayroll} title="Histórico del Gasto de Nómina" />
              </div>
              <p className="text-xs text-neutral-medium-gray mb-4">Evolución de salarios, bonificaciones y descuentos por período</p>
              {payrollHistory.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-[280px] text-neutral-medium-gray">
                  <DollarSign size={40} className="opacity-30 mb-3" />
                  <p className="text-sm font-medium">Sin registros de nómina</p>
                  <p className="text-xs mt-1">Los datos aparecerán al generar nóminas.</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={320}>
                  <AreaChart data={payrollHistory}>
                    <defs>
                      <linearGradient id="gradSalario" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0052CC" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#0052CC" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gradBono" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4CAF50" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#4CAF50" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gradDesc" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#F44336" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#F44336" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="periodo" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Area type="monotone" dataKey="salario" name="Salario Neto" stroke="#0052CC" fill="url(#gradSalario)" strokeWidth={2} />
                    <Area type="monotone" dataKey="bonificacion" name="Bonificación" stroke="#4CAF50" fill="url(#gradBono)" strokeWidth={2} />
                    <Area type="monotone" dataKey="descuentos" name="Descuentos" stroke="#F44336" fill="url(#gradDesc)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </Card>
          )}
        </div>
      </MainLayout>
    </div>
  );
}
