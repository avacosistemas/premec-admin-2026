import { PageComponentDef } from '@fwk/model/component-def/page-component-def';
import { PROGRAMACION_ACTIVIDADES_SECURITY_DEF } from './security/programacion-actividades.security';
import { PROGRAMACION_ACTIVIDADES_NAV_DEF } from './navigation/programacion-actividades.nav';
import { PROGRAMACION_ACTIVIDADES_I18N_DEF } from './i18n/programacion-actividades.i18n';
import { ProgramacionActividadesComponent } from './components/programacion-actividades.component';

export const PROGRAMACION_ACTIVIDADES_DEF: PageComponentDef = {
    name: 'PROGRAMACION_ACTIVIDADES',
    component: ProgramacionActividadesComponent,
    i18n: PROGRAMACION_ACTIVIDADES_I18N_DEF,
    navigation: PROGRAMACION_ACTIVIDADES_NAV_DEF,
    security: PROGRAMACION_ACTIVIDADES_SECURITY_DEF,
    subtitleKey: 'page_subtitle',
    backButton: false,
    actions: []
};
