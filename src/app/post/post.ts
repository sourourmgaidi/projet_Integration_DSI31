import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { PostService, Post, Comment, LikeResponse } from '../services/post';

@Component({
  selector: 'app-post',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './post.html',
  styleUrls: ['./post.css']
})
export class PostComponent implements OnInit {
  posts: Post[] = [];
  comments: Record<string, Comment[]> = {};
  showComments: Record<string, boolean> = {};
  newComment: Record<string, string> = {};
  editingComment: Record<string, boolean> = {};
  selectedType: string = '';
  availableTypes: string[] = [];
  userId: string = 'u1';

  // État des likes pour chaque post
  likeStatus: Record<string, boolean> = {};
  loadingLikes: Record<string, boolean> = {};
  loadingComments: Record<string, boolean> = {};
  addingComment: Record<string, boolean> = {};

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

  getDonateLink(type: string | null | undefined): string {
    return this.postService.getDonateLink(type);
  }

  getTypeColor(type: string): string {
    return this.postService.getTypeColor(type);
  }

  // -------------------- Gestion des Images --------------------
  // ✅ AJOUT: Méthode pour ouvrir l'image en plein écran
  openImage(imageUrl: string): void {
    if (!imageUrl) {
      console.warn('URL d\'image invalide');
      return;
    }
    
    try {
      window.open(imageUrl, '_blank', 'noopener,noreferrer');
    } catch (error) {
      console.error('Erreur lors de l\'ouverture de l\'image:', error);
      // Fallback: ouvrir dans la même fenêtre
      window.location.href = imageUrl;
    }
  }

  // ✅ AJOUT: Gérer les erreurs de chargement d'images
  handleImageError(event: any): void {
    console.warn('Erreur de chargement de l\'image', event);
    event.target.style.display = 'none';
  }

  hasImages(post: Post): boolean {
    return !!(post.imageUrls && post.imageUrls.length > 0);
  }

  getPostImages(post: Post): string[] {
    return post.imageUrls || [];
  }

  // -------------------- Likes --------------------
  loadLikeStatus(postId: string): void {
    this.postService.getLikeStatus(postId).subscribe({
      next: (status) => this.likeStatus[postId] = status.liked,
      error: () => this.likeStatus[postId] = false
    });
  }

  toggleLike(post: Post): void {
    if (this.loadingLikes[post.id]) return;
    this.loadingLikes[post.id] = true;

    this.postService.toggleLike(post.id).subscribe({
      next: (response: LikeResponse) => {
        post.likesCount = response.likesCount;
        post.likedByUserIds = response.likedByUserIds || [];
        this.likeStatus[post.id] = response.hasLiked;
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
    this.loadingComments[postId] = true;
    this.postService.getComments(postId).subscribe({
      next: (comments) => {
        this.comments[postId] = comments || [];
        this.loadingComments[postId] = false;
      },
      error: (error) => {
        console.error('Error loading comments for post ' + postId, error);
        this.loadingComments[postId] = false;
        this.comments[postId] = [];
      }
    });
  }

  addComment(post: Post): void {
    const content = this.newComment[post.id]?.trim();
    
    if (!content) {
      alert('Veuillez écrire un commentaire');
      return;
    }

    if (this.addingComment[post.id]) {
      return;
    }

    this.addingComment[post.id] = true;

    this.postService.addComment(post.id, content).subscribe({
      next: (comment: Comment) => {
        if (!this.comments[post.id]) {
          this.comments[post.id] = [];
        }
        
        this.comments[post.id].unshift(comment);
        post.commentsCount = (post.commentsCount || 0) + 1;
        this.newComment[post.id] = '';
        this.addingComment[post.id] = false;
        
        console.log('Commentaire ajouté avec succès:', comment);
      },
      error: (error) => {
        console.error('Error adding comment:', error);
        alert('Erreur lors de l\'ajout du commentaire: ' + error.message);
        this.addingComment[post.id] = false;
      }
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
    if (!content) {
      alert('Le commentaire ne peut pas être vide');
      return;
    }

    this.postService.updateComment(comment.id, content).subscribe({
      next: (updatedComment) => {
        this.editingComment[comment.id] = false;
        const commentIndex = this.comments[comment.postId!]?.findIndex(c => c.id === comment.id);
        if (commentIndex !== -1 && commentIndex !== undefined) {
          this.comments[comment.postId!][commentIndex] = updatedComment;
        }
      },
      error: (error) => {
        console.error('Error updating comment:', error);
        alert('Erreur lors de la modification du commentaire');
      }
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
        if (post) {
          post.commentsCount = Math.max(0, (post.commentsCount || 1) - 1);
        }
      },
      error: (error) => {
        console.error('Error deleting comment:', error);
        alert('Erreur lors de la suppression du commentaire');
      }
    });
  }

  formatDate(date: Date | string | undefined): string {
    return this.postService.formatDate(date);
  }

  // -------------------- Partage --------------------
  sharePost(post: Post): void {
    this.postService.ajouterShare(post.id).subscribe({
      next: (updatedPost) => {
        post.sharesCount = updatedPost.sharesCount || 0;
      },
      error: (error) => console.error('Error sharing post:', error)
    });
  }

  // -------------------- Getters sécurisés --------------------
  getLikesCount(post: Post): number {
    return post.likesCount || 0;
  }

  getCommentsCount(post: Post): number {
    return post.commentsCount || 0;
  }

  getSharesCount(post: Post): number {
    return post.sharesCount || 0;
  }
}