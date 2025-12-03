import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogementDonationComponent } from './logement-donation';

describe('LogementDonation', () => {
  let component: LogementDonationComponent;
  let fixture: ComponentFixture<LogementDonationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LogementDonationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LogementDonationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
