import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';
import { TooltipDirective } from './tooltip.directive';

@Component({
  standalone: true,
  imports: [TooltipDirective],
  template: `<span [appTooltip]="'Info détaillée'">Hover me</span>`,
})
class TestHostComponent {}

describe('TooltipDirective', () => {
  let fixture: ComponentFixture<TestHostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
  });

  it('should render tooltip on mouseenter and remove it on mouseleave', () => {
    const span = fixture.nativeElement.querySelector('span') as HTMLElement;

    span.dispatchEvent(new MouseEvent('mouseenter'));
    const tooltip = document.body.querySelector('[role="tooltip"]');
    expect(tooltip?.textContent).toBe('Info détaillée');

    span.dispatchEvent(new MouseEvent('mouseleave'));
    expect(document.body.querySelector('[role="tooltip"]')).toBeNull();
  });
});
