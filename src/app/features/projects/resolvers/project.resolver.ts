import { inject } from '@angular/core';
import { RedirectCommand, Router, type ResolveFn } from '@angular/router';
import { map } from 'rxjs';
import type { Project } from '../models/project.model';
import { ProjectService } from '../../../core/services/project.service';

export const projectResolver: ResolveFn<Project | RedirectCommand> = (route) => {
  const projectService = inject(ProjectService);
  const router = inject(Router);
  const id = route.paramMap.get('id');

  if (!id) {
    return new RedirectCommand(router.parseUrl('/not-found'));
  }

  return projectService.getProjectById(id).pipe(
    map((project) => project ?? new RedirectCommand(router.parseUrl('/not-found')))
  );
};
