import { Directive, ElementRef, Renderer2, effect, inject, input } from '@angular/core';

@Directive({
  selector: '[appOverdue]',
  standalone: true,
})
export class OverdueDirective {
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);

  /** Date d'échéance de la tâche. */
  appOverdue = input<string | Date | null | undefined>(undefined);

  /** Indique si la tâche est terminée (une tâche terminée n'est jamais en retard). */
  isCompleted = input<boolean>(false);

  constructor() {
    effect(() => {
      const overdue = this.checkOverdue(this.appOverdue(), this.isCompleted());
      const host = this.el.nativeElement;

      if (overdue) {
        this.renderer.setAttribute(host, 'data-overdue', 'true');
        this.renderer.setStyle(host, 'boxShadow', '0 0 0 1px #fecaca');
        this.renderer.setStyle(host, 'backgroundColor', '#fffafa');
      } else {
        this.renderer.removeAttribute(host, 'data-overdue');
        this.renderer.setStyle(host, 'boxShadow', '0 1px 2px rgba(15, 23, 42, 0.04)');
        this.renderer.setStyle(host, 'backgroundColor', '#ffffff');
      }
    });
  }

  private checkOverdue(
    dueDate: string | Date | null | undefined,
    completed: boolean
  ): boolean {
    if (completed || !dueDate) {
      return false;
    }

    const target = this.parseDate(dueDate);
    if (!target) {
      return false;
    }

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return target.getTime() < today.getTime();
  }

  private parseDate(value: string | Date): Date | null {
    let targetDate: Date;
    if (typeof value === 'string') {
      const parts = value.split('-');
      if (parts.length === 3) {
        targetDate = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      } else {
        targetDate = new Date(value);
      }
    } else {
      targetDate = new Date(value.getFullYear(), value.getMonth(), value.getDate());
    }

    return isNaN(targetDate.getTime()) ? null : targetDate;
  }
}
