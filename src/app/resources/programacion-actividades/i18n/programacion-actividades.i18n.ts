import { I18n } from '@fwk/model/i18n';

export const PROGRAMACION_ACTIVIDADES_I18N_DEF: I18n = {
    name: 'PROGRAMACION_ACTIVIDADES_I18N_DEF',
    lang: 'es',
    words: {
        page_title: 'Programación de actividades',
        page_subtitle: 'Cronograma diario - Evolución de asignaciones, anticipación y cumplimiento',
        programacion_actividades_nav_def: 'Programación de Actividades',

        prog_busqueda_titulo: 'Filtros de Búsqueda',
        prog_tecnico: 'Técnicos',
        prog_tecnico_placeholder: 'Buscar técnico...',
        prog_todos_tecnicos: 'Todos los técnicos',
        prog_fecha_desde: 'Fecha desde',
        prog_fecha_hasta: 'Fecha hasta',
        prog_limpiar: 'Limpiar',
        prog_buscar: 'Buscar',

        stat_cumplimiento_titulo: 'Cumplimiento de finalización',
        stat_cumplimiento_footer: 'Fecha inicial exacta - cero reprogramaciones',
        stat_bien_prog_titulo: 'Bien programadas',
        stat_bien_prog_footer: 'Primera asignación - ≥ 3 días hábiles',
        stat_mal_prog_titulo: 'Mal programadas',
        stat_mal_prog_footer: 'Menos de 3 días hábiles',
        stat_de_prepo_titulo: 'De prepo',
        stat_de_prepo_footer: 'Primera programación el mismo día',
        stat_resueltas_sufijo: 'resueltas',

        col_actividad_tecnico: 'Actividad / Técnico',
        col_detalle: 'Detalle',
        timeline_dias_cronograma: 'Días del cronograma',
        estado_prog_bien: 'Bien programada',
        estado_prog_mal: 'Mal programada',
        estado_prog_de_prepo: 'De prepo',
        estado_gral_completada: 'Completada',
        estado_gral_pendiente: 'Pendiente',
        estado_gral_incumplida: 'Incumplida',
        detalle_sin_finalizar: 'Sin finalizar',

        ref_titulo: 'Referencias',
        ref_inicio_prog: 'Inicio de programación / reprogramación',
        ref_fin_prog: 'Fin de programación / reprogramación',
        ref_finalizacion: 'Finalización',
        ref_linea_primera: '1ª programación',
        ref_linea_reprog: 'Reprogramación',
        ref_estado_borde: 'Estado general (borde izq.)',

        prog_sin_datos_titulo: 'Sin actividades para mostrar',
        prog_sin_datos_desc: 'Ajuste los filtros seleccionados o realice una nueva búsqueda.',
        prog_error_carga: 'Error al cargar la programación de actividades.'
    }
};
