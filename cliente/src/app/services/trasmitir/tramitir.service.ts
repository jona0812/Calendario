import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';


import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TramitirService {
  private url: any

  constructor(private http: HttpClient) {
    this.url = environment.url
   }

  Post(data: any):Observable<any>{
    return this.http.post(`${this.url}/post-trasmitir`, data)
  }
}
