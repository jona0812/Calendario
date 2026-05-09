import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort, SortDirection } from '@angular/material/sort';
import { FormsModule, ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import Swal from 'sweetalert2';

/* SERVICIOS */

import { SalasService } from "../../services/salas/salas.service";

/* ANGULAR MATERIAL */

import { MaterialModule } from "../../material.module";

@Component({
  selector: 'app-salas',
  standalone: true,
  imports: [CommonModule, FormsModule, MaterialModule, ReactiveFormsModule],
  templateUrl: './salas.component.html',
  styleUrl: './salas.component.css'
})
export class SalasComponent implements OnInit {
  displayedColumns: string[] = ['nombre', 'ubicacion', 'acciones'];
  dataSource: MatTableDataSource<any> = new MatTableDataSource<any>();;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  formAdd: FormGroup;

  constructor(private _SalasService: SalasService) {
    this.formAdd = new FormGroup({
      nombre: new FormControl('', Validators.required),
      ubicacion: new FormControl('', Validators.required)
    });
  }


  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

  }

  ngOnInit(): void {
    this.OnGet()
  }

  OnGet() {
    this._SalasService.Get().subscribe(
      (response) => {
        console.log(response)
        this.dataSource.data = response.body;
      },
      (error) => {
        var errorMessage = <any>error;

        if (errorMessage != null) {
          var body = error.error;

          if (error.status == 404) {

            this.dataSource.data = [];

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

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  onSubmit() {
    this._SalasService.Post(this.formAdd.value).subscribe(
      (response) => {
        let closeCanvas = document.querySelector('[data-bs-dismiss="offcanvas"]') as HTMLElement;
        if (closeCanvas != null) {
          closeCanvas.click();
        }

        this.formAdd.reset()

        const Toast = Swal.mixin({
          position: 'top',
          toast: true,
          showConfirmButton: false,
          timer: 2000,
          timerProgressBar: true,
        });

        Toast.fire({
          icon: 'info',
          title: '¡Registro Exitoso!',
          text: 'Sala registrada con éxito'
        });

        this.OnGet()

      },
      (error) => {
        var errorMessage = <any>error;

        if (errorMessage != null) {
          var body = error.error;

          if (error.status == 404) {

            const Toast = Swal.mixin({
              toast: true,
              position: 'top',
              showConfirmButton: false,
              timer: 4000,
              timerProgressBar: true,
            });

            Toast.fire({
              icon: 'info',
              title: 'No se registro',
            });

          } else if (error.status == 400) {
            const Toast = Swal.mixin({
              toast: true,
              position: 'top',
              showConfirmButton: false,
              timer: 4000,
              timerProgressBar: true,
            });

            Toast.fire({
              icon: 'info',
              title: 'La sala ya esta registrada',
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

  onDelete(_id: any) {
    Swal.fire({
      title: '¿Está seguro de borrar la sala?',
      text: '¡Si no lo está puede cancelar la acción!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      cancelButtonText: 'Cancelar',
      confirmButtonText: 'Si, borrar sala!',
    }).then((result) => {

      if (result.value) {
        this._SalasService.Delete(_id).subscribe(
          (response) => {

            const Toast = Swal.mixin({
              position: 'top',
              toast: true,
              showConfirmButton: false,
              timer: 2000,
              timerProgressBar: true,
            });

            Toast.fire({
              icon: 'info',
              title: '¡Registro Exitoso!',
              text: 'Sala Eliminada con éxito'
            });

            this.OnGet();
          },
          (error) => {
            var errorMessage = <any>error;

            if (errorMessage != null) {
              var body = error.error;

              if (error.status == 404) {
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
                  position: 'top',
                  toast: true,
                  showConfirmButton: false,
                  timer: 4000,
                  timerProgressBar: true,

                });

                Toast.fire({
                  icon: 'info',
                  title: body.message,
                });

              } else if (error.status == 0) {
                const Toast = Swal.mixin({
                  position: 'top',
                  toast: true,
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
    });
  }

}
