import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NourritureDonation } from './nourriture-donation';

describe('NourritureDonation', () => {
  let component: NourritureDonation;
  let fixture: ComponentFixture<NourritureDonation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NourritureDonation]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NourritureDonation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
