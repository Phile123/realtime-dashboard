
import { supabase } from './supabaseClient';
import { ProjectData, User, ActivityLog } from '../types';

const PROJECT_ID = 'main-project';
const STORAGE_KEY_DATA = 'iep_project_fallback';
const STORAGE_KEY_USERS = 'iep_users_fallback';

export type RealtimeStatus = 'CONNECTING' | 'LIVE' | 'ERROR';

export const databaseService = {
  isTableMissing(error: any) {
    return error?.message?.includes('schema cache') || error?.code === '42P01';
  },

  // --- PROJECT DATA ---
  async getProjectData(): Promise<ProjectData | null> {
    const { data, error } = await supabase
      .from('projects')
      .select('content')
      .eq('id', PROJECT_ID)
      .maybeSingle();

    if (error) {
      if (this.isTableMissing(error)) {
        const local = localStorage.getItem(STORAGE_KEY_DATA);
        return local ? JSON.parse(local) : null;
      }
      return null;
    }
    return data?.content || null;
  },

  async saveProjectData(data: ProjectData, actor?: string, role?: string): Promise<void> {
    localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(data));
    
    // Nếu có actor/role, set config cho Postgres (Hỗ trợ Trigger tự động)
    if (actor && role) {
      try {
        await supabase.rpc('set_config', { key: 'app.actor', value: actor, is_local: true });
        await supabase.rpc('set_config', { key: 'app.role', value: role, is_local: true });
      } catch (e) {
        // Bỏ qua nếu RPC chưa được định nghĩa
      }
    }

    const { error } = await supabase
      .from('projects')
      .upsert({ 
        id: PROJECT_ID, 
        content: data, 
        updated_at: new Date().toISOString() 
      }, { onConflict: 'id' });
  },

  subscribeToChanges(
    onUpdate: (data: ProjectData) => void,
    onStatusChange?: (status: RealtimeStatus) => void
  ) {
    onStatusChange?.('CONNECTING');
    const channel = supabase
      .channel(`realtime-iep-${PROJECT_ID}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects', filter: `id=eq.${PROJECT_ID}` }, 
      (payload) => {
        if (payload.new && (payload.new as any).content) {
          onUpdate((payload.new as any).content);
        }
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') onStatusChange?.('LIVE');
        else if (status === 'CHANNEL_ERROR') onStatusChange?.('ERROR');
      });
    return channel;
  },

  // --- ACTIVITY LOGS ---
  async getActivityLogs(): Promise<ActivityLog[]> {
    const { data, error } = await supabase
      .from('activity_logs')
      .select('*')
      .eq('project_id', PROJECT_ID)
      .order('created_at', { ascending: false })
      .limit(50);
    
    if (error) return [];
    return data || [];
  },

  async logActivity(actor: string, action: string, role: string): Promise<void> {
    await supabase.from('activity_logs').insert({
      project_id: PROJECT_ID,
      actor,
      action,
      role
    });
  },

  subscribeToActivityLogs(onLog: (log: ActivityLog) => void) {
    const channel = supabase
      .channel(`activity-logs-${PROJECT_ID}`)
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'activity_logs', 
        filter: `project_id=eq.${PROJECT_ID}` 
      }, (payload) => {
        onLog(payload.new as ActivityLog);
      })
      .subscribe();
    return channel;
  },

  // --- USERS MANAGEMENT ---
  async getUsers(): Promise<User[]> {
    const { data, error } = await supabase.from('users').select('*');
    if (error) {
      if (this.isTableMissing(error)) {
        const local = localStorage.getItem(STORAGE_KEY_USERS);
        return local ? JSON.parse(local) : [];
      }
      return [];
    }
    return data || [];
  },

  async saveUsers(users: User[]): Promise<void> {
    const usersToSave = users.map(({ username, role, name, password }) => ({ username, role, name, password }));
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(usersToSave));
    await supabase.from('users').upsert(usersToSave, { onConflict: 'username' });
  }
};
