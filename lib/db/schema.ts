// Database schema definitions
export interface User {
  id: number;
  email: string;
  password: string;
  name: string;
  role: 'admin' | 'user';
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Record {
  id: number;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  assigned_to: number | null;
  created_by: number;
  created_at: string;
  updated_at: string;
}

export interface ActivityLog {
  id: number;
  user_id: number;
  action: 'login' | 'logout' | 'create' | 'update' | 'delete';
  entity_type: 'user' | 'record' | 'session';
  entity_id: number | null;
  details: string;
  ip_address: string;
  created_at: string;
}

export interface Session {
  id: string;
  user_id: number;
  expires_at: string;
  created_at: string;
}
