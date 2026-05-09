import { Component, OnInit, ElementRef } from '@angular/core';
import { ActivatedRoute, RouterLink, Router, Params } from '@angular/router';
import { FullCalendarModule } from '@fullcalendar/angular';
import { CalendarOptions } from '@fullcalendar/core'; // useful for typechecking
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import Swal from 'sweetalert2';
import { CommonModule } from '@angular/common';
import { NgxMaterialTimepickerModule } from 'ngx-material-timepicker';
import {
  FormsModule,
  ReactiveFormsModule,
  FormGroup,
  FormControl,
  Validators,
} from '@angular/forms';

/* SERVICIOS */

import { SalasService } from '../../services/salas/salas.service';

import { EventoCalendarioService } from '../../services/eventoCalendario/evento-calendario.service';

declare var bootstrap: any;

@Component({
  selector: 'app-calendario-salas',
  standalone: true,
  imports: [
    FullCalendarModule,
    RouterLink,
    CommonModule,
    NgxMaterialTimepickerModule,
    FormsModule,
    ReactiveFormsModule,
  ],
  templateUrl: './calendario-salas.component.html',
  styleUrl: './calendario-salas.component.css',
})
export class CalendarioSalasComponent implements OnInit {
  eventColors: string[] = [
    '#F0783C',
    '#14B4E6',
    '#0064FA',
    '#EE589F',
    '#DDB40A',
  ];
  // Lista de imágenes disponibles
  public availableImages: string[] = [
    '/assets/img/g584.png',
    '/assets/img/g12.png',
    '/assets/img/g352.png',
    '/assets/img/g584.png',
  ];

  calendarOptions: CalendarOptions = {
    headerToolbar: {
      start: 'today',
      center: 'title',
      end: 'prev,next',
    },
    buttonText: { today: 'Hoy' },
    initialView: 'dayGridMonth',
    locale: 'es',
    themeSystem: 'bootstrap5',
    plugins: [dayGridPlugin, interactionPlugin],
    dateClick: (arg) => this.handleDateClick(arg),
    events: [],
    eventDidMount: (arg) => this.handleEventMount(arg),
    eventClick: (arg) => this.handleEventClick(arg),
  };

  salaId: any;
  sala: any;

  formAdd: FormGroup;
  formEdit: FormGroup;

  horas: string[] = [];
  horasDisponibles: string[] = [];
  constructor(
    private _route: ActivatedRoute,
    private _SalasService: SalasService,
    private _router: Router,
    private elementRef: ElementRef,
    private _EventoCalendarioService: EventoCalendarioService
  ) {
    this._route.params.forEach((params: Params) => {
      this.salaId = params['salaId'];
    });

    this.formAdd = new FormGroup({
      titulo: new FormControl('', Validators.required),
      hora_inicial: new FormControl('', Validators.required),
      hora_final: new FormControl('', Validators.required),
      nombre_persona: new FormControl('', Validators.required),
      descripcion: new FormControl(''),
      fecha: new FormControl(''),
      imgUser: new FormControl(''),
      sala_id: new FormControl(''),
    });
    this.formEdit = new FormGroup({
      _id: new FormControl('', Validators.required),
      titulo: new FormControl('', Validators.required),
      hora_inicial: new FormControl('', Validators.required),
      hora_final: new FormControl('', Validators.required),
      nombre_persona: new FormControl('', Validators.required),
      descripcion: new FormControl(''),
      fecha: new FormControl(''),
      sala_id: new FormControl(''),
    });
  }

  ngOnInit(): void {
    this.OnGet();
    this.OnGetDetallesSala();
    this.generarHoras();
  }

  handleDateClick(arg: any) {
    console.log('Hola este es es el evento click', arg);
    /*  alert('date click! ' + arg.dateStr); */
    this.formAdd.patchValue({
      fecha: arg.dateStr,
      sala_id: this.salaId,
      imgUser: this.getRandomImage(),
    });
    const openOffCanva = new bootstrap.Offcanvas(
      this.elementRef.nativeElement.querySelector('#addEvent'),
      {}
    );
    openOffCanva.show();
  }

  handleEventMount(arg: any) {
    const eventElement = arg.el;
    console.log('hola', arg);
    const randomColor = this.getRandomColor();
    eventElement.style.backgroundColor = randomColor;
    eventElement.style.border = 'none';
  }

  handleEventClick(arg: any) {
    const dataEvent = arg.event._def;

    console.log(dataEvent.extendedProps._id);

    this.getEvento(dataEvent.extendedProps._id)  

    const openOffCanva = new bootstrap.Offcanvas(
      this.elementRef.nativeElement.querySelector('#detailsEvent'),
      {}
    );
    openOffCanva.show();
  }

  getRandomColor() {
    const randomIndex = Math.floor(Math.random() * this.eventColors.length);
    return this.eventColors[randomIndex];
  }

  getRandomImage(): string {
    const randomIndex = Math.floor(Math.random() * this.availableImages.length);
    const randomImage = this.availableImages[randomIndex];
    // Elimina la imagen seleccionada de la lista para que no se repita
    this.availableImages.splice(randomIndex, 1);
    return randomImage;
  }

  OnGetDetallesSala() {
    this._SalasService.GetSala(this.salaId).subscribe(
      (response) => {
        this.sala = response.body;
      },
      (error) => {
        var errorMessage = <any>error;

        if (errorMessage != null) {
          var body = error.error;

          if (error.status == 404) {
            this.sala = null;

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

  OnGet() {
    this._EventoCalendarioService.Get(this.salaId).subscribe(
      (response) => {
        this.calendarOptions.events = response.body;
      },
      (error) => {
        var errorMessage = <any>error;

        if (errorMessage != null) {
          var body = error.error;

          if (error.status == 404) {
            this.calendarOptions.events = [];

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

  onSubmit() {
    this._EventoCalendarioService.Post(this.formAdd.value).subscribe(
      (response) => {
        let closeCanvas = document.querySelector(
          '[data-bs-dismiss="offcanvas"]'
        ) as HTMLElement;
        if (closeCanvas != null) {
          closeCanvas.click();
        }

        this.formAdd.reset();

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
          text: 'Evento registrado con éxito',
        });

        this.OnGet();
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
              title: 'Ya existe un evento programado para esta franja horaria.',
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

  generarHoras() {
    const horaInicial = 0; // Hora inicial en formato de 24 horas (0-23)
    const horaFinal = 23; // Hora final en formato de 24 horas (0-23)

    for (let hora = horaInicial; hora <= horaFinal; hora++) {
      for (let minuto = 0; minuto < 60; minuto += 30) {
        const horaFormateada =
          this.formatoHora12(hora) +
          ':' +
          this.formatoMinuto(minuto) +
          ' ' +
          this.periodoDia(hora);
        this.horas.push(horaFormateada);
      }
    }
  }

  generarHorasDisponiblesEdit(horaInicial: any) {

    // Convertir la hora inicial a formato de 24 horas
    const hora12Array = horaInicial.split(':');
    let hora = parseInt(hora12Array[0]);
    let minuto = parseInt(hora12Array[1].substring(0, 2));
    var periodo = hora12Array[1].substring(3);

    if (periodo === 'PM' && hora < 12) {
      hora += 12;
    } else if (periodo === 'AM' && hora === 12) {
      hora = 0;
    }

    // Crear un array para almacenar las horas finales disponibles
    this.horasDisponibles = [];

    // Sumar una hora completa a la hora inicial
    hora++;
    if (hora === 24) {
      hora = 0; // Resetear a 0 si supera las 12 horas
    }

    // Agregar las horas finales al array
    while (
      !(
        hora === parseInt(horaInicial.split(':')[0]) &&
        minuto === parseInt(horaInicial.split(':')[1].substring(0, 2))
      )
    ) {
      // Formatear la hora final en formato de 12 horas
      let horaFormateada =
        hora > 12
          ? (hora - 12).toString().padStart(2, '0')
          : hora.toString().padStart(2, '0');
      horaFormateada +=
        ':' +
        (minuto < 10 ? '0' + minuto : minuto) +
        ' ' +
        (hora >= 12 ? 'PM' : 'AM');

      // Añadir hora al array solo si es mayor a la hora inicial seleccionada
      if (
        hora > parseInt(horaInicial.split(':')[0]) ||
        (hora === parseInt(horaInicial.split(':')[0]) &&
          minuto > parseInt(horaInicial.split(':')[1].substring(0, 2)))
      ) {
        this.horasDisponibles.push(horaFormateada);
      }

      // Sumar 30 minutos
      minuto += 30;
      if (minuto >= 60) {
        hora++;
        minuto -= 60;
      }
      // Si alcanza las 24 horas, resetear a 0 y cambiar el período
      if (hora === 24) {
        hora = 0;
        periodo = periodo === 'AM' ? 'PM' : 'AM';
      }
    }
  }

  generarHorasDisponibles(event: any) {
    const horaInicial = event.target.value;
    this.formAdd.patchValue({ hora_final: '' });

    // Convertir la hora inicial a formato de 24 horas
    const hora12Array = horaInicial.split(':');
    let hora = parseInt(hora12Array[0]);
    let minuto = parseInt(hora12Array[1].substring(0, 2));
    var periodo = hora12Array[1].substring(3);

    if (periodo === 'PM' && hora < 12) {
      hora += 12;
    } else if (periodo === 'AM' && hora === 12) {
      hora = 0;
    }

    // Crear un array para almacenar las horas finales disponibles
    this.horasDisponibles = [];

    // Sumar una hora completa a la hora inicial
    hora++;
    if (hora === 24) {
      hora = 0; // Resetear a 0 si supera las 12 horas
    }

    // Agregar las horas finales al array
    while (
      !(
        hora === parseInt(horaInicial.split(':')[0]) &&
        minuto === parseInt(horaInicial.split(':')[1].substring(0, 2))
      )
    ) {
      // Formatear la hora final en formato de 12 horas
      let horaFormateada =
        hora > 12
          ? (hora - 12).toString().padStart(2, '0')
          : hora.toString().padStart(2, '0');
      horaFormateada +=
        ':' +
        (minuto < 10 ? '0' + minuto : minuto) +
        ' ' +
        (hora >= 12 ? 'PM' : 'AM');

      // Añadir hora al array solo si es mayor a la hora inicial seleccionada
      if (
        hora > parseInt(horaInicial.split(':')[0]) ||
        (hora === parseInt(horaInicial.split(':')[0]) &&
          minuto > parseInt(horaInicial.split(':')[1].substring(0, 2)))
      ) {
        this.horasDisponibles.push(horaFormateada);
      }

      // Sumar 30 minutos
      minuto += 30;
      if (minuto >= 60) {
        hora++;
        minuto -= 60;
      }
      // Si alcanza las 24 horas, resetear a 0 y cambiar el período
      if (hora === 24) {
        hora = 0;
        periodo = periodo === 'AM' ? 'PM' : 'AM';
      }
    }
  }

  formatoHora12(hora: number): string {
    if (hora === 0) {
      return '12';
    } else if (hora > 12) {
      return (hora - 12).toString().padStart(2, '0');
    } else {
      return hora.toString().padStart(2, '0');
    }
  }

  formatoMinuto(minuto: number): string {
    return minuto < 10 ? `0${minuto}` : `${minuto}`;
  }

  periodoDia(hora: number): string {
    return hora >= 12 ? 'PM' : 'AM';
  }

  changeHoraFinal() {
    const fechaActual = new Date();

    const año = fechaActual.getFullYear(); // Obtener el año actual
    const mes = ('0' + (fechaActual.getMonth() + 1)).slice(-2); // Obtener el mes actual (agregando 1 porque los meses comienzan desde 0)
    const dia = ('0' + fechaActual.getDate()).slice(-2); // Obtener el día actual

    const fechaFormateada = `${año}-${mes}-${dia}`;

    const horaInicioLapso = this.formAdd.get('hora_inicial')?.value;

    const horaFinLapso = this.formAdd.get('hora_final')?.value;

    const data = {
      fecha: this.formAdd.get('fecha')?.value,
      horaInicioLapso,
      horaFinLapso,
      salaId: this.salaId,
    };
    this._EventoCalendarioService.PostValidarDisponibilidad(data).subscribe(
      (response) => {},
      (error) => {
        var errorMessage = <any>error;

        if (errorMessage != null) {
          var body = error.error;

          if (error.status == 404) {
            Swal.fire({
              title: 'Existe una reunión durante este intervalo de tiempo.',
              icon: 'info',
            });
            this.horasDisponibles = [];
            this.formAdd.patchValue({ hora_final: '', hora_inicial: '' });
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
              title: 'Ya existe un evento programado para esta franja horaria.',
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

  getEvento(_id: any) {
    this._EventoCalendarioService.GetEvento(_id).subscribe({
      next: (res)=>{
        this.formEdit.patchValue(res.body)
        this.generarHorasDisponiblesEdit(res.body.hora_inicial)
      },
      error: (error)=>{

      }
    })
  }

  modificarEvento (){
    this._EventoCalendarioService.Put(this.formEdit.value).subscribe(
      (response) => {
        const closedCanva = new bootstrap.Offcanvas(
          this.elementRef.nativeElement.querySelector('#detailsEvent'),
          {}
        )
        console.log(closedCanva)
        closedCanva.hide();

        this.formEdit.reset();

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
          text: 'Evento modificado con éxito',
        });

        this.OnGet();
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
              title: 'Ya existe un evento programado para esta franja horaria.',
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

  eliminarEvento(){
    Swal.fire({
      title: '¿Estás seguro?',
      text: 'Esta acción no se puede deshacer',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'No, cancelar',
    }).then((result) => {
      if (result.isConfirmed) {
        this._EventoCalendarioService.Delete(this.formEdit.value._id).subscribe({
          next: (res) => {
            const Toast = Swal.mixin({
              toast: true,
              position: 'top',
              showConfirmButton: false,
              timer: 3000,
              timerProgressBar: true,
              didOpen: (toast) => {
                toast.onmouseenter = Swal.stopTimer;
                toast.onmouseleave = Swal.resumeTimer;
              },
            });
            Toast.fire({
              icon: 'success',
              title: 'El evento ha sido eliminado.',
            });
            this.ngOnInit();
          },
          error: (err) => {
            // Manejar el error
            console.error(err);
          },
        });
      }
    });
  }

}
