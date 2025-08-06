// src/app/shared/models/listing.model.ts
export interface Listing {
  id: string;
  title: string;
  description: string;
  price: number;
  address: string;
  city: string;
  state?: string;
  zipCode?: string;
  bedrooms: number;
  bathrooms: number;
  area?: number; // Keep for backward compatibility
  size?: number; // New property for size in m²
  propertyType: string;
  amenities: string[];
  furnished?: boolean;
  vegetarianFriendly?: boolean;
  isVegetarianFriendly?: boolean; // Alternative naming
  images: string[];
  parking?: number;
  availableFrom?: Date;
  leaseDuration?: string;
  
  // Owner information
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  
  // Contact information (for listing creation)
  contactName?: string;
  contactPhone?: string;
  contactEmail?: string;
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  viewCount: number;
  favoriteCount: number;
  
  // Legacy fields for backward compatibility
  userId?: string;
  userEmail?: string;
}