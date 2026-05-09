import { TestBed } from '@angular/core/testing';

import { EventoCalendarioService } from './evento-calendario.service';

describe('EventoCalendarioService', () => {
  let service: EventoCalendarioService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EventoCalendarioService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
