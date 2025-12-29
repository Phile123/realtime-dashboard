
export type Role = 'admin' | 'user';

export interface User {
  username: string;
  role: Role;
  name: string;
  password?: string;
}

export interface ActivityLog {
  id: string;
  project_id: string;
  actor: string;
  action: string;
  role: string;
  created_at: string;
}

export interface ProjectInfo {
  title: string;
  supervisor: string;
  students: string[];
  deadline: string;
}

export interface ProjectStatus {
  design: string;
  programming: string;
  construction: string;
}

export interface Task {
  id: string;
  name: string;
  owner: string;
  start: string;
  end: string;
  progress: number;
  status: 'Pending' | 'In Progress' | 'Done' | 'Late';
  phase: string;
  isRisk?: boolean;
}

export interface ProductUpdate {
  id: string;
  by: string;
  at: string;
  progress: number;
  note: string;
  images: string[];
  approved: boolean;
}

export interface PracticeProduct {
  id: string;
  name: string;
  owner: string;
  target: string;
  updates: ProductUpdate[];
}

export interface BOMItem {
  id: string;
  code: string;
  name: string;
  brand: string;
  qty: number;
  unit: string;
  price: number;
  link: string;
  status: string;
  category: string;
  order?: number;
}

export interface Issue {
  id: number;
  date: string;
  issue: string;
  hypothesis: string;
  solution: string;
  lesson: string;
  status: 'Pending' | 'In Progress' | 'Resolved';
  severity: 'low' | 'medium' | 'high';
}

export interface Meeting {
  id: string;
  week: string;
  date: string;
  content: string;
  feedback: string;
  deadline: string;
  status: string;
}

export interface ProjectData {
  info: ProjectInfo;
  status: ProjectStatus;
  tasks: Task[];
  bom: BOMItem[];
  logs: Issue[];
  meetings: Meeting[];
  practice: PracticeProduct[];
}

export type ViewType = 'dashboard' | 'planning' | 'bom' | 'logs' | 'meetings' | 'practice' | 'admin-settings';