import {
  Directive,
  ElementRef,
  HostListener,
  OnDestroy,
  Renderer2,
  inject,
  input,
} from '@angular/core';

@Directive({
  selector: '[appTooltip]',
  standalone: true,
})
export class TooltipDirective implements OnDestroy {
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);

  appTooltip = input<string | null | undefined>('');
  private tooltipEl: HTMLElement | null = null;

  @HostListener('mouseenter')
  onMouseEnter(): void {
    const text = (this.appTooltip() ?? '').trim();
    if (!text || this.tooltipEl) {
      return;
    }

    const tooltip = this.renderer.createElement('div') as HTMLElement;
    const textNode = this.renderer.createText(text);
    this.renderer.appendChild(tooltip, textNode);

    this.renderer.setStyle(tooltip, 'position', 'fixed');
    this.renderer.setStyle(tooltip, 'zIndex', '9999');
    this.renderer.setStyle(tooltip, 'maxWidth', '280px');
    this.renderer.setStyle(tooltip, 'padding', '0.4rem 0.65rem');
    this.renderer.setStyle(tooltip, 'borderRadius', '6px');
    this.renderer.setStyle(tooltip, 'backgroundColor', '#0f172a');
    this.renderer.setStyle(tooltip, 'color', '#f8fafc');
    this.renderer.setStyle(tooltip, 'fontSize', '0.775rem');
    this.renderer.setStyle(tooltip, 'lineHeight', '1.4');
    this.renderer.setStyle(tooltip, 'boxShadow', '0 4px 12px rgba(15, 23, 42, 0.2)');
    this.renderer.setStyle(tooltip, 'pointerEvents', 'none');
    this.renderer.setAttribute(tooltip, 'role', 'tooltip');

    this.renderer.appendChild(document.body, tooltip);

    const rect = this.el.nativeElement.getBoundingClientRect();
    const top = Math.max(8, rect.top - tooltip.offsetHeight - 6);
    const left = Math.max(8, rect.left);

    this.renderer.setStyle(tooltip, 'top', `${top}px`);
    this.renderer.setStyle(tooltip, 'left', `${left}px`);

    this.tooltipEl = tooltip;
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.removeTooltip();
  }

  ngOnDestroy(): void {
    this.removeTooltip();
  }

  private removeTooltip(): void {
    if (this.tooltipEl && this.tooltipEl.parentNode) {
      this.renderer.removeChild(document.body, this.tooltipEl);
    }
    this.tooltipEl = null;
  }
}
