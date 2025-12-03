// src/app/services/file.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FileService {
  private baseUrl = 'http://localhost:8081/api/files';

  constructor(private http: HttpClient) {}

  // 🔹 Uploader un seul fichier
  uploadFile(file: File): Observable<string> {
    const formData = new FormData();
    formData.append('file', file, file.name);
    
    return this.http.post<string>(`${this.baseUrl}/upload`, formData);
  }

  // 🔹 Uploader plusieurs fichiers
  uploadMultipleFiles(files: File[]): Observable<string[]> {
    const formData = new FormData();
    files.forEach((file, index) => {
      formData.append('files', file, file.name);
    });
    
    return this.http.post<string[]>(`${this.baseUrl}/upload-multiple`, formData);
  }

  // 🔹 Uploader une seule image
  uploadImage(file: File): Observable<string> {
    return this.uploadFile(file);
  }

  // 🔹 Uploader plusieurs images
  uploadMultipleImages(files: File[]): Observable<string[]> {
    return this.uploadMultipleFiles(files);
  }

  // 🔹 Supprimer un fichier
  deleteFile(filename: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/delete/${filename}`);
  }

  // 🔹 Supprimer une image
  deleteImage(filename: string): Observable<void> {
    return this.deleteFile(filename);
  }

  // 🔹 Récupérer l'URL complète d'une image
  getImageUrl(filename: string): string {
    if (!filename) return '';
    
    // Si c'est déjà une URL complète
    if (filename.startsWith('http')) {
      return filename;
    }
    
    // Si c'est un chemin relatif
    if (filename.startsWith('/')) {
      return `http://localhost:8081${filename}`;
    }
    
    // Par défaut
    return `http://localhost:8081/uploads/${filename}`;
  }

  // 🔹 Valider un fichier image
  validateImage(file: File): { valid: boolean; message?: string } {
    // Taille maximale : 10MB
    const maxSize = 10 * 1024 * 1024;
    
    // Types MIME autorisés
    const allowedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'image/webp',
      'image/bmp',
      'image/svg+xml'
    ];
    
    // Extensions autorisées
    const allowedExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'];
    
    // Vérifier la taille
    if (file.size > maxSize) {
      return { 
        valid: false, 
        message: `Le fichier ${file.name} est trop volumineux (${this.formatFileSize(file.size)}). Maximum: 10MB` 
      };
    }
    
    // Vérifier le type MIME
    if (!allowedTypes.includes(file.type)) {
      return { 
        valid: false, 
        message: `Type de fichier non autorisé pour ${file.name}. Utilisez JPG, PNG, GIF ou WebP` 
      };
    }
    
    // Vérifier l'extension
    const extension = this.getFileExtension(file.name);
    if (!allowedExtensions.includes(extension.toLowerCase())) {
      return { 
        valid: false, 
        message: `Extension non autorisée pour ${file.name}. Utilisez .jpg, .png, .gif ou .webp` 
      };
    }
    
    return { valid: true };
  }

  // 🔹 Valider un fichier vidéo
  validateVideo(file: File): { valid: boolean; message?: string } {
    // Taille maximale : 50MB
    const maxSize = 50 * 1024 * 1024;
    
    // Types MIME autorisés
    const allowedTypes = [
      'video/mp4',
      'video/mpeg',
      'video/ogg',
      'video/webm',
      'video/quicktime'
    ];
    
    // Vérifier la taille
    if (file.size > maxSize) {
      return { 
        valid: false, 
        message: `La vidéo ${file.name} est trop volumineuse (${this.formatFileSize(file.size)}). Maximum: 50MB` 
      };
    }
    
    // Vérifier le type MIME
    if (!allowedTypes.includes(file.type)) {
      return { 
        valid: false, 
        message: `Type de vidéo non autorisé pour ${file.name}. Utilisez MP4, WebM ou OGG` 
      };
    }
    
    return { valid: true };
  }

  // 🔹 Prévisualiser une image
  previewImage(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e: any) => {
        resolve(e.target.result);
      };
      
      reader.onerror = (error) => {
        reject(error);
      };
      
      reader.readAsDataURL(file);
    });
  }

  // 🔹 Prévisualiser une vidéo
  previewVideo(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e: any) => {
        resolve(e.target.result);
      };
      
      reader.onerror = (error) => {
        reject(error);
      };
      
      reader.readAsDataURL(file);
    });
  }

  // 🔹 Obtenir l'extension d'un fichier
  getFileExtension(filename: string): string {
    const parts = filename.split('.');
    return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
  }

  // 🔹 Formater la taille d'un fichier
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // 🔹 Vérifier si un fichier est une image
  isImageFile(filename: string): boolean {
    const ext = this.getFileExtension(filename);
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'];
    return imageExtensions.includes(ext.toLowerCase());
  }

  // 🔹 Vérifier si un fichier est une vidéo
  isVideoFile(filename: string): boolean {
    const ext = this.getFileExtension(filename);
    const videoExtensions = ['mp4', 'mpeg', 'ogg', 'webm', 'mov', 'avi'];
    return videoExtensions.includes(ext.toLowerCase());
  }

  // 🔹 Obtenir l'icône selon le type de fichier
  getFileIcon(filename: string): string {
    const ext = this.getFileExtension(filename);
    
    const iconMap: { [key: string]: string } = {
      // Images
      'jpg': 'bi bi-file-image text-primary',
      'jpeg': 'bi bi-file-image text-primary',
      'png': 'bi bi-file-image text-success',
      'gif': 'bi bi-file-image text-info',
      'webp': 'bi bi-file-image text-warning',
      'bmp': 'bi bi-file-image text-secondary',
      'svg': 'bi bi-file-image text-danger',
      
      // Vidéos
      'mp4': 'bi bi-file-play text-primary',
      'mpeg': 'bi bi-file-play text-primary',
      'ogg': 'bi bi-file-play text-success',
      'webm': 'bi bi-file-play text-info',
      'mov': 'bi bi-file-play text-warning',
      'avi': 'bi bi-file-play text-danger',
      
      // Documents
      'pdf': 'bi bi-file-pdf text-danger',
      'doc': 'bi bi-file-word text-primary',
      'docx': 'bi bi-file-word text-primary',
      'xls': 'bi bi-file-excel text-success',
      'xlsx': 'bi bi-file-excel text-success',
      'ppt': 'bi bi-file-ppt text-warning',
      'pptx': 'bi bi-file-ppt text-warning',
      'txt': 'bi bi-file-text text-secondary',
      
      // Par défaut
      'default': 'bi bi-file-earmark text-muted'
    };
    
    return iconMap[ext] || iconMap['default'];
  }

  // 🔹 Compresser une image
  compressImage(file: File, maxWidth: number = 800, quality: number = 0.8): Promise<File> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const reader = new FileReader();
      
      reader.onload = (e: any) => {
        img.src = e.target.result;
        
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          // Redimensionner si trop large
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
          
          canvas.width = width;
          canvas.height = height;
          
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Impossible de créer le contexte canvas'));
            return;
          }
          
          ctx.drawImage(img, 0, 0, width, height);
          
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error('Impossible de compresser l\'image'));
                return;
              }
              
              const compressedFile = new File([blob], file.name, {
                type: 'image/jpeg',
                lastModified: Date.now()
              });
              
              resolve(compressedFile);
            },
            'image/jpeg',
            quality
          );
        };
        
        img.onerror = () => {
          reject(new Error('Erreur lors du chargement de l\'image'));
        };
      };
      
      reader.onerror = () => {
        reject(new Error('Erreur lors de la lecture du fichier'));
      };
      
      reader.readAsDataURL(file);
    });
  }

  // 🔹 Générer un nom de fichier unique
  generateUniqueFileName(originalName: string): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 15);
    const extension = this.getFileExtension(originalName);
    const nameWithoutExt = originalName.replace(/\.[^/.]+$/, "");
    
    return `${nameWithoutExt}_${timestamp}_${random}.${extension}`;
  }

  // 🔹 Télécharger un fichier depuis une URL
  downloadFromUrl(url: string, filename: string): void {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // 🔹 Convertir Base64 en Blob
  base64ToBlob(base64: string, contentType: string = ''): Blob {
    const byteCharacters = atob(base64.split(',')[1]);
    const byteArrays = [];
    
    for (let offset = 0; offset < byteCharacters.length; offset += 512) {
      const slice = byteCharacters.slice(offset, offset + 512);
      
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      
      const byteArray = new Uint8Array(byteNumbers);
      byteArrays.push(byteArray);
    }
    
    return new Blob(byteArrays, { type: contentType });
  }

  // 🔹 Convertir Blob en Base64
  blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
}