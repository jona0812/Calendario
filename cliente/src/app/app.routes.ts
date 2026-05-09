import { Routes, RouterModule } from '@angular/router';
import { NgModule } from "@angular/core";


/* LAYOUT */

import { LayoutComponent } from "./layout/layout.component";

/* SALAS */

import { SalasComponent } from "./components/salas/salas.component";
import { ListaSalasComponent } from "./components/lista-salas/lista-salas.component";

/* CALENDARIO SALAS */

import { CalendarioSalasComponent } from "./components/calendario-salas/calendario-salas.component";
import { ScreenCalendarioComponent } from "./components/screen-calendario/screen-calendario.component";
import { TrasmitirComponent } from "./components/trasmitir/trasmitir.component";

export const routes: Routes = [
    {path: 'screen/calendario/:salaId', component: ScreenCalendarioComponent},
    {path: '', component: ListaSalasComponent},
    {path: 'calendario-salas/:salaId', component: CalendarioSalasComponent},
    {path: 'trasmitir', component: TrasmitirComponent},
    {
        path: 'admin',
        children:[
            {path:'salas', component: SalasComponent}
        ],
        component: LayoutComponent
    }
];

@NgModule({
    imports: [RouterModule.forRoot(routes)],
    exports: [RouterModule]
})
export class appRoutingModule { }
