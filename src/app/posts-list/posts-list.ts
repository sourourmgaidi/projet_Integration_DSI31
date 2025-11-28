import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { PostService, Post, Comment, LikeResponse } from '../services/post';

@Component({
  selector: 'app-post-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './posts-list.html',
  styleUrls: ['./posts-list.css']
})
export class PostListComponent implements OnInit {
  posts: Post[] = [];
  comments: Record<string, Comment[]> = {};
  showComments: Record<string, boolean> = {};
  newComment: Record<string, string> = {};
  editingComment: Record<string, boolean> = {};
  selectedType: string = '';
  availableTypes: string[] = [];
  userId: string = 'u1'; // ID utilisateur fictif

  // État des likes pour chaque post
  likeStatus: Record<string, boolean> = {};
  loadingLikes: Record<string, boolean> = {};

  constructor(private postService: PostService) {}

  ngOnInit(): void {
    this.loadPosts();
    this.availableTypes = this.postService.getAvailableTypes();
  }

  // -------------------- Posts --------------------
  loadPosts(): void {
    this.postService.getAllPosts().subscribe({
      next: (data: Post[]) => {
        this.posts = data;
        this.posts.forEach(post => this.loadLikeStatus(post.id));
      },
      error: (error) => console.error('Error loading posts:', error)
    });
  }

  filterByType(): void {
    if (!this.selectedType) {
      this.loadPosts();
    } else {
      this.postService.searchByType(this.selectedType).subscribe({
        next: (posts) => {
          this.posts = posts;
          posts.forEach(post => this.loadLikeStatus(post.id));
        },
        error: (error) => console.error('Error filtering posts:', error)
      });
    }
  }

  getTypeDisplayName(type: string): string {
    return this.postService.getTypeDisplayName(type);
  }

  getDonateLink(type: string): string {
    return this.postService.getDonateLink(type);
  }

  // -------------------- Likes --------------------
  loadLikeStatus(postId: string): void {
    this.postService.getLikeStatus(postId, this.userId).subscribe({
      next: (status) => this.likeStatus[postId] = status.hasLiked,
      error: () => this.likeStatus[postId] = false
    });
  }

 toggleLike(post: Post): void {
  if (this.loadingLikes[post.id]) return;
  this.loadingLikes[post.id] = true;

  this.postService.toggleLike(post.id, this.userId).subscribe({
    next: (response) => {
      post.likesCount = response.likesCount;
      post.likedByUserIds = response.likedByUserIds || [];
      this.likeStatus[post.id] = response.hasLiked; // <- important
      this.loadingLikes[post.id] = false;
    },
    error: (error) => {
      console.error('Error toggling like for post', error);
      this.loadingLikes[post.id] = false;
    }
  });
}



isLiked(post: Post): boolean {
  return this.likeStatus[post.id] || false;
}

  // -------------------- Commentaires --------------------
  toggleComments(postId: string): void {
    this.showComments[postId] = !this.showComments[postId];
    if (this.showComments[postId] && !this.comments[postId]) {
      this.loadComments(postId);
    }
  }

  loadComments(postId: string): void {
    this.postService.getComments(postId).subscribe({
      next: (comments) => this.comments[postId] = comments,
      error: (error) => console.error('Error loading comments for post ' + postId, error)
    });
  }

  addComment(post: Post): void {
    const content = this.newComment[post.id]?.trim();
    if (!content) return;

    this.postService.addComment(post.id, this.userId, content).subscribe({
      next: (comment) => {
        comment.postId = post.id;
        this.comments[post.id] = this.comments[post.id] || [];
        this.comments[post.id].push(comment);
        post.commentsCount = (post.commentsCount || 0) + 1;
        this.newComment[post.id] = '';
      },
      error: (error) => console.error('Error adding comment:', error)
    });
  }

  editComment(comment: Comment): void {
    this.editingComment[comment.id] = true;
  }

  cancelEdit(comment: Comment): void {
    this.editingComment[comment.id] = false;
  }

  saveComment(comment: Comment): void {
    const content = comment.contenu.trim();
    if (!content) return;

    this.postService.updateComment(comment.id, content).subscribe({
      next: (updatedComment) => {
        this.editingComment[comment.id] = false;
      },
      error: (error) => console.error('Error updating comment:', error)
    });
  }

  deleteComment(comment: Comment): void {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce commentaire ?')) return;

    this.postService.deleteComment(comment.id).subscribe({
      next: () => {
        if (this.comments[comment.postId!]) {
          this.comments[comment.postId!] = this.comments[comment.postId!].filter(c => c.id !== comment.id);
        }
        const post = this.posts.find(p => p.id === comment.postId);
        if (post) post.commentsCount = Math.max(0, (post.commentsCount || 1) - 1);
      },
      error: (error) => console.error('Error deleting comment:', error)
    });
  }

  formatDate(date: Date | string | undefined): string {
    if (!date) return '';
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString('fr-FR');
  }
}
