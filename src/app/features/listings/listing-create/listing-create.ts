import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { Router } from '@angular/router';
import { ListingService } from '../services/listing';
import { AuthService } from '../../../core/services/auth';
import { ToastrService } from 'ngx-toastr';

// Angular Material Imports
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatStepperModule } from '@angular/material/stepper';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';

@Component({
  selector: 'app-listing-create',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatRadioModule,
    MatButtonModule,
    MatIconModule,
    MatStepperModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatDividerModule
  ],
  templateUrl: './listing-create.html',
  styleUrls: ['./listing-create.scss']
})
export class ListingCreateComponent implements OnInit {
  listingForm!: FormGroup;
  selectedImages: File[] = [];
  imagePreviewUrls: string[] = [];
  isLoading = false;
  isSubmitting = false;

  // Predefined amenities list
  availableAmenities = [
    'Air Conditioning', 'Heating', 'WiFi', 'Parking', 'Gym', 'Pool', 
    'Laundry', 'Dishwasher', 'Microwave', 'Refrigerator', 'Balcony', 
    'Garden', 'Pet Friendly', 'Security', 'Elevator', 'Storage'
  ];

  // US States for dropdown
  states = [
    'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
    'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
    'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
    'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
    'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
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
    // Redirect if not authenticated
    if (!this.authService.isAuthenticated) {
      this.router.navigate(['/auth/login']);
    }
  }

  private initializeForm(): void {
    this.listingForm = this.fb.group({
      // Basic Information
      title: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],
      description: ['', [Validators.required, Validators.minLength(20), Validators.maxLength(1000)]],
      
      // Location
      address: ['', [Validators.required, Validators.minLength(5)]],
      city: ['', [Validators.required, Validators.minLength(2)]],
      state: ['', Validators.required],
      zipCode: ['', [Validators.required, Validators.pattern(/^\d{5}(-\d{4})?$/)]],
      
      // Property Details
      price: ['', [Validators.required, Validators.min(1)]],
      propertyType: ['', [Validators.required, Validators.min(1)]],
      bedrooms: ['', [Validators.required, Validators.min(0)]],
      bathrooms: ['', [Validators.required, Validators.min(0)]],
      area: ['', [Validators.required, Validators.min(1)]],
      parking: ['', [Validators.required, Validators.min(1)]],
      leaseDuration: ['', [Validators.required, Validators.min(1)]],
      availableFrom: ['', [Validators.required, Validators.min(1)]],
      
      // Property Features
      furnished: [false],
      vegetarianFriendly: ['', Validators.required], // Radio button: yes/no/no-preference
      
      // Amenities (FormArray for checkboxes)
      amenities: this.fb.array([]),
      
      // Contact Information
      contactName: ['', Validators.required],
      contactPhone: ['', [Validators.required, Validators.pattern(/^\(\d{3}\) \d{3}-\d{4}$/)]],
      contactEmail: ['', [Validators.required, Validators.email]]
    });

    // Initialize amenities FormArray
    this.initializeAmenities();
    
    // Pre-fill contact information from user profile
    this.prefillContactInfo();
  }

  private initializeAmenities(): void {
    const amenitiesArray = this.listingForm.get('amenities') as FormArray;
    this.availableAmenities.forEach(() => {
      amenitiesArray.push(this.fb.control(false));
    });
  }

  private prefillContactInfo(): void {
    const currentUser = this.authService.currentUser;
    if (currentUser) {
      this.listingForm.patchValue({
        contactName: currentUser.displayName || '',
        contactEmail: currentUser.email || ''
      });
    }
  }

  // Image handling methods
  onImageSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      const files = Array.from(input.files);
      
      // Validate file types and sizes
      const validFiles = files.filter(file => {
        const isValidType = file.type.startsWith('image/');
        const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB limit
        return isValidType && isValidSize;
      });

      if (validFiles.length !== files.length) {
        alert('Some files were rejected. Please ensure all files are images under 5MB.');
      }

      // Limit to 10 images
      const totalImages = this.selectedImages.length + validFiles.length;
      if (totalImages > 10) {
        alert('Maximum 10 images allowed. Some files were not added.');
        validFiles.splice(10 - this.selectedImages.length);
      }

      // Add new files
      this.selectedImages.push(...validFiles);
      
      // Generate preview URLs
      validFiles.forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
          this.imagePreviewUrls.push(e.target?.result as string);
        };
        reader.readAsDataURL(file);
      });
    }
  }

  removeImage(index: number): void {
    this.selectedImages.splice(index, 1);
    this.imagePreviewUrls.splice(index, 1);
  }

  // Form submission
  async onSubmit(): Promise<void> {
    if (this.listingForm.valid) {
      this.isLoading = true;
      
      try {
        const formValue = this.listingForm.value;
        
        // Process amenities
        const selectedAmenities = this.availableAmenities.filter(
          (_, index) => formValue.amenities[index]
        );

        // Get current user info
        const currentUser = this.authService.getCurrentUser();
        if (!currentUser) {
          this.toastr.error('You must be logged in to create a listing');
          return;
        }

        // Prepare listing data
        const listingData = {
          title: formValue.title,
          description: formValue.description,
          address: formValue.address,
          city: formValue.city,
          state: formValue.state,
          zipCode: formValue.zipCode,
          price: Number(formValue.price),
          bedrooms: Number(formValue.bedrooms),
          bathrooms: Number(formValue.bathrooms),
          area: Number(formValue.area),
          propertyType: formValue.propertyType || 'apartment', // Add default if not in form
          furnished: formValue.furnished,
          vegetarianFriendly: formValue.vegetarianFriendly === 'yes',
          amenities: selectedAmenities,
          images: [], // TODO: Implement image upload to Firebase Storage
          contactName: formValue.contactName,
          contactPhone: formValue.contactPhone,
          contactEmail: formValue.contactEmail,
          // Required owner information
          ownerId: currentUser.uid,
          ownerName: currentUser.displayName || formValue.contactName,
          ownerEmail: currentUser.email || formValue.contactEmail,
          // Required metadata
          createdAt: new Date(),
          updatedAt: new Date(),
          isActive: true,
          viewCount: 0,
          favoriteCount: 0
        };

        // Create listing
        const listingId = await this.listingService.createListing(listingData);
        
        // Navigate to preview or listing detail
        this.router.navigate(['/listings/preview'], { 
          queryParams: { id: listingId } 
        });
        
      } catch (error) {
        console.error('Error creating listing:', error);
      } finally {
        this.isLoading = false;
      }
    } else {
      this.markFormGroupTouched();
    }
  }

  // Preview functionality
  onPreview(): void {
    if (this.listingForm.valid) {
      // Store form data in session storage for preview
      sessionStorage.setItem('listingPreview', JSON.stringify(this.listingForm.value));
      sessionStorage.setItem('listingImages', JSON.stringify(this.imagePreviewUrls));
      
      this.router.navigate(['/listings/preview']);
    } else {
      this.markFormGroupTouched();
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.listingForm.controls).forEach(key => {
      const control = this.listingForm.get(key);
      if (control) {
        control.markAsTouched();
        
        // Handle FormArray controls
        if (control instanceof FormArray) {
          control.controls.forEach(arrayControl => {
            arrayControl.markAsTouched();
          });
        }
      }
    });
  }

  // Utility methods
  formatPhoneNumber(event: Event): void {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '');
    
    if (value.length >= 6) {
      value = `(${value.slice(0, 3)}) ${value.slice(3, 6)}-${value.slice(6, 10)}`;
    } else if (value.length >= 3) {
      value = `(${value.slice(0, 3)}) ${value.slice(3)}`;
    }
    
    input.value = value;
    this.listingForm.get('contactPhone')?.setValue(value);
  }

  // Getter methods for form validation
  get title() { return this.listingForm.get('title'); }
  get description() { return this.listingForm.get('description'); }
  get address() { return this.listingForm.get('address'); }
  get city() { return this.listingForm.get('city'); }
  get state() { return this.listingForm.get('state'); }
  get zipCode() { return this.listingForm.get('zipCode'); }
  get price() { return this.listingForm.get('price'); }
  get bedrooms() { return this.listingForm.get('bedrooms'); }
  get bathrooms() { return this.listingForm.get('bathrooms'); }
  get area() { return this.listingForm.get('area'); }
  get contactName() { return this.listingForm.get('contactName'); }
  get contactPhone() { return this.listingForm.get('contactPhone'); }
  get contactEmail() { return this.listingForm.get('contactEmail'); }
  get amenitiesArray() { return this.listingForm.get('amenities') as FormArray; }
}
