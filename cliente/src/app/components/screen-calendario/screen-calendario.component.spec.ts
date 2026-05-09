import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ScreenCalendarioComponent } from './screen-calendario.component';

describe('ScreenCalendarioComponent', () => {
  let component: ScreenCalendarioComponent;
  let fixture: ComponentFixture<ScreenCalendarioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScreenCalendarioComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ScreenCalendarioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
