import type { CanDeactivateFn } from '@angular/router';

export interface CanLeaveForm {
  canDeactivate(): boolean;
}

export const unsavedChangesGuard: CanDeactivateFn<CanLeaveForm> = (component) =>
  component.canDeactivate();
