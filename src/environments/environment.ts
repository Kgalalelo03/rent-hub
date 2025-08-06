// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  apiUrl: 'https://rent-hub-b6cff.web.app', // Replace with your API URL
  appName: 'Rent Hub',
  firebase: {
    apiKey: "AIzaSyAl8GBoS2Vx2dmVd3wQHlZIHeErnFqaTcM",
    authDomain: "rent-hub-b6cff.firebaseapp.com",
    projectId: "rent-hub-b6cff",
    storageBucket: "rent-hub-b6cff.firebasestorage.app",
    messagingSenderId: "611553012761",
    appId: "1:611553012761:web:1fcd34545972dd1ff10e88",
    measurementId: "G-Q9QVB7CGR3"
  }
};

// Validate Firebase configuration
if (!environment.firebase.apiKey || !environment.firebase.authDomain || !environment.firebase.projectId) {
  console.error('Firebase configuration is incomplete. Please check your environment.ts file.');
}

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.