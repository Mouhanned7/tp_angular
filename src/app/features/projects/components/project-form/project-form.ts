import { Component, ViewChild, input, output, signal, effect } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import type { Project } from '../../models/project.model';

@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './project-form.html',
  styleUrl: './project-form.css',
})
export class ProjectForm {
  project = input<Project | null>(null);
  saving = input<boolean>(false);
  saved = output<Project>();
  cancelled = output<void>();
  errorMessage = signal<string | null>(null);

  model: Omit<Project, 'id' | 'tasks'> = this.emptyModel();
  @ViewChild('projectNgForm') private projectNgForm?: NgForm;

  constructor() {
    effect(() => {
      const project = this.project();
      this.model = project
        ? { name: project.name, description: project.description, status: project.status,
            startDate: project.startDate, budget: project.budget }
        : this.emptyModel();
    });
  }

  private emptyModel(): Omit<Project, 'id' | 'tasks'> {
    return { name: '', description: '', status: '', startDate: '', budget: 0 };
  }

  onSubmit(form: NgForm): void {
    if (form.invalid) {
      Object.values(form.controls).forEach(control => control.markAsTouched());
      return;
    }
    const current = this.project();
    this.saved.emit({
      ...this.model,
      id: current?.id ?? 0,
      tasks: current?.tasks ? [...current.tasks] : [],
      budget: Number(this.model.budget),
    });
    form.resetForm(this.emptyModel());
    this.model = this.emptyModel();
  }

  onCancel(): void {
    this.cancelled.emit();
  }

  reset(): void {
    this.model = this.emptyModel();
  }

  hasUnsavedChanges(): boolean {
    return this.projectNgForm?.dirty ?? false;
  }
}
