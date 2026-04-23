import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  loading = signal(false);
  error = signal<string | null>(null);

  constructor(private http: HttpClient) {}

  fetchData<T>(endpoint: string): Observable<T> {
    this.loading.set(true);
    this.error.set(null);
    return new Observable<T>(observer => {
      this.http.get<T>(endpoint).subscribe({
        next: data => {
          observer.next(data);
          observer.complete();
          this.loading.set(false);
        },
        error: err => {
          this.error.set('Failed to fetch data');
          observer.error(err);
          this.loading.set(false);
        }
      });
    });
  }
}
