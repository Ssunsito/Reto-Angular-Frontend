import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { NotificationService } from '../services/notification.service';
import { errorInterceptor } from './error.interceptor';

describe('errorInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let notificationService: NotificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    notificationService = TestBed.inject(NotificationService);
  });

  afterEach(() => httpMock.verify());

  it('should transform HTTP 206 partial content into a visual error', (done) => {
    http.post('/bp/products', {}).subscribe({
      error: (err: Error) => {
        expect(err.message).toContain('name: no debe ser nulo');
        expect(notificationService.notification()?.type).toBe('error');
        done();
      },
    });

    const req = httpMock.expectOne('/bp/products');
    req.flush({ name: 'no debe ser nulo' }, { status: 206, statusText: 'Partial Content' });
  });

  it('should notify visual error on HTTP 401 unauthorized', (done) => {
    http.put('/bp/products', {}).subscribe({
      error: () => {
        expect(notificationService.notification()?.message).toContain('propietario');
        done();
      },
    });

    const req = httpMock.expectOne('/bp/products');
    req.flush('You must be the owner', { status: 401, statusText: 'Unauthorized' });
  });

  it('should notify visual error on HTTP 400 missing authorId', (done) => {
    http.get('/bp/products').subscribe({
      error: () => {
        expect(notificationService.notification()?.message).toContain('authorId');
        done();
      },
    });

    const req = httpMock.expectOne('/bp/products');
    req.flush('Header authorId is missing', { status: 400, statusText: 'Bad Request' });
  });
  it('should notify visual error on HTTP 503 service unavailable', (done) => {
    http.get('/bp/products').subscribe({
      error: () => {
        expect(notificationService.notification()?.message).toContain('503');
        done();
      },
    });

    const req = httpMock.expectOne('/bp/products');
    req.flush('Service Unavailable', { status: 503, statusText: 'Service Unavailable' });
  });
});