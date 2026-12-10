import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "templates";

export type Template = {
  id: number;
  label: string;
  offsetDate: number;
  subtasks: { label: string; offsetDate: number }[];
};

export async function getTemplates(): Promise<Template[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return parsed;
  } catch {
    return [];
  }
}

export async function getTemplate(id: number): Promise<Template | null> {
  const template = (await getTemplates()).find((t) => t.id === id);
  return template || null;
}

async function setTemplates(templates: Template[]) {
  await AsyncStorage.setItem(KEY, JSON.stringify(templates));
}

export async function saveTemplate(template: Template) {
  const all = await getTemplates();
  const next = [...all, template];
  await setTemplates(next);
}

export async function deleteTemplate(id: number): Promise<Template[]> {
  const next = (await getTemplates()).filter((t) => t.id !== id);
  await setTemplates(next);
  return next;
}

export async function initTemplates() {
  const raw = await AsyncStorage.getItem("templates");
  if (raw === null) {
    await AsyncStorage.setItem("templates", JSON.stringify([]));
  }
}
