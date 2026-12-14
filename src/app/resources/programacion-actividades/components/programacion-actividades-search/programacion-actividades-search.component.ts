import {
    Component,
    EventEmitter,
    Input,
    OnChanges,
    OnInit,
    Output,
    SimpleChanges,
    ViewEncapsulation,
    inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { of } from 'rxjs';

import { TranslatePipe } from '@fwk/pipe/translate.pipe';
import { I18nService } from '@fwk/services/i18n-service/i18n.service';
import { DynamicField } from '@fwk/model/dynamic-form/dynamic-field';
import { CustomDatePickerComponent } from '@fwk/components/dynamic-form/custom-datepicker/custom-datepicker.component';
import { AutocompleteDesplegableComponent } from '@fwk/components/autocomplete-desplegable/autocomplete-desplegable.component';
import {
    ApiAutocompleteConfiguration,
    AutocompleteSearchTerm
} from '@fwk/components/autocomplete/autocomplete.interface';
import {
    ProgramacionActividadesFilter,
    TecnicoItem
} from '../../models/programacion-actividades.models';

@Component({
    selector: 'app-programacion-actividades-search',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatExpansionModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule,
        TranslatePipe,
        CustomDatePickerComponent,
        AutocompleteDesplegableComponent
    ],
    templateUrl: './programacion-actividades-search.component.html',
    styleUrls: ['./programacion-actividades-search.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class ProgramacionActividadesSearchComponent implements OnInit, OnChanges {
    private _fb = inject(FormBuilder);
    private _i18nService = inject(I18nService);

    @Input() tecnicos: TecnicoItem[] = [];
    @Input() loading = false;
    @Input() i18nName = 'PROGRAMACION_ACTIVIDADES_I18N_DEF';
    @Input() panelOpenState = true;
    @Input() initialFechaDesde: string | null = null;
    @Input() initialFechaHasta: string | null = null;

    @Output() panelOpenStateChange = new EventEmitter<boolean>();
    @Output() search = new EventEmitter<ProgramacionActividadesFilter>();
    @Output() clear = new EventEmitter<void>();

    filterForm!: FormGroup;

    tecnicoConfig!: ApiAutocompleteConfiguration;
    tecnicoSearchTerm!: AutocompleteSearchTerm;

    fechaDesdeField!: DynamicField<string>;
    fechaHastaField!: DynamicField<string>;

    ngOnInit(): void {
        const dict = this._i18nService.getDictionary(this.i18nName);

        this.tecnicoConfig = {
            key: 'tecnico',
            label: dict?.translate?.('prog_tecnico') || 'Técnicos',
            required: false,
            apiOptions: {},
            options: {
                elementLabel: 'nombre',
                elementValue: 'id',
                transferIdToField: '',
                searchOnFocus: true
            }
        };

        this.tecnicoSearchTerm = {
            search: (term: string) => {
                const q = (term || '').toLowerCase().trim();
                const filtered = q
                    ? this.tecnicos.filter(t => t.nombre.toLowerCase().includes(q))
                    : this.tecnicos;
                return of(filtered);
            }
        };

        this.fechaDesdeField = {
            key: 'fechaDesde',
            label: dict?.translate?.('prog_fecha_desde') || 'Fecha desde',
            controlType: 'datepicker',
            options: {
                format: 'dd/MM/yyyy',
                withHourAndMin: false
            }
        };

        this.fechaHastaField = {
            key: 'fechaHasta',
            label: dict?.translate?.('prog_fecha_hasta') || 'Fecha hasta',
            controlType: 'datepicker',
            options: {
                format: 'dd/MM/yyyy',
                withHourAndMin: false
            }
        };

        this.filterForm = this._fb.group({
            tecnico: [null],
            fechaDesde: [this.initialFechaDesde],
            fechaHasta: [this.initialFechaHasta]
        });
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (!this.filterForm) return;

        if (changes['initialFechaDesde'] && !this.filterForm.get('fechaDesde')?.value && this.initialFechaDesde) {
            this.filterForm.get('fechaDesde')?.setValue(this.initialFechaDesde, { emitEvent: false });
        }
        if (changes['initialFechaHasta'] && !this.filterForm.get('fechaHasta')?.value && this.initialFechaHasta) {
            this.filterForm.get('fechaHasta')?.setValue(this.initialFechaHasta, { emitEvent: false });
        }
    }

    get fechaHastaError(): string | null {
        const ctrl = this.filterForm?.get('fechaHasta');
        if (ctrl?.errors?.['invalidDate']) {
            return ctrl.errors['invalidDate'];
        }
        if (this.hasInvalidDateRange) {
            return 'La fecha hasta debe ser igual o posterior a la fecha desde';
        }
        return null;
    }

    get fechaDesdeError(): string | null {
        const ctrl = this.filterForm?.get('fechaDesde');
        if (ctrl?.errors?.['invalidDate']) {
            return ctrl.errors['invalidDate'];
        }
        return null;
    }

    get hasInvalidDateRange(): boolean {
        const desde = this.parseDateDDMMYYYY(this.filterForm?.get('fechaDesde')?.value);
        const hasta = this.parseDateDDMMYYYY(this.filterForm?.get('fechaHasta')?.value);
        return !!(desde && hasta && desde > hasta);
    }

    onPanelToggle(opened: boolean): void {
        this.panelOpenState = opened;
        this.panelOpenStateChange.emit(opened);
    }

    buscar(): void {
        if (this.filterForm.invalid || this.hasInvalidDateRange) return;

        const { tecnico, fechaDesde, fechaHasta } = this.filterForm.value;
        let tecnicoId: number | null = null;

        if (tecnico && typeof tecnico === 'object' && 'id' in tecnico) {
            tecnicoId = tecnico.id;
        } else if (typeof tecnico === 'string' && tecnico.trim()) {
            const exact = this.tecnicos.find(
                t => t.nombre.toLowerCase() === tecnico.trim().toLowerCase()
            );
            tecnicoId = exact ? exact.id : null;
        }

        this.search.emit({
            tecnicoId,
            fechaDesde: fechaDesde || null,
            fechaHasta: fechaHasta || null
        });
    }

    limpiar(): void {
        this.filterForm.reset({
            tecnico: null,
            fechaDesde: this.initialFechaDesde,
            fechaHasta: this.initialFechaHasta
        });
        this.clear.emit();
    }

    private parseDateDDMMYYYY(dateStr: string | null | undefined): Date | null {
        if (!dateStr) return null;
        const parts = String(dateStr).split('/');
        if (parts.length !== 3) return null;
        const day = Number(parts[0]);
        const month = Number(parts[1]) - 1;
        const year = Number(parts[2]);
        if (isNaN(day) || isNaN(month) || isNaN(year)) return null;
        return new Date(year, month, day);
    }
}
