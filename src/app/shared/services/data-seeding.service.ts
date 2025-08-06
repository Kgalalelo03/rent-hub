import { Injectable, inject, Injector, runInInjectionContext } from '@angular/core';
import { Firestore, collection, addDoc, getDocs, query, where } from '@angular/fire/firestore';
import { Listing } from '../models/listing.model';

@Injectable({
  providedIn: 'root'
})
export class DataSeedingService {
  private firestore: Firestore = inject(Firestore);
  private injector = inject(Injector);

  private sampleListings: Omit<Listing, 'id'>[] = [
    {
      title: 'Modern 2-Bedroom Apartment in Sandton',
      description: 'Luxurious apartment in the heart of Sandton with stunning city views. Features modern finishes, open-plan living, and access to premium amenities including gym and pool.',
      price: 18500,
      address: '123 Rivonia Road',
      city: 'Sandton',
      state: 'Gauteng',
      zipCode: '2196',
      bedrooms: 2,
      bathrooms: 2,
      size: 85,
      propertyType: 'Apartment',
      amenities: ['Air Conditioning', 'Gym', 'Swimming Pool', 'Security', 'Parking', 'Balcony'],
      furnished: true,
      vegetarianFriendly: true,
      isVegetarianFriendly: true,
      images: [
        'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
        'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800'
      ],
      parking: 2,
      availableFrom: new Date('2024-08-01'),
      leaseDuration: '12 months',
      ownerId: 'owner1',
      ownerName: 'Sarah Johnson',
      ownerEmail: 'sarah.johnson@email.com',
      contactName: 'Sarah Johnson',
      contactPhone: '+27 11 123 4567',
      contactEmail: 'sarah.johnson@email.com',
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
      viewCount: 0,
      favoriteCount: 0
    },
    {
      title: 'Charming 3-Bedroom House in Camps Bay',
      description: 'Beautiful family home with ocean views in prestigious Camps Bay. Walking distance to the beach, restaurants, and nightlife. Perfect for families or professionals.',
      price: 35000,
      address: '45 Victoria Road',
      city: 'Cape Town',
      state: 'Western Cape',
      zipCode: '8005',
      bedrooms: 3,
      bathrooms: 2,
      size: 150,
      propertyType: 'House',
      amenities: ['Ocean View', 'Garden', 'Fireplace', 'Security System', 'Garage', 'Patio'],
      furnished: false,
      vegetarianFriendly: false,
      isVegetarianFriendly: false,
      images: [
        'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800',
        'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800'
      ],
      parking: 2,
      availableFrom: new Date('2024-09-01'),
      leaseDuration: '24 months',
      ownerId: 'owner2',
      ownerName: 'Michael van der Merwe',
      ownerEmail: 'michael.vdm@email.com',
      contactName: 'Michael van der Merwe',
      contactPhone: '+27 21 456 7890',
      contactEmail: 'michael.vdm@email.com',
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
      viewCount: 0,
      favoriteCount: 0
    },
    {
      title: 'Student-Friendly 1-Bedroom in Hatfield',
      description: 'Affordable and convenient accommodation near University of Pretoria. Perfect for students with easy access to campus, shops, and public transport.',
      price: 6500,
      address: '78 Duncan Street',
      city: 'Pretoria',
      state: 'Gauteng',
      zipCode: '0083',
      bedrooms: 1,
      bathrooms: 1,
      size: 45,
      propertyType: 'Apartment',
      amenities: ['WiFi', 'Study Area', 'Laundry', 'Security', 'Public Transport'],
      furnished: true,
      vegetarianFriendly: true,
      isVegetarianFriendly: true,
      images: [
        'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
        'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800'
      ],
      parking: 1,
      availableFrom: new Date('2024-07-15'),
      leaseDuration: '12 months',
      ownerId: 'owner3',
      ownerName: 'Priya Patel',
      ownerEmail: 'priya.patel@email.com',
      contactName: 'Priya Patel',
      contactPhone: '+27 12 789 0123',
      contactEmail: 'priya.patel@email.com',
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
      viewCount: 0,
      favoriteCount: 0
    },
    {
      title: 'Beachfront 2-Bedroom Flat in Durban North',
      description: 'Stunning beachfront apartment with panoramic ocean views. Wake up to the sound of waves and enjoy easy beach access. Modern kitchen and spacious living areas.',
      price: 15000,
      address: '12 Marine Drive',
      city: 'Durban',
      state: 'KwaZulu-Natal',
      zipCode: '4051',
      bedrooms: 2,
      bathrooms: 2,
      size: 90,
      propertyType: 'Apartment',
      amenities: ['Ocean View', 'Beach Access', 'Balcony', 'Swimming Pool', 'Security', 'Air Conditioning'],
      furnished: true,
      vegetarianFriendly: false,
      isVegetarianFriendly: false,
      images: [
        'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800',
        'https://images.unsplash.com/photo-1520637836862-4d197d17c13a?w=800'
      ],
      parking: 1,
      availableFrom: new Date('2024-08-15'),
      leaseDuration: '18 months',
      ownerId: 'owner4',
      ownerName: 'Rajesh Naidoo',
      ownerEmail: 'rajesh.naidoo@email.com',
      contactName: 'Rajesh Naidoo',
      contactPhone: '+27 31 234 5678',
      contactEmail: 'rajesh.naidoo@email.com',
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
      viewCount: 0,
      favoriteCount: 0
    },
    {
      title: 'Spacious 4-Bedroom Family Home in Stellenbosch',
      description: 'Perfect family home in the heart of wine country. Large garden, modern kitchen, and close to excellent schools. Enjoy the peaceful suburban lifestyle.',
      price: 22000,
      address: '56 Oak Street',
      city: 'Stellenbosch',
      state: 'Western Cape',
      zipCode: '7600',
      bedrooms: 4,
      bathrooms: 3,
      size: 200,
      propertyType: 'House',
      amenities: ['Garden', 'Garage', 'Study Room', 'Fireplace', 'Patio', 'Security System'],
      furnished: false,
      vegetarianFriendly: true,
      isVegetarianFriendly: true,
      images: [
        'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800',
        'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800'
      ],
      parking: 3,
      availableFrom: new Date('2024-09-15'),
      leaseDuration: '24 months',
      ownerId: 'owner5',
      ownerName: 'Johan Botha',
      ownerEmail: 'johan.botha@email.com',
      contactName: 'Johan Botha',
      contactPhone: '+27 21 567 8901',
      contactEmail: 'johan.botha@email.com',
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
      viewCount: 0,
      favoriteCount: 0
    },
    {
      title: 'Modern Studio in Rosebank',
      description: 'Stylish studio apartment in trendy Rosebank. Perfect for young professionals. Close to Gautrain station, shopping centers, and vibrant nightlife.',
      price: 8500,
      address: '89 Cradock Avenue',
      city: 'Johannesburg',
      state: 'Gauteng',
      zipCode: '2196',
      bedrooms: 1,
      bathrooms: 1,
      size: 35,
      propertyType: 'Studio',
      amenities: ['Gym', 'WiFi', 'Security', 'Gautrain Access', 'Shopping Center'],
      furnished: true,
      vegetarianFriendly: true,
      isVegetarianFriendly: true,
      images: [
        'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800',
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800'
      ],
      parking: 1,
      availableFrom: new Date('2024-08-01'),
      leaseDuration: '12 months',
      ownerId: 'owner6',
      ownerName: 'Nomsa Mthembu',
      ownerEmail: 'nomsa.mthembu@email.com',
      contactName: 'Nomsa Mthembu',
      contactPhone: '+27 11 345 6789',
      contactEmail: 'nomsa.mthembu@email.com',
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
      viewCount: 0,
      favoriteCount: 0
    },
    {
      title: 'Luxury 3-Bedroom Penthouse in Umhlanga',
      description: 'Exclusive penthouse with breathtaking ocean and city views. Premium finishes, private elevator access, and world-class amenities. Ultimate luxury living.',
      price: 45000,
      address: '1 Lighthouse Road',
      city: 'Umhlanga',
      state: 'KwaZulu-Natal',
      zipCode: '4320',
      bedrooms: 3,
      bathrooms: 3,
      size: 180,
      propertyType: 'Penthouse',
      amenities: ['Ocean View', 'Private Elevator', 'Concierge', 'Spa', 'Rooftop Terrace', 'Wine Cellar'],
      furnished: true,
      vegetarianFriendly: false,
      isVegetarianFriendly: false,
      images: [
        'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800',
        'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800'
      ],
      parking: 3,
      availableFrom: new Date('2024-10-01'),
      leaseDuration: '36 months',
      ownerId: 'owner7',
      ownerName: 'David Singh',
      ownerEmail: 'david.singh@email.com',
      contactName: 'David Singh',
      contactPhone: '+27 31 678 9012',
      contactEmail: 'david.singh@email.com',
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
      viewCount: 0,
      favoriteCount: 0
    },
    {
      title: 'Cozy 2-Bedroom Cottage in Hermanus',
      description: 'Charming cottage with whale watching opportunities. Perfect for nature lovers seeking tranquility. Beautiful garden and mountain views.',
      price: 12000,
      address: '34 Whale Coast Boulevard',
      city: 'Hermanus',
      state: 'Western Cape',
      zipCode: '7200',
      bedrooms: 2,
      bathrooms: 1,
      size: 75,
      propertyType: 'Cottage',
      amenities: ['Mountain View', 'Garden', 'Fireplace', 'Whale Watching', 'Pet Friendly'],
      furnished: true,
      vegetarianFriendly: true,
      isVegetarianFriendly: true,
      images: [
        'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800',
        'https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=800'
      ],
      parking: 2,
      availableFrom: new Date('2024-08-20'),
      leaseDuration: '12 months',
      ownerId: 'owner8',
      ownerName: 'Emma Williams',
      ownerEmail: 'emma.williams@email.com',
      contactName: 'Emma Williams',
      contactPhone: '+27 28 789 0123',
      contactEmail: 'emma.williams@email.com',
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
      viewCount: 0,
      favoriteCount: 0
    },
    {
      title: 'Executive 2-Bedroom in Menlyn',
      description: 'Sophisticated apartment in upmarket Menlyn. Close to business district, shopping malls, and restaurants. Perfect for executives and professionals.',
      price: 16500,
      address: '67 Atterbury Road',
      city: 'Pretoria',
      state: 'Gauteng',
      zipCode: '0181',
      bedrooms: 2,
      bathrooms: 2,
      size: 95,
      propertyType: 'Apartment',
      amenities: ['Business Center', 'Gym', 'Swimming Pool', 'Security', 'Shopping Mall Access'],
      furnished: true,
      vegetarianFriendly: false,
      isVegetarianFriendly: false,
      images: [
        'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800',
        'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800'
      ],
      parking: 2,
      availableFrom: new Date('2024-09-01'),
      leaseDuration: '18 months',
      ownerId: 'owner9',
      ownerName: 'Thabo Mabena',
      ownerEmail: 'thabo.mabena@email.com',
      contactName: 'Thabo Mabena',
      contactPhone: '+27 12 890 1234',
      contactEmail: 'thabo.mabena@email.com',
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
      viewCount: 0,
      favoriteCount: 0
    },
    {
      title: 'Affordable 1-Bedroom in Bellville',
      description: 'Budget-friendly apartment perfect for first-time renters. Good transport links and close to amenities. Safe and secure complex with friendly community.',
      price: 7500,
      address: '23 Voortrekker Road',
      city: 'Bellville',
      state: 'Western Cape',
      zipCode: '7530',
      bedrooms: 1,
      bathrooms: 1,
      size: 50,
      propertyType: 'Apartment',
      amenities: ['Security', 'Laundry', 'Public Transport', 'Shopping Center', 'Community Garden'],
      furnished: false,
      vegetarianFriendly: true,
      isVegetarianFriendly: true,
      images: [
        'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
        'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800'
      ],
      parking: 1,
      availableFrom: new Date('2024-07-30'),
      leaseDuration: '12 months',
      ownerId: 'owner10',
      ownerName: 'Fatima Adams',
      ownerEmail: 'fatima.adams@email.com',
      contactName: 'Fatima Adams',
      contactPhone: '+27 21 901 2345',
      contactEmail: 'fatima.adams@email.com',
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
      viewCount: 0,
      favoriteCount: 0
    }
  ];

  async seedData(): Promise<void> {
    try {
      // Check if data already exists
      const existingData = await runInInjectionContext(this.injector, async () => {
        const listingsCollection = collection(this.firestore, 'listings');
        const querySnapshot = await getDocs(listingsCollection);
        return querySnapshot.size;
      });

      if (existingData > 0) {
        console.log('Sample data already exists. Skipping seeding.');
        return;
      }

      // Add sample listings
      const listingsCollection = collection(this.firestore, 'listings');
      
      for (const listing of this.sampleListings) {
        await runInInjectionContext(this.injector, async () => {
          await addDoc(listingsCollection, listing);
        });
      }

      console.log('Successfully seeded 10 sample listings for South African cities!');
    } catch (error) {
      console.error('Error seeding data:', error);
      throw error;
    }
  }

  async clearSampleData(): Promise<void> {
    try {
      const listingsCollection = collection(this.firestore, 'listings');
      const querySnapshot = await runInInjectionContext(this.injector, () => getDocs(listingsCollection));
      
    //   const deletePromises = querySnapshot.docs.map(doc => 
    //     runInInjectionContext(this.injector, () => doc.ref.delete())
    //   );
      
    //   await Promise.all(deletePromises);
    //   console.log('Sample data cleared successfully!');
    } catch (error) {
      console.error('Error clearing sample data:', error);
      throw error;
    }
  }
}

