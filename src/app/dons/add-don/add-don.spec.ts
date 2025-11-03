import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddDon } from './add-don';

describe('AddDon', () => {
  let component: AddDon;
  let fixture: ComponentFixture<AddDon>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddDon]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddDon);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
