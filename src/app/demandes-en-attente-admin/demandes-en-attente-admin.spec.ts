import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DemandesEnAttenteAdminComponent } from './demandes-en-attente-admin';

describe('DemandesEnAttenteAdmin', () => {
  let component: DemandesEnAttenteAdminComponent;
  let fixture: ComponentFixture<DemandesEnAttenteAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DemandesEnAttenteAdminComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DemandesEnAttenteAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
