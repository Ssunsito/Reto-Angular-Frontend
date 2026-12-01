import { TestBed } from '@angular/core/testing';
import { ConfirmModalComponent } from './confirm-modal.component';

describe('ConfirmModalComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmModalComponent],
    }).compileComponents();
  });

  it('should render confirmation message and emit cancel/confirm actions', () => {
    const fixture = TestBed.createComponent(ConfirmModalComponent);
    fixture.componentRef.setInput(
      'message',
      '¿Estás seguro de eliminar el producto Tarjeta Visa?'
    );
    fixture.detectChanges();

    const cancelSpy = jest.fn();
    const confirmSpy = jest.fn();
    fixture.componentInstance.cancel.subscribe(cancelSpy);
    fixture.componentInstance.confirm.subscribe(confirmSpy);

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('¿Estás seguro de eliminar el producto Tarjeta Visa?');

    (el.querySelector('.modal-btn--secondary') as HTMLButtonElement).click();
    (el.querySelector('.modal-btn--primary') as HTMLButtonElement).click();

    expect(cancelSpy).toHaveBeenCalledTimes(1);
    expect(confirmSpy).toHaveBeenCalledTimes(1);
  });

  it('should emit cancel on Escape key and backdrop click when not processing', () => {
    const fixture = TestBed.createComponent(ConfirmModalComponent);
    fixture.componentRef.setInput('message', '¿Eliminar?');
    fixture.detectChanges();

    const cancelSpy = jest.fn();
    fixture.componentInstance.cancel.subscribe(cancelSpy);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    (fixture.nativeElement.querySelector('.modal-backdrop') as HTMLElement).click();

    expect(cancelSpy).toHaveBeenCalledTimes(2);
  });

  it('should ignore Escape key and disable buttons while processing', () => {
    const fixture = TestBed.createComponent(ConfirmModalComponent);
    fixture.componentRef.setInput('message', '¿Eliminar?');
    fixture.componentRef.setInput('isProcessing', true);
    fixture.detectChanges();

    const cancelSpy = jest.fn();
    fixture.componentInstance.cancel.subscribe(cancelSpy);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    const confirmBtn = fixture.nativeElement.querySelector('.modal-btn--primary') as HTMLButtonElement;
    expect(confirmBtn.disabled).toBe(true);
    expect(cancelSpy).not.toHaveBeenCalled();
  });
});