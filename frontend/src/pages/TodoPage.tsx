import { useState } from 'react';
import { useGetTodos } from '../hooks/useQueries';
import TodoList from '../components/TodoList';
import CreateTodoDialog from '../components/CreateTodoDialog';
import { Button } from '../components/ui/button';
import { Plus } from 'lucide-react';
import { Switch } from '../components/ui/switch';
import { Label } from '../components/ui/label';

export default function TodoPage() {
  const [showDone, setShowDone] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const { data: todos, isLoading } = useGetTodos(showDone);

  const activeTodos = todos?.filter((t) => t.item.status !== 'done') || [];
  const doneTodos = todos?.filter((t) => t.item.status === 'done') || [];

  return (
    <div className="container py-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">My Tasks</h2>
            <p className="text-muted-foreground">Manage your to-do items</p>
          </div>
          <Button onClick={() => setIsCreateDialogOpen(true)} size="lg">
            <Plus className="mr-2 h-5 w-5" />
            New Task
          </Button>
        </div>

        <div className="mb-6 flex items-center space-x-2 rounded-lg border border-border/50 bg-card p-4">
          <Switch
            id="show-done"
            checked={showDone}
            onCheckedChange={setShowDone}
          />
          <Label htmlFor="show-done" className="cursor-pointer">
            Show completed tasks ({doneTodos.length})
          </Label>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
              <p className="text-muted-foreground">Loading tasks...</p>
            </div>
          </div>
        ) : (
          <TodoList todos={todos || []} showDone={showDone} />
        )}

        <CreateTodoDialog
          open={isCreateDialogOpen}
          onOpenChange={setIsCreateDialogOpen}
        />
      </div>
    </div>
  );
}
