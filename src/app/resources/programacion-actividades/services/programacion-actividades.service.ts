import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import {
    ActividadProgramada,
    ApiResponse,
    ProgramacionActividadesFilter,
    ProgramacionEstadisticas,
    TecnicoItem
} from '../models/programacion-actividades.models';

@Injectable({
    providedIn: 'root'
})
export class ProgramacionActividadesService {
    private _http = inject(HttpClient);

    private readonly mockTecnicosUrl = 'assets/mocks/programacion_actividades_tecnicos.json';
    private readonly mockEstadisticasUrl = 'assets/mocks/programacion_actividades_estadisticas.json';
    private readonly mockActividadesUrl = 'assets/mocks/programacion_actividades.json';

    getTecnicos(): Observable<TecnicoItem[]> {
        return this._http.get<ApiResponse<TecnicoItem[]>>(this.mockTecnicosUrl).pipe(
            map(res => (res?.status === 'OK' && Array.isArray(res.data) ? res.data : []))
        );
    }

    getEstadisticas(_filter?: ProgramacionActividadesFilter): Observable<ProgramacionEstadisticas | null> {
        return this._http.get<ApiResponse<ProgramacionEstadisticas>>(this.mockEstadisticasUrl).pipe(
            map(res => (res?.status === 'OK' && res.data ? res.data : null))
        );
    }

    getActividades(filter?: ProgramacionActividadesFilter): Observable<ActividadProgramada[]> {
        return this._http.get<ApiResponse<ActividadProgramada[]>>(this.mockActividadesUrl).pipe(
            map(res => {
                const list = res?.status === 'OK' && Array.isArray(res.data) ? res.data : [];
                if (filter?.tecnicoId !== null && filter?.tecnicoId !== undefined) {
                    return list.filter(a => a.tecnico?.id === filter.tecnicoId);
                }
                return list;
            })
        );
    }
}
