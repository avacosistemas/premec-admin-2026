import { ChangeDetectionStrategy, Component, Input, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@fwk/pipe/translate.pipe';
import { ProgramacionEstadisticas, StatMetric } from '../../models/programacion-actividades.models';

interface StatCardView {
    titleKey: string;
    footerKey: string;
    metric: StatMetric;
    icon: string;
    accentBarClass: string;
    iconBgClass: string;
    iconTextClass: string;
    percentTextClass: string;
    progressClass: string;
}

@Component({
    selector: 'app-programacion-actividades-stats',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatIconModule,
        TranslatePipe
    ],
    templateUrl: './programacion-actividades-stats.component.html',
    styleUrls: ['./programacion-actividades-stats.component.scss'],
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProgramacionActividadesStatsComponent {
    @Input() stats: ProgramacionEstadisticas | null = null;
    @Input() i18nName = 'PROGRAMACION_ACTIVIDADES_I18N_DEF';

    get cards(): StatCardView[] {
        if (!this.stats) return [];

        return [
            {
                titleKey: 'stat_cumplimiento_titulo',
                footerKey: 'stat_cumplimiento_footer',
                metric: this.stats.cumplimientoFinalizacion,
                icon: 'heroicons_outline:check-badge',
                accentBarClass: 'bg-indigo-500',
                iconBgClass: 'bg-indigo-50 dark:bg-indigo-900/30',
                iconTextClass: 'text-indigo-600 dark:text-indigo-400',
                percentTextClass: 'text-indigo-600 dark:text-indigo-400',
                progressClass: 'bg-indigo-500'
            },
            {
                titleKey: 'stat_bien_prog_titulo',
                footerKey: 'stat_bien_prog_footer',
                metric: this.stats.bienProgramadas,
                icon: 'heroicons_outline:calendar-days',
                accentBarClass: 'bg-emerald-500',
                iconBgClass: 'bg-emerald-50 dark:bg-emerald-900/30',
                iconTextClass: 'text-emerald-600 dark:text-emerald-400',
                percentTextClass: 'text-emerald-600 dark:text-emerald-400',
                progressClass: 'bg-emerald-500'
            },
            {
                titleKey: 'stat_mal_prog_titulo',
                footerKey: 'stat_mal_prog_footer',
                metric: this.stats.malProgramadas,
                icon: 'heroicons_outline:exclamation-triangle',
                accentBarClass: 'bg-amber-500',
                iconBgClass: 'bg-amber-50 dark:bg-amber-900/30',
                iconTextClass: 'text-amber-600 dark:text-amber-400',
                percentTextClass: 'text-amber-600 dark:text-amber-400',
                progressClass: 'bg-amber-500'
            },
            {
                titleKey: 'stat_de_prepo_titulo',
                footerKey: 'stat_de_prepo_footer',
                metric: this.stats.dePrepo,
                icon: 'heroicons_outline:bolt',
                accentBarClass: 'bg-rose-500',
                iconBgClass: 'bg-rose-50 dark:bg-rose-900/30',
                iconTextClass: 'text-rose-600 dark:text-rose-400',
                percentTextClass: 'text-rose-600 dark:text-rose-400',
                progressClass: 'bg-rose-500'
            }
        ];
    }
}
