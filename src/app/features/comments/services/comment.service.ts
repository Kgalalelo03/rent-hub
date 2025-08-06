import { Injectable, inject, runInInjectionContext } from '@angular/core';
import { 
  Firestore, 
  collection, 
  collectionData, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  Timestamp,
  DocumentReference
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Comment } from '../../../shared/models/comment.model';

export interface CommentWithId extends Omit<Comment, 'createdAt'> {
  id: string;
  createdAt: Timestamp | Date;
}

@Injectable({
  providedIn: 'root'
})
export class CommentService {
  private firestore = inject(Firestore);

  getComments(listingId: string): Observable<CommentWithId[]> {
    const commentsRef = collection(this.firestore, `listings/${listingId}/comments`);
    const q = query(commentsRef, orderBy('createdAt', 'desc'));
    
    return new Observable<CommentWithId[]>(subscriber => {
      const unsubscribe = collectionData(q, { idField: 'id' }).subscribe({
        next: (comments: any[]) => {
          // Convert Firestore Timestamp to Date for the template
          const processedComments = comments.map(comment => ({
            ...comment,
            createdAt: comment.createdAt?.toDate()
          }));
          subscriber.next(processedComments);
        },
        error: (err) => subscriber.error(err),
        complete: () => subscriber.complete()
      });

      return () => unsubscribe.unsubscribe();
    });
  }

  async addComment(listingId: string, comment: Omit<Comment, 'id' | 'createdAt'>): Promise<void> {
    const commentsRef = collection(this.firestore, `listings/${listingId}/comments`);
    const commentData = {
      ...comment,
      createdAt: Timestamp.now()
    };
    
    try {
      await addDoc(commentsRef, commentData);
    } catch (error) {
      console.error('Error adding comment:', error);
      throw error;
    }
  }

  async deleteComment(listingId: string, commentId: string): Promise<void> {
    const commentRef = doc(this.firestore, `listings/${listingId}/comments/${commentId}`);
    
    try {
      await deleteDoc(commentRef);
    } catch (error) {
      console.error('Error deleting comment:', error);
      throw error;
    }
  }

  async updateComment(listingId: string, commentId: string, updates: Partial<Comment>): Promise<void> {
    const commentRef = doc(this.firestore, `listings/${listingId}/comments/${commentId}`);
    
    try {
      await updateDoc(commentRef, updates);
    } catch (error) {
      console.error('Error updating comment:', error);
      throw error;
    }
  }
}
