import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ListingService } from '../services/listing';
import { AuthService } from '../../../core/services/auth';
import { Listing } from '../../../shared/models/listing.model';
import { ToastrService } from 'ngx-toastr';

// Angular Material Imports
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-listing-preview',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './listing-preview.html',
  styleUrls: ['./listing-preview.scss']
})
export class ListingPreview implements OnInit {
  listingData: Partial<Listing> | null = null;
  isSubmitting = false;
  imagePreviewUrls: string[] = [];

  constructor(
    private router: Router,
    private listingService: ListingService,
    private authService: AuthService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.loadPreviewData();
  }

  private loadPreviewData(): void {
    // Get listing data from session storage (set by create component)
    const storedData = sessionStorage.getItem('listingPreviewData');
    if (storedData) {
      this.listingData = JSON.parse(storedData);
      
      // Load image preview URLs if available
      const storedImages = sessionStorage.getItem('listingPreviewImages');
      if (storedImages) {
        this.imagePreviewUrls = JSON.parse(storedImages);
      }
    } else {
      // No preview data available, redirect to create form
      this.toastr.warning('No listing data found. Please fill out the form first.');
      this.router.navigate(['/listings/create']);
    }
  }

  async onSubmit(): Promise<void> {
    if (!this.listingData) {
      this.toastr.error('No listing data to submit');
      return;
    }

    this.isSubmitting = true;

    try {
      // Get current user
      const user = this.authService.getCurrentUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      // Prepare listing data
      const listingToSubmit: Omit<Listing, 'id'> = {
        ...this.listingData as Omit<Listing, 'id'>,
        ownerId: user.uid,
        ownerName: user.displayName || user.email || 'Anonymous',
        ownerEmail: user.email || '',
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
        viewCount: 0,
        favoriteCount: 0
      };

      // Submit the listing
      const listingId = await this.listingService.createListing(listingToSubmit);
      
      // Clear session storage
      sessionStorage.removeItem('listingPreviewData');
      sessionStorage.removeItem('listingPreviewImages');
      
      this.toastr.success('Listing created successfully!');
      this.router.navigate(['/listings', listingId]);
      
    } catch (error: any) {
      console.error('Error creating listing:', error);
      this.toastr.error(error.message || 'Failed to create listing');
    } finally {
      this.isSubmitting = false;
    }
  }

  onEdit(): void {
    // Navigate back to create form (data is preserved in session storage)
    this.router.navigate(['/listings/create']);
  }

  onCancel(): void {
    // Clear session storage and navigate to home
    sessionStorage.removeItem('listingPreviewData');
    sessionStorage.removeItem('listingPreviewImages');
    this.router.navigate(['/home']);
  }
}
