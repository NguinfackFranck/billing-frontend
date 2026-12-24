import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../../environments/environment';

// TODO Week 9: read the real token from AuthService (sessionStorage)
const STUB_TOKEN = 'dev-stub-token';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }
  const authReq = req.clone({
    setHeaders: { Authorization: `Bearer ${STUB_TOKEN}` },
  });
  return next(authReq);
};
