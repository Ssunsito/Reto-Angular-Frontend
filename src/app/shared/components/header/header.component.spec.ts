import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HeaderComponent } from './header.component';

describe('HeaderComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should render brand logo image using configured URL', () => {
    const fixture = TestBed.createComponent(HeaderComponent);
    fixture.componentRef.setInput('logoUrl', 'https://example.com/bp-logo.png');
    fixture.detectChanges();

    const img = fixture.nativeElement.querySelector('img.bp-header__logo') as HTMLImageElement;
    expect(img).toBeTruthy();
    expect(img.src).toBe('https://example.com/bp-logo.png');
    expect(img.alt).toBe('Banco Pichincha');
  });

  it('should display text fallback if brand logo image fails to load', () => {
    const fixture = TestBed.createComponent(HeaderComponent);
    fixture.componentRef.setInput('logoUrl', 'https://example.com/broken.png');
    fixture.detectChanges();

    const img = fixture.nativeElement.querySelector('img.bp-header__logo') as HTMLImageElement;
    img.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    const fallback = fixture.nativeElement.querySelector('.bp-header__fallback') as HTMLElement;
    expect(fixture.nativeElement.querySelector('img.bp-header__logo')).toBeNull();
    expect(fallback?.textContent?.trim()).toBe('BANCO PICHINCHA');
  });
});