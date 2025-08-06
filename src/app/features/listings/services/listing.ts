import { Injectable, inject, Injector, runInInjectionContext } from '@angular/core';
import { Firestore, collection, collectionData, doc, docData, addDoc, updateDoc, deleteDoc, query, where, orderBy, limit, increment, setDoc, getDoc, getDocs, CollectionReference, DocumentData } from '@angular/fire/firestore';
import { Listing } from '../../../shared/models/listing.model';
import { AuthService } from '../../../core/services/auth';
import { Observable, BehaviorSubject, firstValueFrom, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';

export interface ListingFilters {
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  bathrooms?: number;
  furnished?: boolean;
  vegetarianFriendly?: boolean;
  city?: string;
  searchTerm?: string;
  propertyType?: string;
  sortBy?: string;
  isVegetarianFriendly?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ListingService {
  private firestore: Firestore = inject(Firestore);
  private authService: AuthService = inject(AuthService);
  private toastr: ToastrService = inject(ToastrService);
  private injector = inject(Injector);
  
  private favoritesSubject = new BehaviorSubject<string[]>([]);
  public favorites$ = this.favoritesSubject.asObservable();
  private listingsCollection!: CollectionReference<DocumentData>;

  constructor() {
    runInInjectionContext(this.injector, () => {
      this.listingsCollection = collection(this.firestore, 'listings');
      this.loadUserFavorites();
    });
  }

  // Get all listings with optional filters
  getListings(filters?: ListingFilters): Observable<Listing[]> {
    let q = runInInjectionContext(this.injector, () => query(this.listingsCollection, orderBy('createdAt', 'desc')));
    
    if (filters?.minPrice !== undefined) {
      q = runInInjectionContext(this.injector, () => query(q, where('price', '>=', filters.minPrice)));
    }
    if (filters?.maxPrice !== undefined) {
      q = runInInjectionContext(this.injector, () => query(q, where('price', '<=', filters.maxPrice)));
    }
    if (filters?.bedrooms !== undefined) {
      q = runInInjectionContext(this.injector, () => query(q, where('bedrooms', '==', filters.bedrooms)));
    }
    if (filters?.bathrooms !== undefined) {
      q = runInInjectionContext(this.injector, () => query(q, where('bathrooms', '==', filters.bathrooms)));
    }
    if (filters?.furnished !== undefined) {
      q = runInInjectionContext(this.injector, () => query(q, where('furnished', '==', filters.furnished)));
    }
    if (filters?.vegetarianFriendly !== undefined) {
      q = runInInjectionContext(this.injector, () => query(q, where('vegetarianFriendly', '==', filters.vegetarianFriendly)));
    }
    if (filters?.city) {
      q = runInInjectionContext(this.injector, () => query(q, where('city', '==', filters.city)));
    }

    return runInInjectionContext(this.injector, () => 
      collectionData(q, { idField: 'id' as any }) as Observable<Listing[]>
    );
  }

  // Get featured listings for carousel
  getFeaturedListings(limitCount: number = 5): Observable<Listing[]> {
    const listingsRef = runInInjectionContext(this.injector, () => collection(this.firestore, 'listings'));
    const q = runInInjectionContext(this.injector, () => query(listingsRef, orderBy('createdAt', 'desc'), limit(limitCount)));
    
    return runInInjectionContext(this.injector, () => 
      collectionData(q, { idField: 'id' as any }) as Observable<Listing[]>
    );
  }

  // Get single listing by ID
  getListing(id: string): Observable<Listing | undefined> {
    const listingRef = runInInjectionContext(this.injector, () => doc(this.firestore, `listings/${id}`));
    
    return runInInjectionContext(this.injector, () => 
      docData(listingRef, { idField: 'id' }) as Observable<Listing | undefined>
    );
  }

  // Get listing by ID (alias for getListing)
  async getListingById(id: string): Promise<Listing | null> {
    return runInInjectionContext(this.injector, async () => {
      const listing = await firstValueFrom(this.getListing(id));
      return listing || null;
    });
  }

  // Create new listing
  async createListing(listing: Omit<Listing, 'id'>): Promise<string> {
    return runInInjectionContext(this.injector, async () => {
      try {
        const docRef = await addDoc(this.listingsCollection, {
          ...listing,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        this.toastr.success('Listing created successfully!');
        return docRef.id;
      } catch (error: any) {
        this.toastr.error('Failed to create listing');
        throw error;
      }
    });
  }

  // Increment view count
  async incrementViewCount(listingId: string): Promise<void> {
    return runInInjectionContext(this.injector, async () => {
      try {
        const listingRef = doc(this.firestore, 'listings', listingId);
        await updateDoc(listingRef, {
          viewCount: increment(1)
        });
      } catch (error) {
        console.error('Error incrementing view count:', error);
      }
    });
  }

  // Check if listing is favorited by user
  async isListingFavorited(listingId: string, userId: string): Promise<boolean> {
    return runInInjectionContext(this.injector, async () => {
      try {
        const favoriteRef = doc(this.firestore, 'favorites', `${userId}_${listingId}`);
        const favoriteSnap = await getDoc(favoriteRef);
        return favoriteSnap.exists();
      } catch (error) {
        console.error('Error checking favorite status:', error);
        return false;
      }
    });
  }

  // Add listing to favorites
  async addFavorite(listingId: string, userId: string): Promise<void> {
    return runInInjectionContext(this.injector, async () => {
      try {
        const favoriteRef = doc(this.firestore, 'favorites', `${userId}_${listingId}`);
        await setDoc(favoriteRef, {
          userId,
          listingId,
          createdAt: new Date()
        });

        // Increment favorite count on listing
        const listingRef = doc(this.firestore, 'listings', listingId);
        await updateDoc(listingRef, {
          favoriteCount: increment(1)
        });
      } catch (error) {
        console.error('Error adding favorite:', error);
        throw error;
      }
    });
  }

  // Remove listing from favorites
  async removeFavorite(listingId: string, userId: string): Promise<void> {
    return runInInjectionContext(this.injector, async () => {
      try {
        const favoriteRef = doc(this.firestore, 'favorites', `${userId}_${listingId}`);
        await deleteDoc(favoriteRef);

        // Decrement favorite count on listing
        const listingRef = doc(this.firestore, 'listings', listingId);
        await updateDoc(listingRef, {
          favoriteCount: increment(-1)
        });
      } catch (error) {
        console.error('Error removing favorite:', error);
        throw error;
      }
    });
  }

  // Update existing listing
  async updateListing(id: string, updates: Partial<Listing>): Promise<void> {
    return runInInjectionContext(this.injector, async () => {
      try {
        const listingRef = doc(this.firestore, `listings/${id}`);
        await updateDoc(listingRef, updates);
        this.toastr.success('Listing updated successfully!', 'Success');
      } catch (error: any) {
        this.toastr.error(error.message || 'Failed to update listing', 'Error');
        throw error;
      }
    });
  }

  // Delete listing
  async deleteListing(id: string): Promise<void> {
    return runInInjectionContext(this.injector, async () => {
      try {
        const listingRef = doc(this.firestore, `listings/${id}`);
        await deleteDoc(listingRef);
        this.toastr.success('Listing deleted successfully!', 'Success');
      } catch (error: any) {
        this.toastr.error(error.message || 'Failed to delete listing', 'Error');
        throw error;
      }
    });
  }

  // Get user's listings
  getUserListings(): Observable<Listing[]> {
    return runInInjectionContext(this.injector, () => {
      const currentUser = this.authService.currentUser;
      if (!currentUser) {
        return new Observable(observer => observer.next([]));
      }

      const listingsRef = collection(this.firestore, 'listings');
      const q = query(
        listingsRef, 
        where('userId', '==', currentUser.uid),
        orderBy('createdAt', 'desc')
      );
      
      return collectionData(q, { idField: 'id' }) as Observable<Listing[]>;
    });
  }

  // Toggle favorite listing
  async toggleFavorite(listingId: string): Promise<void> {
    return runInInjectionContext(this.injector, async () => {
      const currentUser = this.authService.currentUser;
      if (!currentUser) {
        this.toastr.warning('Please login to save favorites', 'Authentication Required');
        return;
      }

      try {
        const currentFavorites = this.favoritesSubject.value;
        const isFavorite = currentFavorites.includes(listingId);
        
        let updatedFavorites: string[];
        if (isFavorite) {
          updatedFavorites = currentFavorites.filter(id => id !== listingId);
          this.toastr.info('Removed from favorites', 'Favorites');
        } else {
          updatedFavorites = [...currentFavorites, listingId];
          this.toastr.success('Added to favorites', 'Favorites');
        }

        // Update user's favorites in Firestore
        const userRef = doc(this.firestore, `users/${currentUser.uid}`);
        await updateDoc(userRef, { favorites: updatedFavorites });
        
        this.favoritesSubject.next(updatedFavorites);
      } catch (error: any) {
        this.toastr.error('Failed to update favorites', 'Error');
        throw error;
      }
    });
  }

  // Check if listing is favorite
  isFavorite(listingId: string): boolean {
    return this.favoritesSubject.value.includes(listingId);
  }

  // Get user's favorite listings
  getFavoriteListings(): Observable<Listing[]> {
    return runInInjectionContext(this.injector, () => {
      return this.favorites$.pipe(
        switchMap(favoriteIds => {
          if (favoriteIds.length === 0) return of([]);
          
          // This is a simplified approach - in production, you'd want to batch these queries
          return runInInjectionContext(this.injector, () => {
            const listingsRef = collection(this.firestore, 'listings');
            const q = query(listingsRef, where('__name__', 'in', favoriteIds));
            return collectionData(q, { idField: 'id' }) as Observable<Listing[]>;
          });
        })
      );
    });
  }

  // Load user's favorites from Firestore
  async loadUserFavorites(): Promise<void> {
    return runInInjectionContext(this.injector, async () => {
      const currentUser = this.authService.currentUser;
      if (!currentUser) return;

      try {
        const userRef = doc(this.firestore, `users/${currentUser.uid}`);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const userData = userSnap.data();
          const favorites = userData?.['favorites'] || [];
          this.favoritesSubject.next(favorites);
        }
      } catch (error) {
        console.error('Failed to load user favorites:', error);
      }
    });
  }

  // Search listings with filters
  async searchListings(filters: ListingFilters): Promise<Listing[]> {
    return runInInjectionContext(this.injector, async () => {
      try {
        let q = query(collection(this.firestore, 'listings'));

        // Apply filters
        if (filters.city) {
          q = query(q, where('city', '==', filters.city));
        }
        
        if (filters.propertyType) {
          q = query(q, where('propertyType', '==', filters.propertyType));
        }
        
        if (filters.minPrice) {
          q = query(q, where('price', '>=', filters.minPrice));
        }
        
        if (filters.maxPrice) {
          q = query(q, where('price', '<=', filters.maxPrice));
        }
        
        if (filters.bedrooms) {
          q = query(q, where('bedrooms', '>=', filters.bedrooms));
        }
        
        if (filters.bathrooms) {
          q = query(q, where('bathrooms', '>=', filters.bathrooms));
        }
        
        if (filters.isVegetarianFriendly) {
          q = query(q, where('isVegetarianFriendly', '==', true));
        }

        // Apply sorting
        if (filters.sortBy) {
          switch (filters.sortBy) {
            case 'price-asc':
              q = query(q, orderBy('price', 'asc'));
              break;
            case 'price-desc':
              q = query(q, orderBy('price', 'desc'));
              break;
            case 'title':
              q = query(q, orderBy('title', 'asc'));
              break;
            default:
              q = query(q, orderBy('createdAt', 'desc'));
          }
        } else {
          q = query(q, orderBy('createdAt', 'desc'));
        }

        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Listing));
      } catch (error) {
        console.error('Error searching listings:', error);
        throw error;
      }
    });
  }
}