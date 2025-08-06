import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthGuard } from './auth-guard';
import { AuthService } from '../services/auth';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { firstValueFrom } from 'rxjs';

describe('AuthGuard', () => {
  let authService: jasmine.SpyObj<AuthService>;
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    // Create spy with user$ as a property
    authService = jasmine.createSpyObj('AuthService', [], { 
      user$: of(null) // Default value
    });
    router = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: Router, useValue: router }
      ]
    });
  });

  it('should allow access when user is authenticated', async () => {
    // Set up the user$ observable to emit a user object
    Object.defineProperty(authService, 'user$', {
      value: of({ uid: '123' }),
      writable: true
    });

    const result = await firstValueFrom(AuthGuard({} as any, {} as any));
    expect(result).toBe(true);
  });

  it('should redirect to login when user is not authenticated', async () => {
    // Set up the user$ observable to emit null
    Object.defineProperty(authService, 'user$', {
      value: of(null),
      writable: true
    });

    const result = await firstValueFrom(AuthGuard({} as any, {} as any));
    expect(result).toBe(false);
    expect(router.navigate).toHaveBeenCalledWith(['/login'], jasmine.any(Object));
  });
});