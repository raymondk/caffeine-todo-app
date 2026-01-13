import type { TodoItemWithId } from '../backend';
import TodoCard from './TodoCard';

interface TodoListProps {
  todos: TodoItemWithId[];
  showDone: boolean;
}

export default function TodoList({ todos, showDone }: TodoListProps) {
  const activeTodos = todos.filter((t) => t.item.status !== 'done');
  const doneTodos = todos.filter((t) => t.item.status === 'done');

  if (todos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border/50 bg-card/50 py-16">
        <svg
          className="mb-4 h-16 w-16 text-muted-foreground/50"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
          />
        </svg>
        <h3 className="mb-2 text-lg font-semibold">No tasks yet</h3>
        <p className="text-sm text-muted-foreground">Create your first task to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {activeTodos.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Active Tasks ({activeTodos.length})
          </h3>
          <div className="space-y-3">
            {activeTodos.map((todo) => (
              <TodoCard key={todo.id.toString()} todo={todo} />
            ))}
          </div>
        </div>
      )}

      {showDone && doneTodos.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Completed Tasks ({doneTodos.length})
          </h3>
          <div className="space-y-3">
            {doneTodos.map((todo) => (
              <TodoCard key={todo.id.toString()} todo={todo} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
