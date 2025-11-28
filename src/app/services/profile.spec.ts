import { TestBed } from '@angular/core/testing';

import { UserProfile } from './profile';

describe('Profile', () => {
  let service: UserProfile;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Profile);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
