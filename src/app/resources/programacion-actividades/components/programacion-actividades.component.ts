import {
    ChangeDetectorRef,
    Component,
    OnInit,
    ViewEncapsulation,
    inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { NotificationService } from '@fwk/services/notification/notification.service';
import { TranslatePipe } from '@fwk/pipe/translate.pipe';
import { I18nService } from '@fwk/services/i18n-service/i18n.service';
import { CustomPageComponent } from '@fwk/model/page-component.interface';
import { ActionDef } from '@fwk/model/component-def/action-def';

import { ProgramacionActividadesService } from '../services/programacion-actividades.service';
import {
    ActividadProgramada,
    ProgramacionActividadesFilter,
    ProgramacionEstadisticas,
    RangoCronograma,
    TecnicoItem
} from '../models/programacion-actividades.models';
import { ProgramacionActividadesSearchComponent } from './programacion-actividades-search/programacion-actividades-search.component';
import { ProgramacionActividadesStatsComponent } from './programacion-actividades-stats/programacion-actividades-stats.component';
import { ProgramacionActividadesTimelineComponent } from './programacion-actividades-timeline/programacion-actividades-timeline.component';

@Component({
    selector: 'app-programacion-actividades',
    standalone: true,
    imports: [
        CommonModule,
        MatIconModule,
        MatProgressSpinnerModule,
        TranslatePipe,
        ProgramacionActividadesSearchComponent,
        ProgramacionActividadesStatsComponent,
        ProgramacionActividadesTimelineComponent
    ],
    templateUrl: './programacion-actividades.component.html',
    styleUrls: ['./programacion-actividades.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class ProgramacionActividadesComponent implements OnInit, CustomPageComponent {
    private _service = inject(ProgramacionActividadesService);
    private _notificationService = inject(NotificationService);
    private _i18nService = inject(I18nService);
    private _cdr = inject(ChangeDetectorRef);

    i18nName = 'PROGRAMACION_ACTIVIDADES_I18N_DEF';

    loading = false;
    panelOpenState = true;

    tecnicos: TecnicoItem[] = [];
    rango: RangoCronograma | null = null;
    estadisticas: ProgramacionEstadisticas | null = null;
    actividades: ActividadProgramada[] = [];

    readonly defaultFechaDesde = '01/11/2026';
    readonly defaultFechaHasta = '15/11/2026';

    initialFechaDesde: string | null = this.defaultFechaDesde;
    initialFechaHasta: string | null = this.defaultFechaHasta;

    ngOnInit(): void {
        this.loadTecnicos();
        this.loadData({
            tecnicoId: null,
            fechaDesde: this.defaultFechaDesde,
            fechaHasta: this.defaultFechaHasta
        });
    }

    onAction(_action: ActionDef): void { }

    onSearch(filter: ProgramacionActividadesFilter): void {
        this.loadData(filter);
    }

    onClear(): void {
        this.panelOpenState = true;
        this.loadData({
            tecnicoId: null,
            fechaDesde: this.defaultFechaDesde,
            fechaHasta: this.defaultFechaHasta
        });
    }

    private loadTecnicos(): void {
        this._service.getTecnicos().pipe(
            catchError(() => of([]))
        ).subscribe(list => {
            this.tecnicos = list;
            this._cdr.markForCheck();
        });
    }

    private loadData(filter?: ProgramacionActividadesFilter): void {
        this.loading = true;
        this._cdr.markForCheck();

        forkJoin({
            estadisticas: this._service.getEstadisticas(filter),
            actividades: this._service.getActividades(filter)
        }).subscribe({
            next: ({ estadisticas, actividades }) => {
                this.estadisticas = estadisticas;
                this.actividades = actividades;
                this.rango = {
                    fechaDesde: filter?.fechaDesde || this.defaultFechaDesde,
                    fechaHasta: filter?.fechaHasta || this.defaultFechaHasta
                };
                this.loading = false;
                this._cdr.markForCheck();
            },
            error: (err) => {
                console.error('Error cargando programación de actividades', err);
                const msg =
                    this._i18nService.getDictionary(this.i18nName)?.translate?.('prog_error_carga') ||
                    'Error al cargar la programación de actividades.';
                this._notificationService.notifyError(msg);
                this.loading = false;
                this._cdr.markForCheck();
            }
        });
    }
}
