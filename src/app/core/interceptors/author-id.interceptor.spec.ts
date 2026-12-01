import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { authorIdInterceptor } from './author-id.interceptor';

describe('authorIdInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authorIdInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should add authorId header to /bp/products requests', () => {
    http.get('/ipf-msa-productosfinancieros/bp/products').subscribe();

    const req = httpMock.expectOne('/ipf-msa-productosfinancieros/bp/products');
    expect(req.request.headers.get('authorId')).toBe(environment.authorId);
    req.flush([]);
  });

  it('should NOT add authorId header to /bp/products/verification requests', () => {
    http.get('/ipf-msa-productosfinancieros/bp/products/verification?id=trj-1').subscribe();

    const req = httpMock.expectOne('/ipf-msa-productosfinancieros/bp/products/verification?id=trj-1');
    expect(req.request.headers.has('authorId')).toBe(false);
    req.flush(false);
  });
});