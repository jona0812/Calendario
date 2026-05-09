import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, Params } from '@angular/router';
import Swal from 'sweetalert2';

/* SERVICIOS */

import { SalasService } from "../../services/salas/salas.service";

@Component({
  selector: 'app-lista-salas',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './lista-salas.component.html',
  styleUrl: './lista-salas.component.css'
})
export class ListaSalasComponent  implements OnInit {

  dataSalas: any = []

  constructor(private _SalasService: SalasService, private _router: Router) {

  }

  ngOnInit(): void {
    this.OnGet()
  }

  OnGet() {
    this._SalasService.Get().subscribe(
      (response) => {
        console.log(response)
        this.dataSalas = response.body;
      },
      (error) => {
        var errorMessage = <any>error;

        if (errorMessage != null) {
          var body = error.error;

          if (error.status == 404) {

            this.dataSalas = [];

            const Toast = Swal.mixin({
              position: 'top',
              toast: true,
              showConfirmButton: false,
              timer: 4000,
              timerProgressBar: true,
            });

            Toast.fire({
              icon: 'info',
              title: 'No hay datos por favor Agregue uno',
            });

          } else if (error.status == 500) {
            const Toast = Swal.mixin({
              toast: true,
              position: 'top',
              showConfirmButton: false,
              timer: 4000,
              timerProgressBar: true,
            });

            Toast.fire({
              icon: 'error',
              title: body.message,
            });
          } else if (error.status == 0) {
            const Toast = Swal.mixin({
              toast: true,
              position: 'top',
              showConfirmButton: false,
              timer: 4000,
              timerProgressBar: true,
            });

            Toast.fire({
              icon: 'error',
              title: 'Por favor compruebe su conexión de internet',
            });
          }
        }
      }
    );
  }

  onclickNaviagate(item: any){
    this._router.navigate(['/calendario-salas', item._id])
  }

}
