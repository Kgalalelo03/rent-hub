import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListingSearch } from './listing-search';

describe('ListingSearch', () => {
  let component: ListingSearch;
  let fixture: ComponentFixture<ListingSearch>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListingSearch]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListingSearch);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
