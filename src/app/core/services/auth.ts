import { Injectable, inject, runInInjectionContext, Injector } from '@angular/core';
import { Auth, authState, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, User, updateProfile } from '@angular/fire/auth';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private auth: Auth = inject(Auth);
  private router = inject(Router);
  private toastr = inject(ToastrService);
  private injector = inject(Injector);
  
  private user = new BehaviorSubject<User | null>(null);
  user$: Observable<User | null> = this.user.asObservable();

  get currentUser(): User | null {
    return this.user.value;
  }

  getCurrentUser(): User | null {
    return this.auth.currentUser;
  }

  get isAuthenticated(): boolean {
    return this.auth.currentUser !== null;
  }

  constructor() {
    // Wrap authState subscription in injection context
    runInInjectionContext(this.injector, () => {
      authState(this.auth).subscribe(user => {
        this.user.next(user);
      });
    });
  }

  async login(email: string, password: string): Promise<void> {
    try {
      await signInWithEmailAndPassword(this.auth, email, password);
      this.toastr.success('Welcome back!', 'Login Successful');
      this.router.navigate(['/home']);
    } catch (error: any) {
      this.toastr.error(this.getErrorMessage(error), 'Login Failed');
      throw error;
    }
  }

  async register(email: string, password: string, displayName?: string): Promise<void> {
    try {
      const credential = await createUserWithEmailAndPassword(this.auth, email, password);
      if (displayName && credential.user) {
        await updateProfile(credential.user, { displayName });
      }
      this.toastr.success('Account created successfully!', 'Registration Successful');
      this.router.navigate(['/home']);
    } catch (error: any) {
      this.toastr.error(this.getErrorMessage(error), 'Registration Failed');
      throw error;
    }
  }

  async logout(): Promise<void> {
    try {
      await signOut(this.auth);
      this.toastr.success('Logged out successfully');
      this.router.navigate(['/auth/login']);
    } catch (error: any) {
      this.toastr.error('Logout failed');
      throw error;
    }
  }

  private getErrorMessage(error: any): string {
    switch (error.code) {
      case 'auth/user-not-found':
        return 'No account found with this email address.';
      case 'auth/wrong-password':
        return 'Incorrect password.';
      case 'auth/email-already-in-use':
        return 'An account with this email already exists.';
      case 'auth/weak-password':
        return 'Password should be at least 6 characters.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please try again later.';
      default:
        return error.message || 'An unexpected error occurred.';
    }
  }
}