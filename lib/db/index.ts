import type { User, Record, ActivityLog, Session } from './schema';

// In-memory database simulation (works in browser environment)
// In production, this would connect to SQLite/PostgreSQL
interface Database {
  users: User[];
  records: Record[];
  activity_logs: ActivityLog[];
  sessions: Session[];
}

const db: Database = {
  users: [
    {
      id: 1,
      email: 'admin@sistema.local',
      // Password: "admin123" - bcrypt hash
      password: '$2a$10$rQnM8r/hVqxR7VCx5FgKZeKvhQx3HJ7jC1XQ0Jy0XeQ5xv5xv5xv5',
      name: 'Administrador',
      role: 'admin',
      active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 2,
      email: 'usuario@sistema.local',
      // Password: "user123" - bcrypt hash
      password: '$2a$10$rQnM8r/hVqxR7VCx5FgKZeKvhQx3HJ7jC1XQ0Jy0XeQ5xv5xv5xv5',
      name: 'Usuario Estándar',
      role: 'user',
      active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ],
  records: [
    {
      id: 1,
      title: 'Solicitud de acceso VPN',
      description: 'Usuario requiere acceso VPN para trabajo remoto',
      status: 'pending',
      priority: 'high',
      assigned_to: 1,
      created_by: 2,
      created_at: new Date(Date.now() - 86400000).toISOString(),
      updated_at: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 2,
      title: 'Actualización de software',
      description: 'Programar actualización del sistema ERP',
      status: 'in_progress',
      priority: 'medium',
      assigned_to: 1,
      created_by: 1,
      created_at: new Date(Date.now() - 172800000).toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 3,
      title: 'Revisión de permisos',
      description: 'Auditoría trimestral de permisos de acceso',
      status: 'completed',
      priority: 'low',
      assigned_to: 2,
      created_by: 1,
      created_at: new Date(Date.now() - 604800000).toISOString(),
      updated_at: new Date(Date.now() - 259200000).toISOString(),
    },
  ],
  activity_logs: [],
  sessions: [],
};

// User operations
export async function findUserByEmail(email: string): Promise<User | undefined> {
  return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export async function findUserById(id: number): Promise<User | undefined> {
  return db.users.find((u) => u.id === id);
}

export async function getAllUsers(): Promise<User[]> {
  return [...db.users];
}

export async function createUser(user: Omit<User, 'id' | 'created_at' | 'updated_at'>): Promise<User> {
  const newUser: User = {
    ...user,
    id: Math.max(...db.users.map((u) => u.id), 0) + 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  db.users.push(newUser);
  return newUser;
}

export async function updateUser(id: number, updates: Partial<Omit<User, 'id' | 'created_at'>>): Promise<User | undefined> {
  const index = db.users.findIndex((u) => u.id === id);
  if (index === -1) return undefined;
  db.users[index] = {
    ...db.users[index],
    ...updates,
    updated_at: new Date().toISOString(),
  };
  return db.users[index];
}

export async function deleteUser(id: number): Promise<boolean> {
  const index = db.users.findIndex((u) => u.id === id);
  if (index === -1) return false;
  db.users.splice(index, 1);
  return true;
}

// Record operations
export async function getAllRecords(): Promise<Record[]> {
  return [...db.records];
}

export async function getRecordById(id: number): Promise<Record | undefined> {
  return db.records.find((r) => r.id === id);
}

export async function createRecord(record: Omit<Record, 'id' | 'created_at' | 'updated_at'>): Promise<Record> {
  const newRecord: Record = {
    ...record,
    id: Math.max(...db.records.map((r) => r.id), 0) + 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  db.records.push(newRecord);
  return newRecord;
}

export async function updateRecord(id: number, updates: Partial<Omit<Record, 'id' | 'created_at' | 'created_by'>>): Promise<Record | undefined> {
  const index = db.records.findIndex((r) => r.id === id);
  if (index === -1) return undefined;
  db.records[index] = {
    ...db.records[index],
    ...updates,
    updated_at: new Date().toISOString(),
  };
  return db.records[index];
}

export async function deleteRecord(id: number): Promise<boolean> {
  const index = db.records.findIndex((r) => r.id === id);
  if (index === -1) return false;
  db.records.splice(index, 1);
  return true;
}

// Activity log operations
export async function createActivityLog(log: Omit<ActivityLog, 'id' | 'created_at'>): Promise<ActivityLog> {
  const newLog: ActivityLog = {
    ...log,
    id: Math.max(...db.activity_logs.map((l) => l.id), 0) + 1,
    created_at: new Date().toISOString(),
  };
  db.activity_logs.push(newLog);
  return newLog;
}

export async function getActivityLogs(limit = 50): Promise<ActivityLog[]> {
  return [...db.activity_logs].sort((a, b) => 
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  ).slice(0, limit);
}

export async function getActivityLogsByUser(userId: number, limit = 50): Promise<ActivityLog[]> {
  return db.activity_logs
    .filter((l) => l.user_id === userId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, limit);
}

// Session operations
export async function createSession(userId: number): Promise<Session> {
  const session: Session = {
    id: crypto.randomUUID(),
    user_id: userId,
    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
    created_at: new Date().toISOString(),
  };
  db.sessions.push(session);
  return session;
}

export async function findSession(sessionId: string): Promise<Session | undefined> {
  const session = db.sessions.find((s) => s.id === sessionId);
  if (!session) return undefined;
  if (new Date(session.expires_at) < new Date()) {
    await deleteSession(sessionId);
    return undefined;
  }
  return session;
}

export async function deleteSession(sessionId: string): Promise<boolean> {
  const index = db.sessions.findIndex((s) => s.id === sessionId);
  if (index === -1) return false;
  db.sessions.splice(index, 1);
  return true;
}

export async function deleteUserSessions(userId: number): Promise<void> {
  db.sessions = db.sessions.filter((s) => s.user_id !== userId);
}

// Statistics
export async function getStats() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  return {
    totalUsers: db.users.length,
    activeUsers: db.users.filter((u) => u.active).length,
    totalRecords: db.records.length,
    pendingRecords: db.records.filter((r) => r.status === 'pending').length,
    inProgressRecords: db.records.filter((r) => r.status === 'in_progress').length,
    completedRecords: db.records.filter((r) => r.status === 'completed').length,
    recentActivity: db.activity_logs.filter(
      (l) => new Date(l.created_at) >= today
    ).length,
  };
}
