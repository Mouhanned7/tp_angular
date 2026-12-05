import type { Task } from './task.model';

export type ProjectStatus = 'En attente' | 'En cours' | 'Terminé';

export interface Project {
  id: number | string;
  name: string;
  description: string;
  status: string;
  startDate: string;
  budget: number;
  tasks: Task[];
  comments?: ProjectComment[];
}

export interface ProjectComment {
  id: string;
  author: string;
  email: string;
  content: string;
  createdAt: string;
}
