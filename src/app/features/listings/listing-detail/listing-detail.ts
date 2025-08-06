import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Observable, BehaviorSubject } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';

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
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatBadgeModule } from '@angular/material/badge';

export interface Comment {
  id: string;
  listingId: string;
  userId: string;
  userName: string;
  userEmail: string;
  content: string;
  createdAt: Date;
  replies?: Reply[];
}

export interface Reply {
  id: string;
  commentId: string;
  userId: string;
  userName: string;
  userEmail: string;
  content: string;
  createdAt: Date;
}

@Component({
  selector: 'app-listing-detail',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatInputModule,
    MatExpansionModule,
    MatBadgeModule
  ],
  templateUrl: './listing-detail.html',
  styleUrls: ['./listing-detail.scss']
})
export class ListingDetailComponent implements OnInit {
  listing$!: Observable<Listing | null>;
  comments$ = new BehaviorSubject<Comment[]>([]);
  
  commentForm!: FormGroup;
  replyForms: { [commentId: string]: FormGroup } = {};
  
  isLoading = false;
  isSubmittingComment = false;
  isSubmittingReply: { [commentId: string]: boolean } = {};
  isFavorite = false;
  showReplyForm: { [commentId: string]: boolean } = {};
  
  currentImageIndex = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private listingService: ListingService,
    public authService: AuthService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.initializeForms();
    this.loadListing();
  }

  private initializeForms(): void {
    this.commentForm = this.fb.group({
      content: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]]
    });
  }

  private loadListing(): void {
    this.listing$ = this.route.params.pipe(
      switchMap(params => {
        const listingId = params['id'];
        if (!listingId) {
          this.router.navigate(['/home']);
          return [];
        }
        
        // Increment view count
        this.listingService.incrementViewCount(listingId);
        
        // Load listing and comments
        this.loadComments(listingId);
        this.checkIfFavorite(listingId);
        
        return this.listingService.getListingById(listingId);
      }),
      tap(listing => {
        if (!listing) {
          this.toastr.error('Listing not found');
          this.router.navigate(['/home']);
        }
      })
    );
  }

  private async loadComments(listingId: string): Promise<void> {
    try {
      // Mock comments for now - in real app, this would come from a comments service
      const mockComments: Comment[] = [
        {
          id: '1',
          listingId,
          userId: 'user1',
          userName: 'John Doe',
          userEmail: 'john@example.com',
          content: 'Great property! Is it still available?',
          createdAt: new Date('2024-01-15'),
          replies: [
            {
              id: 'r1',
              commentId: '1',
              userId: 'owner1',
              userName: 'Property Owner',
              userEmail: 'owner@example.com',
              content: 'Yes, it\'s still available. Would you like to schedule a viewing?',
              createdAt: new Date('2024-01-16')
            }
          ]
        }
      ];
      
      this.comments$.next(mockComments);
    } catch (error) {
      console.error('Error loading comments:', error);
    }
  }

  private async checkIfFavorite(listingId: string): Promise<void> {
    const user = this.authService.getCurrentUser();
    if (user) {
      try {
        this.isFavorite = await this.listingService.isListingFavorited(listingId, user.uid);
      } catch (error) {
        console.error('Error checking favorite status:', error);
      }
    }
  }

  async toggleFavorite(listing: Listing): Promise<void> {
    const user = this.authService.getCurrentUser();
    if (!user) {
      this.toastr.warning('Please login to add favorites');
      this.router.navigate(['/auth/login']);
      return;
    }

    try {
      if (this.isFavorite) {
        await this.listingService.removeFavorite(listing.id, user.uid);
        this.isFavorite = false;
        this.toastr.success('Removed from favorites');
      } else {
        await this.listingService.addFavorite(listing.id, user.uid);
        this.isFavorite = true;
        this.toastr.success('Added to favorites');
      }
    } catch (error: any) {
      this.toastr.error('Failed to update favorites');
    }
  }

  async onSubmitComment(): Promise<void> {
    if (!this.commentForm.valid) return;

    const user = this.authService.getCurrentUser();
    if (!user) {
      this.toastr.warning('Please login to comment');
      this.router.navigate(['/auth/login']);
      return;
    }

    this.isSubmittingComment = true;

    try {
      const listingId = this.route.snapshot.params['id'];
      const newComment: Comment = {
        id: Date.now().toString(), // In real app, this would be generated by the backend
        listingId,
        userId: user.uid,
        userName: user.displayName || user.email || 'Anonymous',
        userEmail: user.email || '',
        content: this.commentForm.value.content,
        createdAt: new Date(),
        replies: []
      };

      // Add comment to the list
      const currentComments = this.comments$.value;
      this.comments$.next([newComment, ...currentComments]);

      this.commentForm.reset();
      this.toastr.success('Comment added successfully');
    } catch (error: any) {
      this.toastr.error('Failed to add comment');
    } finally {
      this.isSubmittingComment = false;
    }
  }

  toggleReplyForm(commentId: string): void {
    this.showReplyForm[commentId] = !this.showReplyForm[commentId];
    
    if (this.showReplyForm[commentId] && !this.replyForms[commentId]) {
      this.replyForms[commentId] = this.fb.group({
        content: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(300)]]
      });
    }
  }

  async onSubmitReply(commentId: string): Promise<void> {
    const replyForm = this.replyForms[commentId];
    if (!replyForm || !replyForm.valid) return;

    const user = this.authService.getCurrentUser();
    if (!user) {
      this.toastr.warning('Please login to reply');
      return;
    }

    this.isSubmittingReply[commentId] = true;

    try {
      const newReply: Reply = {
        id: Date.now().toString(),
        commentId,
        userId: user.uid,
        userName: user.displayName || user.email || 'Anonymous',
        userEmail: user.email || '',
        content: replyForm.value.content,
        createdAt: new Date()
      };

      // Add reply to the comment
      const currentComments = this.comments$.value;
      const updatedComments = currentComments.map(comment => {
        if (comment.id === commentId) {
          return {
            ...comment,
            replies: [...(comment.replies || []), newReply]
          };
        }
        return comment;
      });

      this.comments$.next(updatedComments);
      replyForm.reset();
      this.showReplyForm[commentId] = false;
      this.toastr.success('Reply added successfully');
    } catch (error: any) {
      this.toastr.error('Failed to add reply');
    } finally {
      this.isSubmittingReply[commentId] = false;
    }
  }

  contactOwner(listing: Listing): void {
    const subject = encodeURIComponent(`Inquiry about: ${listing.title}`);
    const body = encodeURIComponent(`Hi ${listing.ownerName},\n\nI'm interested in your property listing "${listing.title}" and would like to know more details.\n\nThank you!`);
    window.open(`mailto:${listing.ownerEmail}?subject=${subject}&body=${body}`);
  }

  shareProperty(listing: Listing): void {
    if (navigator.share) {
      navigator.share({
        title: listing.title,
        text: listing.description,
        url: window.location.href
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      this.toastr.success('Link copied to clipboard');
    }
  }

  previousImage(): void {
    // Implementation for image carousel navigation
    this.currentImageIndex = this.currentImageIndex > 0 ? this.currentImageIndex - 1 : 0;
  }

  nextImage(totalImages: number): void {
    // Implementation for image carousel navigation
    this.currentImageIndex = this.currentImageIndex < totalImages - 1 ? this.currentImageIndex + 1 : totalImages - 1;
  }
}