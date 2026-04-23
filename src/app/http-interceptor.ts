import { Injectable, inject } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable()
export class ApiPrefixInterceptor implements HttpInterceptor {
  private readonly authService = inject(AuthService);

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Keep absolute URLs unchanged; only prefix relative URLs.
    const isAbsolute = /^https?:\/\//i.test(req.url);
    let apiReq = isAbsolute || req.url.startsWith('/api') ? req : req.clone({ url: `/api${req.url}` });

    // Attach Bearer token when available
    const token = this.authService.getToken();
    if (token) {
      apiReq = apiReq.clone({
        setHeaders: { Authorization: `Bearer ${token}` },
      });
    }

    return next.handle(apiReq);
  }
}
