import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VetementDonation } from './vetement-donation';

describe('VetementDonation', () => {
  let component: VetementDonation;
  let fixture: ComponentFixture<VetementDonation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VetementDonation]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VetementDonation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
