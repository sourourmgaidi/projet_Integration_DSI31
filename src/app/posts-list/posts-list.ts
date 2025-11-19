import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PostService, Post } from '../services/post';
import { FormsModule } from '@angular/forms'; 

@Component({
  selector: 'app-posts-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './posts-list.html',
  styleUrls: ['./posts-list.css']
})
export class PostsListComponent implements OnInit {

  posts: Post[] = [];
  typeRecherche: string = "";

  constructor(private postService: PostService) {}

  ngOnInit(): void {
    this.chargerPosts();
  }

  chargerPosts() {
    this.postService.getAllPosts().subscribe(data => {
      this.posts = data;
    });
  }

  rechercher() {
    if (!this.typeRecherche) {
      this.chargerPosts();
      return;
    }

    this.postService.searchByType(this.typeRecherche).subscribe(data => {
      this.posts = data;
    });
  }
}
