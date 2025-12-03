import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EducationDonation } from './education-donation';

describe('EducationDonation', () => {
  let component: EducationDonation;
  let fixture: ComponentFixture<EducationDonation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EducationDonation]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EducationDonation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
