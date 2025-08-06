import { TestBed } from '@angular/core/testing';

import { TestUtils } from './test-utils';

describe('TestUtils', () => {
  let service: TestUtils;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TestUtils);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
