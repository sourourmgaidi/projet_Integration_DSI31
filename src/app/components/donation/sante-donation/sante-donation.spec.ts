import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SanteDonation } from './sante-donation';

describe('SanteDonation', () => {
  let component: SanteDonation;
  let fixture: ComponentFixture<SanteDonation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SanteDonation]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SanteDonation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
