import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideHttpClient } from '@angular/common/http';

// Firebase imports
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getAuth, provideAuth, connectAuthEmulator } from '@angular/fire/auth';
import { getFirestore, provideFirestore, connectFirestoreEmulator } from '@angular/fire/firestore';
import { getStorage, provideStorage, connectStorageEmulator } from '@angular/fire/storage';

// Environment and routes
import { environment } from '../environments/environment';
import { routes } from './app.routes';

// Third-party modules
import { provideToastr } from 'ngx-toastr';

export const appConfig: ApplicationConfig = {
  providers: [
    // Router
    provideRouter(routes),
    
    // HTTP Client
    provideHttpClient(),
    
    // Animations
    provideAnimationsAsync(),
    
    // Firebase - Initialize Firebase first
    provideFirebaseApp(() => {
      const app = initializeApp(environment.firebase);
      return app;
    }),
    
    // Firebase Auth
    provideAuth(() => {
      const auth = getAuth();
      // Only connect to emulator in development if needed
      // if (!environment.production && !auth.app.options.authDomain?.includes('firebaseapp.com')) {
      //   connectAuthEmulator(auth, 'http://localhost:9099');
      // }
      return auth;
    }),
    
    // Firebase Firestore
    provideFirestore(() => {
      const firestore = getFirestore();
      // Only connect to emulator in development if needed
      // if (!environment.production) {
      //   connectFirestoreEmulator(firestore, 'localhost', 8080);
      // }
      return firestore;
    }),
    
    // Firebase Storage
    provideStorage(() => {
      const storage = getStorage();
      // Only connect to emulator in development if needed
      // if (!environment.production) {
      //   connectStorageEmulator(storage, 'localhost', 9199);
      // }
      return storage;
    }),
    
    // Toastr notifications
    provideToastr({
      timeOut: 3000,
      positionClass: 'toast-top-right',
      preventDuplicates: true,
      progressBar: true,
      closeButton: true
    })
  ]
};
