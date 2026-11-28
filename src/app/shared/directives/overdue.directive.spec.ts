import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';
import { OverdueDirective } from './overdue.directive';

@Component({
  standalone: true,
  imports: [OverdueDirective],
  template: `<div [appOverdue]="dueDate()" [isCompleted]="completed()">Task</div>`,
})
class TestOverdueHostComponent {
  dueDate = signal<string>('2020-01-01');
  completed = signal<boolean>(false);
}

describe('OverdueDirective', () => {
  let fixture: ComponentFixture<TestOverdueHostComponent>;
  let host: TestOverdueHostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestOverdueHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TestOverdueHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should mark past due non-completed tasks as overdue', () => {
    const div = fixture.nativeElement.querySelector('div') as HTMLElement;
    expect(div.getAttribute('data-overdue')).toBe('true');
  });

  it('should NOT mark completed tasks as overdue even if dueDate is in the past', () => {
    host.completed.set(true);
    fixture.detectChanges();

    const div = fixture.nativeElement.querySelector('div') as HTMLElement;
    expect(div.getAttribute('data-overdue')).toBeNull();
  });

  it('should NOT mark future tasks as overdue', () => {
    host.dueDate.set('2099-12-31');
    fixture.detectChanges();

    const div = fixture.nativeElement.querySelector('div') as HTMLElement;
    expect(div.getAttribute('data-overdue')).toBeNull();
  });
});
