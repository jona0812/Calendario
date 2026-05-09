import { TestBed } from '@angular/core/testing';

import { TramitirService } from './tramitir.service';

describe('TramitirService', () => {
  let service: TramitirService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TramitirService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
