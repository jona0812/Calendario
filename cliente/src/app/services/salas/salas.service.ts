import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SalasService {

  private url: any

  constructor(private http: HttpClient) {
    this.url = environment.url
   }

  Get():Observable<any>{
    return this.http.get(`${this.url}/get-salas`)
  }
  GetSala(_id: any):Observable<any>{
    return this.http.get(`${this.url}/get-sala/${_id}`)
  }

  Post(data: any):Observable<any>{
    return this.http.post(`${this.url}/post-sala`, data)
  }

  Delete(_id: any):Observable<any>{
    return this.http.delete(`${this.url}/delete-sala/${_id}`)
  }

}
