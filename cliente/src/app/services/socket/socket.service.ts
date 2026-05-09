import { Injectable } from '@angular/core';
import { io } from 'socket.io-client';
import { BehaviorSubject, Observable } from 'rxjs';

import { environment } from "../../../environments/environment";

@Injectable({
  providedIn: 'root',
})
export class SocketService {
  url: any ;
  socket: any;

  private isConnectedSubject: BehaviorSubject<boolean> =
    new BehaviorSubject<boolean>(false);
  public isConnected$: Observable<boolean> =
    this.isConnectedSubject.asObservable();

  constructor() {
    this.url = environment.socketUrl
    this.socket = io(this.url, {
      transports: ['websocket', 'polling', 'flashsocket'],
      timeout: 30000,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
    });
    // Escuchar eventos de conexión y desconexión
    this.socket.on('connect', () => this.handleConnection(true));
    this.socket.on('disconnect', () => this.handleConnection(false));
  }

  // Método privado para manejar cambios de conexión
  private handleConnection(connected: boolean): void {
    this.isConnectedSubject.next(connected);
  }

  // Método para verificar el estado de la conexión
  isConnected(): boolean {
    return this.socket.connected;
  }

  emitSocket(event: any, data: any) {
    this.socket.emit(event, data);
  }

  trasmision(): Observable<ArrayBuffer> {
    return new Observable<ArrayBuffer>((observer) => {
      this.socket.on('screenData', (msg: any) => {
        console.log('Tipo de datos recibidos:', typeof msg);
        console.log('Datos recibidos:', msg);
  
        // Verificamos si msg.data es un ArrayBuffer
        if (msg && msg.data instanceof ArrayBuffer) {
          observer.next(msg.data); // Emitimos el ArrayBuffer directamente desde msg.data
        } else {
          console.error('Datos recibidos no contienen un ArrayBuffer');
          observer.error('Datos no contienen un ArrayBuffer');
        }
      });
    });
  }
  
  

  newEvent() {
    return new Observable((observer) => {
      this.socket.on('new-event', (msg: any) => {
        observer.next(msg);
      });
    });
  }

  iceCandidate() {
    return new Observable((observer) => {
      this.socket.on('iceCandidateRecept', (msg: any) => {
        observer.next(msg);
      });
    });
  }

  subscribedRoom(): Observable<ArrayBuffer> {
    return new Observable((observer) => {
      this.socket.on('subcribed-room', (msg: ArrayBuffer) => {
        observer.next(msg);
      });
    });
  }



}
