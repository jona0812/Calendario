import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CalendarioSalasComponent } from './calendario-salas.component';

describe('CalendarioSalasComponent', () => {
  let component: CalendarioSalasComponent;
  let fixture: ComponentFixture<CalendarioSalasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CalendarioSalasComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CalendarioSalasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
