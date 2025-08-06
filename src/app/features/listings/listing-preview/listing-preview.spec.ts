import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListingPreview } from './listing-preview';

describe('ListingPreview', () => {
  let component: ListingPreview;
  let fixture: ComponentFixture<ListingPreview>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListingPreview]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListingPreview);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
