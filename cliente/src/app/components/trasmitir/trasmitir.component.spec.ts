import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TrasmitirComponent } from './trasmitir.component';

describe('TrasmitirComponent', () => {
  let component: TrasmitirComponent;
  let fixture: ComponentFixture<TrasmitirComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrasmitirComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TrasmitirComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
