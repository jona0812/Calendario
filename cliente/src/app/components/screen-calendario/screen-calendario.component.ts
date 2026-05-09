import {
  Component,
  OnInit,
  ElementRef,
  ViewChild,
  Inject,
  inject,
} from '@angular/core';
import { ActivatedRoute, RouterLink, Router, Params } from '@angular/router';
import {
  FullCalendarModule,
  FullCalendarComponent,
} from '@fullcalendar/angular';
import { CalendarOptions } from '@fullcalendar/core'; // useful for typechecking
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import Swal from 'sweetalert2';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

/* SERVICIOS */

import { SalasService } from '../../services/salas/salas.service';
import { SocketService } from '../../services/socket/socket.service';
import { EventoCalendarioService } from '../../services/eventoCalendario/evento-calendario.service';

declare var bootstrap: any;

@Inject({
  providedIn: 'root',
})
@Component({
  selector: 'app-screen-calendario',
  standalone: true,
  imports: [FullCalendarModule, RouterLink, CommonModule],
  templateUrl: './screen-calendario.component.html',
  styleUrl: './screen-calendario.component.css',
})
export class ScreenCalendarioComponent implements OnInit {
  @ViewChild('remoteVideo') remoteVideo!: ElementRef<HTMLVideoElement>;

  fullcalendar!: FullCalendarComponent;
  isStreaming: boolean = false;
  salaId: any;
  horaEnFormato12Horas: any;
  offCanvasStatus: boolean = false;
  dataDetailsEvent: any;
  videoSource: any;
  private lastReceivedTimestamp = Date.now();
  private checkInterval!: any;
  logs: any = [];

  private mediaSource!: MediaSource;
  private sourceBuffer: SourceBuffer | null = null;
  private isSourceOpen = false;

  peerConnection!: RTCPeerConnection;
  roomId!: string;
  calendarOptions: CalendarOptions = {
    headerToolbar: {
      start: '',
      center: '',
      end: '',
    },
    views: {
      timeGridFourDay: {
        type: 'timeGrid',
        duration: { days: 1 },
      },
    },
    footerToolbar: false,
    height: '65vh',
    initialView: 'timeGridDay',
    initialDate: new Date(),
    nowIndicator: true,
    now: new Date(),
    slotLabelFormat: {
      hour: 'numeric',
      minute: 'numeric',
      hour12: true, // Mostrar horas en formato de 12 horas (AM/PM)
    },
    locale: 'es',
    eventMinHeight: 70,
    scrollTime: 'now',
    slotDuration: '00:15:00',
    progressiveEventRendering: true,
    themeSystem: 'bootstrap5',
    plugins: [timeGridPlugin, interactionPlugin],
    eventDidMount: this.highlightNowIndicator.bind(this),
    eventContent: this.eventoMove.bind(this),
    allDaySlot: false,
    events: [],
  };

  constructor(
    private _route: ActivatedRoute,
    private _SalasService: SalasService,
    private _router: Router,
    private elementRef: ElementRef,
    private _EventoCalendarioService: EventoCalendarioService,
    private _SocketService: SocketService,
    private sanitizer: DomSanitizer
  ) {
    this._route.params.forEach((params: Params) => {
      this.salaId = params['salaId'];
    });
  }

  ngOnInit(): void {
    this.IndicatorMove();
    this.OnGet();
    this.subscribeRoom();
    this.event();
 
  
  }

  ngAfterViewInit() {
    this.clock();
    this.scrollToNow();
    /* this.iniciarReciboDeVideo() */
    this.initializeMediaSource();
    this.listenForStreamData();
    this.startAutoDetection(); 
  }

  ngOnDestroy() {
    this.cleanup();
    clearInterval(this.checkInterval);
  }

  subscribeRoom() {
    this._SocketService.emitSocket('subscribe-room', { roomId: this.salaId });
  }


  private initializeMediaSource() {
    console.log('Inicializando MediaSource...');
    this.cleanup();

    this.mediaSource = new MediaSource();
    this.sourceBuffer = null;
    this.isSourceOpen = false;

    this.remoteVideo.nativeElement.src = URL.createObjectURL(this.mediaSource);

    this.mediaSource.addEventListener('sourceopen', () => {
      console.log('MediaSource abierto');
      this.isSourceOpen = true;

      if (!this.sourceBuffer) {
        try {
          this.sourceBuffer = this.mediaSource.addSourceBuffer('video/webm; codecs="vp8"');
          console.log('SourceBuffer creado');
        } catch (error) {
          console.error('Error creando SourceBuffer:', error);
        }
      }
    });

    this.mediaSource.addEventListener('sourceended', () => {
      console.warn('MediaSource terminó.');
      this.isSourceOpen = false;
    });

    this.mediaSource.addEventListener('error', (err) => {
      console.error('Error en MediaSource:', err);
      this.cleanup();
      this.initializeMediaSource();
    });
  }

  private listenForStreamData() {
    this._SocketService.trasmision().subscribe((data: ArrayBuffer) => {
      this.lastReceivedTimestamp = Date.now();

      if (!this.isSourceOpen || !this.sourceBuffer) {
        console.warn('SourceBuffer no disponible, reiniciando MediaSource...');
        this.initializeMediaSource();
        return;
      }

      if (!this.sourceBuffer.updating) {
        try {
          this.sourceBuffer.appendBuffer(data);
        } catch (error) {
          console.error('Error al agregar buffer al SourceBuffer:', error);
          this.cleanup();
          this.initializeMediaSource();
        }
      }
    });
  }

  private startAutoDetection() {
    this.checkInterval = setInterval(() => {
      const now = Date.now();
      if (now - this.lastReceivedTimestamp > 5000) { // Si pasan 5 segundos sin recibir datos
        console.warn('Transmisión detenida, reiniciando...');
        this.cleanup();
        this.initializeMediaSource();
      }
    }, 3000); // Verifica cada 3 segundos
  }

  private cleanup() {
    console.log('Limpiando MediaSource...');
    
    if (this.sourceBuffer) {
      try {
        this.sourceBuffer = null;
      } catch (error) {
        console.warn('Error limpiando SourceBuffer:', error);
      }
    }

    if (this.mediaSource && this.mediaSource.readyState === 'open') {
      try {
        this.mediaSource.endOfStream();
      } catch (error) {
        console.warn('Error cerrando MediaSource:', error);
      }
    }

    this.remoteVideo.nativeElement.src = '';
  }
  event() {
    /*     this._SocketService.trasmision().subscribe((stream: MediaStream) => {
      this.isStreaming = true;
      const modal = new bootstrap.Modal(
        this.elementRef.nativeElement.querySelector('#streamVideo'),
        {}
      );
      modal.show();

      this.remoteVideo.srcObject = stream;
    }); */


    
    this._SocketService.newEvent().subscribe((data: any) => {
      console.log(data);
      this.OnGet();
    });
  }



  OnGet() {
    const fechaActual = new Date();
    const año = fechaActual.getFullYear();
    const mes = (fechaActual.getMonth() + 1).toString().padStart(2, '0'); // Sumamos 1 al mes ya que los meses van de 0 a 11
    const dia = fechaActual.getDate().toString().padStart(2, '0');

    this._EventoCalendarioService
      .GetEventScreen(this.salaId, `${año}-${mes}-${dia}`)
      .subscribe(
        (response) => {
          this.calendarOptions.events = response.body;
          console.log(response.body);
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

  highlightNowIndicator(info: any) {
    info.el.classList.add('base-event');
  }

  eventoMove(arg: any) {
    const event = arg.event;
    const now = new Date();

    if (event) {
      const eventStart = event.start;
      const eventEnd = event.end;

      if (eventStart && eventEnd) {
        if (now >= eventStart && now <= eventEnd) {
          this.dataDetailsEvent = event.extendedProps;
          this.openOffcanvas();
          return {
            html: `<div class="fc-event event-gradient">        <div class="content-event">
            <div class="row">
              <div class="col-1">
                <img
                  src="${event.extendedProps.imgUser}"
                  alt=""
                  class="user-img"
                />
              </div>
              <div class="col-6">
                <h6>${event.title}</h6>
                <p >${event.extendedProps.hora_inicial} - ${event.extendedProps.hora_final}</p>
              </div>
            </div>



          </div></div>`,
          };
        } else {
          this.closedOffcanvas();
          return {
            html: `<div class="fc-event event-gradient-no-current"><div class="content-event">
            <div class="row">
              <div class="col-1">
                <img
                  src="${event.extendedProps.imgUser}"
                  alt=""
                  class="user-img"
                />
              </div>
              <div class="col-6">
                <h6>${event.title}</h6>
                <p class="text-muted">${event.extendedProps.hora_inicial} - ${event.extendedProps.hora_final}</p>
              </div>
            </div>



          </div></div>`,
          };
        }
      }
    }

    return {};
  }

  formatDate(fechaOriginal: any) {
    const meses = [
      'ene',
      'feb',
      'mar',
      'abr',
      'may',
      'jun',
      'jul',
      'ago',
      'sep',
      'oct',
      'nov',
      'dic',
    ];
    const dateParts = fechaOriginal.split('-');
    const fecha = new Date(
      Number(dateParts[0]),
      Number(dateParts[1]) - 1,
      Number(dateParts[2])
    );
    const dia = fecha.getDate();
    const mes = meses[fecha.getMonth()];
    return `${dia} de ${mes}`;
  }

  clock() {
    setInterval(() => {
      const ahora = new Date();
      let hora = ahora.getHours();
      const minutos = ahora.getMinutes();
      const periodo = hora >= 12 ? 'PM' : 'AM';

      // Convertir la hora al formato de 12 horas
      hora = hora % 12 || 12;

      // Crear una cadena con la hora en formato de 12 horas
      this.horaEnFormato12Horas =
        hora + ':' + (minutos < 10 ? '0' : '') + minutos + ' ' + periodo;
    }, 1000);
  }

  scrollToNow() {
    /* const now = new Date();
    const scrollToTime = {
      hour: now.getHours(),
      minute: now.getMinutes(),
    };
    console.log(this.fullcalendar?.getApi());
    this.fullcalendar?.getApi()?.scrollToTime(scrollToTime); */
    // Obtén el elemento indicador de tiempo actual
    // Obtén el contenedor del indicador de tiempo
    // Obtén el contenedor del indicador de tiempo
    const scroller = document.querySelector(
      '.fc-scroller.fc-scroller-liquid-absolute'
    ) as HTMLElement;

    if (scroller) {
      // Obtén el indicador de tiempo dentro del contenedor
      const nowIndicator = scroller.querySelector(
        '.fc-timegrid-now-indicator-line'
      );

      if (nowIndicator) {
        // Calcula la posición del indicador de tiempo en relación con el contenedor
        const rect = nowIndicator.getBoundingClientRect();
        const topOffset =
          rect.top + scroller.scrollTop - scroller.offsetHeight / 2 - 120;

        // Desplaza el contenedor para que el indicador de tiempo esté centrado verticalmente en él
        scroller.scrollTo({
          top: topOffset,
          behavior: 'smooth', // Para un desplazamiento suave, si es compatible con el navegador
        });
      }
    }
  }

  IndicatorMove() {
    const ahora = new Date();
    const segundosRestantes = 60 - ahora.getSeconds();

    setInterval(() => {
      const nowColombia = new Date();
      nowColombia.setHours(nowColombia.getHours() - 5);
      const isoDate = nowColombia.toISOString();
      this.calendarOptions.now = isoDate; // Actualiza el 'now' en las opciones del calendario
      this.scrollToNow();
    }, segundosRestantes * 1000);
  }

  openOffcanvas() {
    if (this.offCanvasStatus == false) {
      this.offCanvasStatus = true;
      const openOffCanva = new bootstrap.Offcanvas(
        this.elementRef.nativeElement.querySelector('#viewDetailsEvent'),
        {}
      );
      openOffCanva.show();
    }
  }

  closedOffcanvas() {
    if (this.offCanvasStatus == true) {
      this.offCanvasStatus = false;
      const openOffCanva = new bootstrap.Offcanvas(
        this.elementRef.nativeElement.querySelector('#viewDetailsEvent'),
        {}
      );
      openOffCanva.hide();
    }
  }


}
