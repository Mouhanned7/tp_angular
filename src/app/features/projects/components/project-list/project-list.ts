import {
  Component,
  computed,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ProjectService } from '../../../../core/services/project.service';
import { RecentProjectsService } from '../../../../core/services/recent-projects.service';
import { NotificationService } from '../../../../core/services/notification.service';
import type { Project } from '../../models/project.model';
import { ProjectCard } from '../project-card/project-card';
import type { Task, TaskStatus } from '../../models/task.model';
import { ProjectForm } from '../project-form/project-form';


@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [FormsModule, ProjectCard, ProjectForm],
  templateUrl: './project-list.html',
  styleUrl: './project-list.css',
})
export class ProjectList implements OnInit {
  private readonly projectService = inject(ProjectService);
  readonly recentProjectsService = inject(RecentProjectsService);
  private readonly notificationService = inject(NotificationService);

  projects = signal<Project[]>([]);
  loading = this.projectService.loading;
  error = this.projectService.error;
  searchTerm = input<string>('');
  selectedProject = signal<Project | null>(null);
  showProjectForm = signal(false);
  selectedProjectForEdit = signal<Project | null>(null);
  projectSaving = signal(false);

  filteredProjects = computed(() => {
    const search = this.searchTerm().trim().toLowerCase();

    return this.projects().filter(project =>
      project.name.toLowerCase().includes(search)
    );
  });


// Dans la classe ProjectList :
onTaskStatusChange(event: { projectId: number; taskId: number; newStatus: TaskStatus }): void {
  this.projects.update(projects =>
    projects.map(project => {
      // Si ce n'est pas le projet concerné, on le retourne tel quel
      if (project.id !== event.projectId) {
        return project;
      }

      // On crée un nouvel objet projet avec une nouvelle liste de tâches
      return {
        ...project,
        tasks: project.tasks.map(task => {
          if (task.id !== event.taskId) {
            return task;
          }
          // On crée une nouvelle tâche avec le nouveau statut
          return {
            ...task,
            status: event.newStatus,
          };
        }),
      };
    })
  );
  this.projectService.updateTaskStatus(event.taskId, event.newStatus).subscribe();
  this.notificationService.show(`Statut mis à jour : ${event.newStatus}`);
}

onTaskDelete(event: { projectId: number; taskId: number }): void {
  this.projects.update(projects =>
    projects.map(project => {
      if (project.id !== event.projectId) {
        return project;
      }
      return {
        ...project,
        tasks: project.tasks.filter(task => task.id !== event.taskId),
      };
    })
  );
  this.projectService.deleteTask(event.taskId).subscribe();
  this.notificationService.show('Tâche supprimée');
}

  openProjectCreate(): void {
    this.selectedProjectForEdit.set(null);
    this.showProjectForm.set(true);
  }

  openProjectEdit(project: Project): void {
    this.selectedProjectForEdit.set({ ...project, tasks: [...project.tasks] });
    this.showProjectForm.set(true);
  }

  onProjectSaved(project: Project): void {
    this.projectSaving.set(true);
    const operation = project.id
      ? this.projectService.updateProject(project.id, project)
      : this.projectService.addProject(project);

    operation.subscribe({
      next: (saved) => {
        this.projects.update(list =>
          project.id
            ? list.map(item => item.id === saved.id ? { ...saved } : item)
            : [...list, { ...saved }]
        );
        this.notificationService.show(project.id ? 'Projet modifié' : 'Projet ajouté');
        this.showProjectForm.set(false);
        this.selectedProjectForEdit.set(null);
        this.projectSaving.set(false);
      },
      error: () => this.projectSaving.set(false),
    });
  }

  onTaskSaved(event: { projectId: number; task: Task }): void {
    this.projects.update(list =>
      list.map(project => project.id !== event.projectId
        ? project
        : {
            ...project,
            tasks: event.task.id && project.tasks.some(task => task.id === event.task.id)
              ? project.tasks.map(task => task.id === event.task.id ? { ...event.task } : task)
              : [...project.tasks, { ...event.task }],
          })
    );
  }

  ngOnInit(): void {
    this.projectService.getProjects().subscribe(projects => {
      this.projects.set(projects);
    });
  }

  onProjectSelected(project: Project): void {
    this.selectedProject.set(project);
    this.recentProjectsService.add(project);
    this.notificationService.show(`Projet ouvert : ${project.name}`);
  }
}
