import { supabase } from "../lib/supabase";

const LIST_COLUMNS =
  "id, name, user_id, created_at, tasks ( id, text, done, created_at )";

function normalizeList(list, userId) {
  return {
    id: list.id,
    name: list.name,
    user_id: list.user_id,
    isOwner: list.user_id === userId,
    tasks: (list.tasks ?? [])
      .slice()
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .map((task) => ({ id: task.id, text: task.text, done: task.done })),
  };
}

export async function fetchLists(userId) {
  const [ownedResult, memberResult] = await Promise.all([
    supabase
      .from("lists")
      .select(LIST_COLUMNS)
      .eq("user_id", userId)
      .order("created_at", { ascending: true }),
    supabase.from("list_members").select("list_id").eq("user_id", userId),
  ]);

  if (ownedResult.error) throw ownedResult.error;
  if (memberResult.error) throw memberResult.error;

  const owned = ownedResult.data ?? [];
  const ownedIds = new Set(owned.map((list) => list.id));
  const sharedIds = [...new Set((memberResult.data ?? []).map((member) => member.list_id))]
    .filter((id) => !ownedIds.has(id));

  const sharedResult = sharedIds.length
    ? await supabase
        .from("lists")
        .select(LIST_COLUMNS)
        .in("id", sharedIds)
        .order("created_at", { ascending: true })
    : { data: [] };

  if (sharedResult.error) throw sharedResult.error;

  return [...owned, ...(sharedResult.data ?? [])]
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
    .map((list) => normalizeList(list, userId));
}

export async function createList(name) {
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();

  if (sessionError) throw sessionError;
  if (!session) throw new Error("You must be signed in to create a list.");

  const { data, error } = await supabase
    .from("lists")
    .insert({ name: name.trim() })
    .select("id, name, user_id, created_at")
    .single();

  if (error) throw error;

  return { id: data.id, name: data.name, user_id: data.user_id, isOwner: true, tasks: [] };
}

export async function renameList(listId, name) {
  const { data, error } = await supabase
    .from("lists")
    .update({ name: name.trim() })
    .eq("id", listId)
    .select("id, name")
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error("List not found or not accessible.");

  return data;
}

export async function deleteList(listId) {
  const { data, error } = await supabase
    .from("lists")
    .delete()
    .eq("id", listId)
    .select("id");

  if (error) throw error;
  if (!data?.length) throw new Error("List not found or not accessible.");
}

export async function addTask(userId, listId, text) {
  const { data, error } = await supabase
    .from("tasks")
    .insert({ user_id: userId, list_id: listId, text: text.trim() })
    .select("id, text, done, created_at")
    .single();

  if (error) throw error;

  return { id: data.id, text: data.text, done: data.done };
}

export async function updateTask(taskId, text) {
  const { data, error } = await supabase
    .from("tasks")
    .update({ text: text.trim() })
    .eq("id", taskId)
    .select("id, text, done")
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error("Task not found or not accessible.");

  return data;
}

export async function toggleTask(taskId, done) {
  const { data, error } = await supabase
    .from("tasks")
    .update({ done })
    .eq("id", taskId)
    .select("id, text, done")
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error("Task not found or not accessible.");

  return data;
}

export async function deleteTask(taskId) {
  const { data, error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", taskId)
    .select("id");

  if (error) throw error;
  if (!data?.length) throw new Error("Task not found or not accessible.");
}

export async function shareListByEmail(listId, email) {
  const { data, error } = await supabase.rpc("share_list_by_email", {
    p_list_id: listId,
    p_email: email.trim(),
  });

  if (error) {
    if (error.message.includes("No account found")) {
      throw new Error("No account found with that email.");
    }
    if (error.message.includes("Not authorized")) {
      throw new Error("You can only share lists you own.");
    }
    throw error;
  }

  return data;
}

export async function fetchListMembers(listId) {
  const { data, error } = await supabase.rpc("fetch_list_members", {
    p_list_id: listId,
  });

  if (error) throw error;

  return (data ?? []).map((member) => ({
    userId: member.user_id,
    role: member.role,
    username: member.username,
    email: member.email,
  }));
}