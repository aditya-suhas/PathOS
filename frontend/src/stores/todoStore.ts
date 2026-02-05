import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface TodoItem {
  id: string;
  milestoneId: string;
  title: string;
  description: string;
  type: 'conference' | 'cold_call' | 'project_idea' | 'networking' | 'workshop';
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  date?: string;
  location?: string;
  contactInfo?: string;
  completedAt?: number;
}

type TodoFilter = 'all' | 'high' | 'medium' | 'low' | 'completed';
type TodoGroupBy = 'type' | 'priority' | 'milestone' | 'none';

interface TodoState {
  // Completion state - tracks which todos are completed
  completedTodos: Record<string, boolean>;

  // UI state
  filter: TodoFilter;
  groupBy: TodoGroupBy;
  isCollapsed: boolean;

  // Actions
  toggleTodo: (todoId: string) => void;
  setTodoCompleted: (todoId: string, completed: boolean) => void;
  setFilter: (filter: TodoFilter) => void;
  setGroupBy: (groupBy: TodoGroupBy) => void;
  setCollapsed: (collapsed: boolean) => void;

  // Getters (computed)
  isCompleted: (todoId: string) => boolean;
  getCompletedCount: () => number;
}

export const useTodoStore = create<TodoState>()(
  persist(
    (set, get) => ({
      completedTodos: {},
      filter: 'all',
      groupBy: 'type',
      isCollapsed: false,

      toggleTodo: (todoId: string) => {
        set((state) => ({
          completedTodos: {
            ...state.completedTodos,
            [todoId]: !state.completedTodos[todoId],
          },
        }));

        // Optionally sync to Supermemory
        const isNowCompleted = !get().completedTodos[todoId];
        if (isNowCompleted) {
          // Fire and forget - store completion in Supermemory
          fetch('/api/supermemory/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'roadmap',
              data: {
                title: `Completed todo: ${todoId}`,
                status: 'completed',
                phase: 0,
                careerPath: 'action-item',
              },
            }),
          }).catch(console.error);
        }
      },

      setTodoCompleted: (todoId: string, completed: boolean) => {
        set((state) => ({
          completedTodos: {
            ...state.completedTodos,
            [todoId]: completed,
          },
        }));
      },

      setFilter: (filter: TodoFilter) => {
        set({ filter });
      },

      setGroupBy: (groupBy: TodoGroupBy) => {
        set({ groupBy });
      },

      setCollapsed: (collapsed: boolean) => {
        set({ isCollapsed: collapsed });
      },

      isCompleted: (todoId: string) => {
        return get().completedTodos[todoId] ?? false;
      },

      getCompletedCount: () => {
        return Object.values(get().completedTodos).filter(Boolean).length;
      },
    }),
    {
      name: 'todo-storage',
      partialize: (state) => ({
        completedTodos: state.completedTodos,
        filter: state.filter,
        groupBy: state.groupBy,
        isCollapsed: state.isCollapsed,
      }),
    }
  )
);

// Helper function to group todos
export function groupTodos(
  todos: TodoItem[],
  groupBy: TodoGroupBy
): Record<string, TodoItem[]> {
  if (groupBy === 'none') {
    return { 'All Items': todos };
  }

  const groups: Record<string, TodoItem[]> = {};

  todos.forEach((todo) => {
    let key: string;
    switch (groupBy) {
      case 'type':
        key = todo.type;
        break;
      case 'priority':
        key = todo.priority;
        break;
      case 'milestone':
        key = todo.milestoneId;
        break;
      default:
        key = 'other';
    }

    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(todo);
  });

  return groups;
}

// Labels for group headers
export const groupLabels: Record<string, Record<string, string>> = {
  type: {
    conference: '📅 Conferences',
    cold_call: '📞 Cold Calls',
    project_idea: '💡 Project Ideas',
    networking: '🤝 Networking',
    workshop: '⚡ Workshops',
  },
  priority: {
    high: '🔴 High Priority',
    medium: '🟡 Medium Priority',
    low: '🟢 Low Priority',
  },
};
