import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DonationsAdmin } from './donations-admin';

describe('DonationsAdmin', () => {
  let component: DonationsAdmin;
  let fixture: ComponentFixture<DonationsAdmin>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DonationsAdmin]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DonationsAdmin);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
