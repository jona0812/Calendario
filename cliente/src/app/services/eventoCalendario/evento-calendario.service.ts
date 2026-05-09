import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class EventoCalendarioService {
  private url: any;

  constructor(private http: HttpClient) {
    this.url = environment.url
  }

  Get(salaId: any): Observable<any> {
    return this.http.get(`${this.url}/get-eventos/${salaId}`);
  }

  GetEventScreen(salaId: any, fecha: any): Observable<any> {
    return this.http.get(`${this.url}/screen/get-eventos/${salaId}/${fecha}`);
  }

  Post(data: any): Observable<any> {
    return this.http.post(`${this.url}/post-evento`, data);
  }

  Put(data: any): Observable<any> {
    return this.http.put(`${this.url}/put-evento`, data);
  }

  Delete(_id: any): Observable<any> {
    return this.http.delete(`${this.url}/delete-evento/${_id}`);
  }

  GetEvento(_id: any): Observable<any> {
    return this.http.get(`${this.url}/get-evento/${_id}`);
  }


  PostValidarDisponibilidad(data: any): Observable<any> {
    return this.http.post(`${this.url}/post-validar-disponibilidad`, data);
  }
}
