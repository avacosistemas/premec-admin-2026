import {
    ChangeDetectionStrategy,
    Component,
    Input,
    OnChanges,
    SimpleChanges,
    ViewEncapsulation
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslatePipe } from '@fwk/pipe/translate.pipe';
import {
    ActividadDetalleItem,
    ActividadProgramada,
    EstadoGeneralActividad,
    EstadoProgramacion,
    RangoCronograma
} from '../../models/programacion-actividades.models';

export interface TimelineDay {
    key: string;
    timestamp: number;
    dayNumber: string;
    weekday: string;
    isWeekend: boolean;
    monthLabel: string;
}

export interface TimelineMonthGroup {
    label: string;
    colspan: number;
}

export interface TimelineCellView {
    isStart: boolean;
    isEnd: boolean;
    isSameDay: boolean;
    isBetween: boolean;
    hasLineLeft: boolean;
    hasLineRight: boolean;
    isFinalized: boolean;
    isReschedule: boolean;
    tooltip: string;
}

const WEEKDAYS_ES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MONTHS_ES = [
    'ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO',
    'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'
];

@Component({
    selector: 'app-programacion-actividades-timeline',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatIconModule,
        MatTooltipModule,
        TranslatePipe
    ],
    templateUrl: './programacion-actividades-timeline.component.html',
    styleUrls: ['./programacion-actividades-timeline.component.scss'],
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProgramacionActividadesTimelineComponent implements OnChanges {
    @Input() rango: RangoCronograma | null = null;
    @Input() actividades: ActividadProgramada[] = [];
    @Input() i18nName = 'PROGRAMACION_ACTIVIDADES_I18N_DEF';

    days: TimelineDay[] = [];
    monthGroups: TimelineMonthGroup[] = [];

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['rango']) {
            this.buildTimelineColumns();
        }
    }

    getGeneralStatusBorderClass(estado: EstadoGeneralActividad): string {
        switch (estado) {
            case 'COMPLETADA':
                return 'border-l-emerald-500';
            case 'PENDIENTE':
                return 'border-l-amber-400';
            case 'INCUMPLIDA':
                return 'border-l-rose-500';
            default:
                return 'border-l-gray-300';
        }
    }

    getProgBadgeClass(estado: EstadoProgramacion): string {
        switch (estado) {
            case 'BIEN_PROGRAMADA':
                return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800';
            case 'MAL_PROGRAMADA':
                return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800';
            case 'DE_PREPO':
                return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800';
            default:
                return 'bg-gray-100 text-gray-700 border-gray-200';
        }
    }

    getProgBadgeKey(estado: EstadoProgramacion): string {
        switch (estado) {
            case 'BIEN_PROGRAMADA':
                return 'estado_prog_bien';
            case 'MAL_PROGRAMADA':
                return 'estado_prog_mal';
            case 'DE_PREPO':
                return 'estado_prog_de_prepo';
            default:
                return '';
        }
    }

    getDetalleDotClass(detalle: ActividadDetalleItem): string {
        switch (detalle.tipo) {
            case 'PRIMERA_PROGRAMACION':
                return 'bg-blue-600';
            case 'REPROGRAMACION':
                return 'bg-amber-500';
            case 'FINALIZADA':
                return detalle.fechaFin ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600';
            default:
                return 'bg-gray-400';
        }
    }

    isDetalleInactive(act: ActividadProgramada, detIndex: number): boolean {
        const det = act.detalles[detIndex];
        if (!det || det.tipo === 'FINALIZADA') {
            return false;
        }

        let lastScheduleIndex = -1;
        for (let i = 0; i < act.detalles.length; i++) {
            const tipo = act.detalles[i].tipo;
            if (tipo === 'PRIMERA_PROGRAMACION' || tipo === 'REPROGRAMACION') {
                lastScheduleIndex = i;
            }
        }

        return lastScheduleIndex !== -1 && detIndex < lastScheduleIndex;
    }

    getDetalleInfoTooltip(detalle: ActividadDetalleItem): string {
        const lines: string[] = [];

        if (detalle.tipo === 'FINALIZADA') {
            lines.push(detalle.fechaFin ? `Fecha: ${detalle.fechaFin}` : 'Sin finalizar');
        } else if (detalle.fechaDesde && detalle.fechaHasta) {
            if (detalle.fechaDesde === detalle.fechaHasta) {
                lines.push(`Fecha: ${detalle.fechaDesde}`);
            } else {
                lines.push(`Desde: ${detalle.fechaDesde} · Hasta: ${detalle.fechaHasta}`);
            }
        } else if (detalle.fechaDesde) {
            lines.push(`Desde: ${detalle.fechaDesde}`);
        }

        if (detalle.descripcion) {
            lines.push(detalle.descripcion);
        }

        return lines.join('\n');
    }

    getCellState(detalle: ActividadDetalleItem, day: TimelineDay): TimelineCellView {
        if (detalle.tipo === 'FINALIZADA') {
            const finTs = this.parseDateToTimestamp(detalle.fechaFin);
            const isFinalized = finTs !== null && day.timestamp === finTs;
            return {
                isStart: false,
                isEnd: false,
                isSameDay: false,
                isBetween: false,
                hasLineLeft: false,
                hasLineRight: false,
                isFinalized,
                isReschedule: false,
                tooltip: isFinalized ? `${detalle.label}: ${detalle.fechaFin}` : ''
            };
        }

        const startTs = this.parseDateToTimestamp(detalle.fechaDesde);
        const endTs = this.parseDateToTimestamp(detalle.fechaHasta);

        const isStart = startTs !== null && day.timestamp === startTs;
        const isEnd = endTs !== null && day.timestamp === endTs;
        const isSameDay = isStart && isEnd;
        const isBetween =
            startTs !== null &&
            endTs !== null &&
            day.timestamp > startTs &&
            day.timestamp < endTs;

        const hasLineLeft = !isSameDay && ((isEnd && startTs !== null && startTs < endTs) || isBetween);
        const hasLineRight = !isSameDay && ((isStart && endTs !== null && startTs < endTs) || isBetween);
        const isReschedule = detalle.tipo === 'REPROGRAMACION';

        let tooltip = '';
        if (isSameDay) {
            tooltip = `${detalle.label} (mismo día): ${detalle.fechaDesde}`;
        } else if (isStart) {
            tooltip = `${detalle.label} · Inicio: ${detalle.fechaDesde} (hasta ${detalle.fechaHasta})`;
        } else if (isEnd) {
            tooltip = `${detalle.label} · Fin: ${detalle.fechaHasta} (desde ${detalle.fechaDesde})`;
        } else if (isBetween) {
            tooltip = `${detalle.label}: ${detalle.fechaDesde} → ${detalle.fechaHasta}`;
        }

        return {
            isStart,
            isEnd,
            isSameDay,
            isBetween,
            hasLineLeft,
            hasLineRight,
            isFinalized: false,
            isReschedule,
            tooltip
        };
    }

    trackByActivity(_index: number, item: ActividadProgramada): number {
        return item.id;
    }

    trackByDay(_index: number, item: TimelineDay): string {
        return item.key;
    }

    private buildTimelineColumns(): void {
        this.days = [];
        this.monthGroups = [];

        if (!this.rango?.fechaDesde || !this.rango?.fechaHasta) {
            return;
        }

        const start = this.parseDate(this.rango.fechaDesde);
        const end = this.parseDate(this.rango.fechaHasta);

        if (!start || !end || start > end) {
            return;
        }

        const maxDays = 90;
        const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());
        let count = 0;

        while (cursor <= end && count < maxDays) {
            const d = cursor.getDate();
            const m = cursor.getMonth();
            const y = cursor.getFullYear();
            const dow = cursor.getDay();

            const dayNumber = String(d).padStart(2, '0');
            const monthNumber = String(m + 1).padStart(2, '0');
            const monthLabel = `${MONTHS_ES[m]} ${y}`;

            this.days.push({
                key: `${dayNumber}/${monthNumber}/${y}`,
                timestamp: cursor.getTime(),
                dayNumber,
                weekday: WEEKDAYS_ES[dow],
                isWeekend: dow === 0 || dow === 6,
                monthLabel
            });

            cursor.setDate(cursor.getDate() + 1);
            count++;
        }

        for (const day of this.days) {
            const last = this.monthGroups[this.monthGroups.length - 1];
            if (last && last.label === day.monthLabel) {
                last.colspan++;
            } else {
                this.monthGroups.push({ label: day.monthLabel, colspan: 1 });
            }
        }
    }

    private parseDate(dateStr: string | null | undefined): Date | null {
        if (!dateStr) return null;
        const parts = dateStr.split('/');
        if (parts.length !== 3) return null;
        const day = Number(parts[0]);
        const month = Number(parts[1]) - 1;
        const year = Number(parts[2]);
        if (isNaN(day) || isNaN(month) || isNaN(year)) return null;
        return new Date(year, month, day);
    }

    private parseDateToTimestamp(dateStr: string | null | undefined): number | null {
        const d = this.parseDate(dateStr);
        return d ? d.getTime() : null;
    }
}
