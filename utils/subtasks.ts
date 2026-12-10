import { create } from "zustand";

export type Subtask = {
  id: string;
  label: string;
  dueDate: number;
};

type State = {
  subtasks: Subtask[];
  addSubtask: (label: string, dueDate: number) => void;
  updateSubtask: (
    id: string,
    patch: { label: string; dueDate: number },
  ) => void;
  getSubtask: (id: string) => Subtask | undefined;
  removeSubtask: (id: string) => void;
  clear: () => void;
};

let i = 0; // TEMP
export const useSubtasks = create<State>((set, get) => ({
  subtasks: [],
  addSubtask: (label, dueDate) =>
    set((s) => ({
      subtasks: [
        ...s.subtasks,
        { id: String(Date.now() + i++), label, dueDate },
      ],
    })),
  getSubtask: (id) => get().subtasks.find((t) => t.id === id),
  removeSubtask: (id) =>
    set((s) => ({ subtasks: s.subtasks.filter((t) => t.id !== id) })),
  updateSubtask: (id, patch) =>
    set((s) => ({
      subtasks: s.subtasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    })),
  clear: () => set({ subtasks: [] }),
}));
