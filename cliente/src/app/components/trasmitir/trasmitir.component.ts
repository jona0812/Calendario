import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { ActivatedRoute, RouterLink, Router, Params } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CommonModule } from '@angular/common';

import Swal from 'sweetalert2';
/* SERVICIOS */

import { TramitirService } from '../../services/trasmitir/tramitir.service';
import { SocketService } from '../../services/socket/socket.service';


declare var ImageCapture: any;

@Component({
  selector: 'app-trasmitir',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './trasmitir.component.html',
  styleUrl: './trasmitir.component.css',
})
export class TrasmitirComponent implements OnInit {
  @ViewChild('preview', { static: true }) previewVideo!: ElementRef;
  verificationForm: FormGroup; // Define el FormGroup
  roomId: any;

  isStreaming: boolean = false;
  screenStream!: MediaStream;
  private mediaRecorder!: MediaRecorder;
  peerConnection!: RTCPeerConnection;

  constructor(
    private formBuilder: FormBuilder,
    private _TramitirService: TramitirService,
    private _SocketService: SocketService
  ) {
    // Inyecta FormBuilder
    this.verificationForm = this.formBuilder.group({
      digit1: ['', Validators.required],
      digit2: ['', Validators.required],
      digit3: ['', Validators.required],
      digit4: ['', Validators.required],
      digit5: ['', Validators.required],
      digit6: ['', Validators.required],
    });
  }

  focusNextInput(index: number) {
    if (index < 6) {
      document.getElementById(`digit${index + 2}`)?.focus();
    }
  }

  ngOnDestroy(): void {
    if (this.screenStream) {
      this.screenStream.getTracks().forEach(track => track.stop());
    }
  }

  ngOnInit(): void {
    this.initPeer();
  }

  OnSubmit() {
    const digit1 = this.verificationForm.get('digit1')?.value;
    const digit2 = this.verificationForm.get('digit2')?.value;
    const digit3 = this.verificationForm.get('digit3')?.value;
    const digit4 = this.verificationForm.get('digit4')?.value;
    const digit5 = this.verificationForm.get('digit5')?.value;
    const digit6 = this.verificationForm.get('digit6')?.value;
    const verificationCode =
      digit1 + digit2 + digit3 + digit4 + digit5 + digit6;
    let data = {
      codigo: parseInt(verificationCode),
    };

    this._TramitirService.Post(data).subscribe(
      (response) => {
        this.roomId = response.body.sala_id;
        this.subscribeRoom();
        this.verificationForm.reset();
        /*   this.startScreenShare(); */
      },
      (error) => {
        var errorMessage = <any>error;

        if (errorMessage != null) {
          var body = error.error;
          console.log(body.body.message);
          if (error.status == 404) {
            this.verificationForm.reset();
            const Toast = Swal.mixin({
              toast: true,
              position: 'top',
              showConfirmButton: false,
              timer: 4000,
              timerProgressBar: true,
            });

            Toast.fire({
              icon: 'info',
              title: body.body.message,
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
  subscribeRoom() {
    this._SocketService.emitSocket('subscribe-room', { roomId: this.roomId });
  }

  async initPeer() {
    navigator.mediaDevices.getDisplayMedia({ video: true, })
      .then(stream => {
        this.screenStream = stream;
        this.mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
        this.mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            this._SocketService.emitSocket('remoteStream', event.data); // Enviamos los datos del flujo de video al servidor
          }
        };
        this.mediaRecorder.start(250); // Grabamos el video cada segundo
      })
      .catch(error => {
        console.error('Error al capturar la pantalla:', error);
      });
  }

}
