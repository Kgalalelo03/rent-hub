import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { ListingService, ListingFilters } from '../services/listing';
import { Listing } from '../../../shared/models/listing.model';
import { Observable, BehaviorSubject, combineLatest } from 'rxjs';
import { map, startWith, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { AuthService } from '../../../core/services/auth';
import { ToastrService } from 'ngx-toastr';

// Angular Material Imports
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatToolbarModule } from '@angular/material/toolbar';

@Component({
  selector: 'app-listing-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatChipsModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    MatToolbarModule
  ],
  templateUrl: './listing-list.html',
  styleUrls: ['./listing-list.scss']
})
export class ListingListComponent implements OnInit {
  // Data properties
  featuredListings$!: Observable<Listing[]>;
  allListings$!: Observable<Listing[]>;
  displayedListings$!: Observable<Listing[]>;
  isLoading = false;
  currentPage = 1;
  filterForm!: FormGroup;
  private filtersSubject = new BehaviorSubject<ListingFilters>({});
  
  // Pagination
  pageSize = 12;
  pageIndex = 0;
  totalListings = 0;

  // Sort options
  sortOptions = [
    { value: 'createdAt', label: 'Newest First' },
    { value: 'price-asc', label: 'Price: Low to High' },
    { value: 'price-desc', label: 'Price: High to Low' },
    { value: 'title', label: 'Title A-Z' }
  ];

  constructor(
    private listingService: ListingService,
    public authService: AuthService,
    private fb: FormBuilder,
    private toastr: ToastrService
  ) {
    this.initializeFilterForm();
  }

  ngOnInit(): void {
    this.loadFeaturedListings();
    this.setupListingsWithFilters();
    this.setupFilterSubscription();
  }

  private initializeFilterForm(): void {
    this.filterForm = this.fb.group({
      searchTerm: [''],
      minPrice: [''],
      maxPrice: [''],
      bedrooms: [''],
      bathrooms: [''],
      furnished: [false],
      vegetarianFriendly: [false],
      city: [''],
      sortBy: ['newest']
    });
  }

  private loadFeaturedListings(): void {
    this.featuredListings$ = this.listingService.getFeaturedListings(5);
  }

  private setupListingsWithFilters(): void {
    this.allListings$ = combineLatest([
      this.listingService.getListings(),
      this.filtersSubject.asObservable()
    ]).pipe(
      map(([listings, filters]) => this.applyFiltersAndSort(listings, filters)),
      map(listings => {
        this.totalListings = listings.length;
        this.isLoading = false;
        return listings;
      })
    );

    this.displayedListings$ = this.allListings$.pipe(
      map(listings => this.paginateListings(listings))
    );
  }

  private setupFilterSubscription(): void {
    this.filterForm.valueChanges.pipe(
      startWith(this.filterForm.value),
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(formValue => {
      const filters: ListingFilters = {
        searchTerm: formValue.searchTerm || undefined,
        minPrice: formValue.minPrice || undefined,
        maxPrice: formValue.maxPrice || undefined,
        bedrooms: formValue.bedrooms || undefined,
        bathrooms: formValue.bathrooms || undefined,
        furnished: formValue.furnished || undefined,
        vegetarianFriendly: formValue.vegetarianFriendly || undefined,
        city: formValue.city || undefined
      };
      
      this.filtersSubject.next(filters);
      this.pageIndex = 0; // Reset to first page when filters change
    });
  }

  private applyFiltersAndSort(listings: Listing[], filters: ListingFilters): Listing[] {
    let filteredListings = [...listings];

    // Apply search filter
    if (filters.searchTerm) {
      const searchTerm = filters.searchTerm.toLowerCase();
      filteredListings = filteredListings.filter(listing =>
        listing.title.toLowerCase().includes(searchTerm) ||
        listing.description.toLowerCase().includes(searchTerm) ||
        listing.address.toLowerCase().includes(searchTerm) ||
        listing.city.toLowerCase().includes(searchTerm)
      );
    }

    // Apply other filters
    if (filters.minPrice) {
      filteredListings = filteredListings.filter(listing => listing.price >= filters.minPrice!);
    }
    if (filters.maxPrice) {
      filteredListings = filteredListings.filter(listing => listing.price <= filters.maxPrice!);
    }
    if (filters.bedrooms) {
      filteredListings = filteredListings.filter(listing => listing.bedrooms === filters.bedrooms);
    }
    if (filters.bathrooms) {
      filteredListings = filteredListings.filter(listing => listing.bathrooms === filters.bathrooms);
    }
    if (filters.furnished !== undefined) {
      filteredListings = filteredListings.filter(listing => listing.furnished === filters.furnished);
    }
    if (filters.vegetarianFriendly !== undefined) {
      filteredListings = filteredListings.filter(listing => listing.vegetarianFriendly === filters.vegetarianFriendly);
    }
    if (filters.city) {
      filteredListings = filteredListings.filter(listing => 
        listing.city.toLowerCase().includes(filters.city!.toLowerCase())
      );
    }

    // Apply sorting
    const sortBy = this.filterForm.get('sortBy')?.value || 'newest';
    return this.sortListings(filteredListings, sortBy);
  }

  private sortListings(listings: Listing[], sortBy: string): Listing[] {
    switch (sortBy) {
      case 'oldest':
        return listings.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      case 'price-low':
        return listings.sort((a, b) => a.price - b.price);
      case 'price-high':
        return listings.sort((a, b) => b.price - a.price);
      case 'bedrooms':
        return listings.sort((a, b) => b.bedrooms - a.bedrooms);
      case 'newest':
      default:
        return listings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  }

  private paginateListings(listings: Listing[]): Listing[] {
    const startIndex = this.pageIndex * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return listings.slice(startIndex, endIndex);
  }

  // Event handlers
  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
  }

  async onToggleFavorite(listingId: string): Promise<void> {
    await this.listingService.toggleFavorite(listingId);
  }

  isFavorite(listingId: string): boolean {
    return this.listingService.isFavorite(listingId);
  }

  clearFilters(): void {
    this.filterForm.reset({
      searchTerm: '',
      minPrice: '',
      maxPrice: '',
      bedrooms: '',
      bathrooms: '',
      furnished: false,
      vegetarianFriendly: false,
      city: '',
      sortBy: 'newest'
    });
  }

  // Utility methods
  formatPrice(price: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(price);
  }

  getListingImageUrl(listing: Listing): string {
    return listing.images && listing.images.length > 0 
      ? listing.images[0] 
      : '/assets/images/placeholder-apartment.jpg';
  }
}