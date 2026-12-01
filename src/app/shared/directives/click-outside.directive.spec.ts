import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ClickOutsideDirective } from './click-outside.directive';

@Component({
  standalone: true,
  imports: [ClickOutsideDirective],
  template: `
    <div class="outside">Fuera</div>
    <div class="inside" appClickOutside (clickOutside)="onOutside()">
      <button type="button" class="inner-btn">Dentro</button>
    </div>
  `,
})
class TestHostComponent {
  outsideCount = 0;
  onOutside(): void {
    this.outsideCount++;
  }
}

describe('ClickOutsideDirective', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();
  });

  it('should emit clickOutside when clicking outside host element', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const outsideEl = fixture.nativeElement.querySelector('.outside') as HTMLElement;
    outsideEl.click();

    expect(fixture.componentInstance.outsideCount).toBe(1);
  });

  it('should NOT emit clickOutside when clicking inside host element', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const insideBtn = fixture.nativeElement.querySelector('.inner-btn') as HTMLButtonElement;
    insideBtn.click();

    expect(fixture.componentInstance.outsideCount).toBe(0);
  });

  it('should emit clickOutside when pressing Escape key', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(fixture.componentInstance.outsideCount).toBe(1);
  });
});