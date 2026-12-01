import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component'; // Ajusta a './app' si tu clase se llama App

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create the app and render the institutional brand logo', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const logoImg = compiled.querySelector('img.bp-header__logo') as HTMLImageElement;

    expect(fixture.componentInstance).toBeTruthy();
    expect(logoImg).toBeTruthy();
    expect(logoImg.getAttribute('alt')).toBe('Banco Pichincha');
  });
});