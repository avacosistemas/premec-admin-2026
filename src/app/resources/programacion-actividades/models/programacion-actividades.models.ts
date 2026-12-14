export type EstadoProgramacion = 'BIEN_PROGRAMADA' | 'MAL_PROGRAMADA' | 'DE_PREPO';

export type EstadoGeneralActividad = 'COMPLETADA' | 'PENDIENTE' | 'INCUMPLIDA';

export type TipoDetalleProgramacion = 'PRIMERA_PROGRAMACION' | 'REPROGRAMACION' | 'FINALIZADA';

export interface TecnicoItem {
    id: number;
    nombre: string;
}

export interface RangoCronograma {
    fechaDesde: string; // Formato DD/MM/YYYY
    fechaHasta: string; // Formato DD/MM/YYYY
}

export interface StatMetric {
    porcentaje: number;
    cantidad: number;
    total: number;
}

export interface ProgramacionEstadisticas {
    cumplimientoFinalizacion: StatMetric;
    bienProgramadas: StatMetric;
    malProgramadas: StatMetric;
    dePrepo: StatMetric;
}

export interface ActividadDetalleItem {
    tipo: TipoDetalleProgramacion;
    label: string;
    descripcion?: string | null;
    fechaDesde?: string | null; // Formato DD/MM/YYYY
    fechaHasta?: string | null; // Formato DD/MM/YYYY
    fechaFin?: string | null;   // Formato DD/MM/YYYY
}

export interface ActividadProgramada {
    id: number;
    descripcion: string;
    tecnico: TecnicoItem;
    estadoProgramacion: EstadoProgramacion;
    estadoGeneral: EstadoGeneralActividad;
    detalles: ActividadDetalleItem[];
}

export interface ApiResponse<T> {
    ok: boolean | null;
    status: string;
    data: T;
    page: any | null;
    error: any | null;
}

export interface ProgramacionActividadesFilter {
    tecnicoId: number | null;
    fechaDesde: string | null; // Formato DD/MM/YYYY
    fechaHasta: string | null; // Formato DD/MM/YYYY
}
