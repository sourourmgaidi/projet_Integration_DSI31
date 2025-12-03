import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ArgentDonation } from './argent-donation';

describe('ArgentDonation', () => {
  let component: ArgentDonation;
  let fixture: ComponentFixture<ArgentDonation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ArgentDonation]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ArgentDonation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
