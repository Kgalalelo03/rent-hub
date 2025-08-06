import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Observable, BehaviorSubject, combineLatest } from 'rxjs';
import { map, startWith, debounceTime, distinctUntilChanged } from 'rxjs/operators';

import { ListingService, ListingFilters } from '../services/listing';
import { AuthService } from '../../../core/services/auth';
import { Listing } from '../../../shared/models/listing.model';
import { ToastrService } from 'ngx-toastr';

// Angular Material Imports
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatSliderModule } from '@angular/material/slider';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule } from '@angular/material/paginator';

@Component({
  selector: 'app-listing-search',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatSliderModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
    MatPaginatorModule
  ],
  templateUrl: './listing-search.html',
  styleUrls: ['./listing-search.scss']
})
export class ListingSearchComponent implements OnInit {
  searchForm!: FormGroup;
  searchResults$!: Observable<Listing[]>;
  isLoading = false;
  
  private filtersSubject = new BehaviorSubject<ListingFilters>({});
  
  // Filter options
  propertyTypes = ['Apartment', 'House', 'Townhouse', 'Studio', 'Room'];
  cities = ['Cape Town', 'Johannesburg', 'Durban', 'Pretoria', 'Port Elizabeth'];
  sortOptions = [
    { value: 'createdAt', label: 'Newest First' },
    { value: 'price-asc', label: 'Price: Low to High' },
    { value: 'price-desc', label: 'Price: High to Low' },
    { value: 'title', label: 'Title A-Z' }
  ];

  constructor(
    private fb: FormBuilder,
    private listingService: ListingService,
    private authService: AuthService,
    private router: Router,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.setupSearch();
  }

  private initializeForm(): void {
    this.searchForm = this.fb.group({
      searchTerm: [''],
      city: [''],
      propertyType: [''],
      minPrice: [null],
      maxPrice: [null],
      bedrooms: [null],
      bathrooms: [null],
      isVegetarianFriendly: [false],
      sortBy: ['createdAt']
    });
  }

  private setupSearch(): void {
    // Set up reactive search
    this.searchResults$ = combineLatest([
      this.searchForm.valueChanges.pipe(
        startWith(this.searchForm.value),
        debounceTime(300),
        distinctUntilChanged()
      ),
      this.filtersSubject.asObservable()
    ]).pipe(
      map(([formValue, additionalFilters]) => {
        const filters: ListingFilters = {
          ...formValue,
          ...additionalFilters
        };
        return filters;
      }),
      debounceTime(300),
      map(filters => {
        this.performSearch(filters);
        return [];
      })
    );

    // Perform initial search
    this.performSearch({});
  }

  private async performSearch(filters: ListingFilters): Promise<void> {
    this.isLoading = true;
    
    try {
      const results = await this.listingService.searchListings(filters);
      // In a real implementation, you'd update a results observable here
      console.log('Search results:', results);
    } catch (error) {
      console.error('Search error:', error);
      this.toastr.error('Failed to search listings');
    } finally {
      this.isLoading = false;
    }
  }

  onSearch(): void {
    const filters = this.searchForm.value;
    this.filtersSubject.next(filters);
  }

  onClearFilters(): void {
    this.searchForm.reset({
      searchTerm: '',
      city: '',
      propertyType: '',
      minPrice: null,
      maxPrice: null,
      bedrooms: null,
      bathrooms: null,
      isVegetarianFriendly: false,
      sortBy: 'createdAt'
    });
    this.filtersSubject.next({});
  }

  onSaveSearch(): void {
    if (!this.authService.isAuthenticated) {
      this.toastr.warning('Please login to save searches');
      this.router.navigate(['/auth/login']);
      return;
    }

    // In a real app, you'd save the search criteria
    this.toastr.success('Search saved successfully');
  }

  async toggleFavorite(listing: Listing): Promise<void> {
    const user = this.authService.getCurrentUser();
    if (!user) {
      this.toastr.warning('Please login to add favorites');
      this.router.navigate(['/auth/login']);
      return;
    }

    try {
      const isFavorited = await this.listingService.isListingFavorited(listing.id, user.uid);
      
      if (isFavorited) {
        await this.listingService.removeFavorite(listing.id, user.uid);
        this.toastr.success('Removed from favorites');
      } else {
        await this.listingService.addFavorite(listing.id, user.uid);
        this.toastr.success('Added to favorites');
      }
    } catch (error: any) {
      this.toastr.error('Failed to update favorites');
    }
  }

  viewListing(listingId: string): void {
    this.router.navigate(['/listings', listingId]);
  }
}
