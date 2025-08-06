// src/app/shared/models/comment.model.ts
export interface Comment {
  id?: string;
  content: string;
  createdAt: Date;
  userId: string;
  userEmail: string;
  listingId: string;
}