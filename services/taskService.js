import supabase, { isSupabaseConfigured } from './supabaseClient';

const TASKS_TABLE = 'tasks';

function ensureSupabaseConfig() {
  if (!isSupabaseConfigured) {
    throw new Error('Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to your environment.');
  }
}

function normalizeTaskPayload(task) {
  return {
    description: task.description?.trim() || null,
    due_date: task.dueDate ? new Date(task.dueDate).toISOString() : null,
    priority: task.priority || 'Medium',
    status: task.status || 'pending',
    title: task.title.trim(),
  };
}

export async function getTasks() {
  ensureSupabaseConfig();

  const { data, error } = await supabase
    .from(TASKS_TABLE)
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data || [];
}

export async function createTask(task) {
  ensureSupabaseConfig();

  const { data, error } = await supabase
    .from(TASKS_TABLE)
    .insert(normalizeTaskPayload(task))
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function updateTask(taskId, task) {
  ensureSupabaseConfig();

  const { data, error } = await supabase
    .from(TASKS_TABLE)
    .update(normalizeTaskPayload(task))
    .eq('id', taskId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function deleteTask(taskId) {
  ensureSupabaseConfig();

  const { error } = await supabase.from(TASKS_TABLE).delete().eq('id', taskId);

  if (error) {
    throw new Error(error.message);
  }
}

export async function toggleTaskStatus(taskId, currentStatus) {
  ensureSupabaseConfig();

  const nextStatus = currentStatus === 'completed' ? 'pending' : 'completed';
  const { data, error } = await supabase
    .from(TASKS_TABLE)
    .update({ status: nextStatus })
    .eq('id', taskId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
