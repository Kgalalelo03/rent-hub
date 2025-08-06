import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { Comment } from '../../../shared/models/comment.model';
import { AuthService } from '../../../core/services/auth';
import { CommentService } from '../services/comment.service';

@Component({
  selector: 'app-comment-list',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatCardModule],
  templateUrl: './comment-list.html',
  styleUrls: ['./comment-list.scss']
})
export class CommentListComponent {
  @Input() comments: Comment[] = [];
  @Input() listingId!: string;

  constructor(
    public authService: AuthService,
    private commentService: CommentService
  ) {}

  deleteComment(commentId: string) {
    if (confirm('Are you sure you want to delete this comment?')) {
      this.commentService.deleteComment(this.listingId, commentId);
    }
  }
}