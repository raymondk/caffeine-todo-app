import { useState } from 'react';
import type { TodoItemWithId } from '../backend';
import { TodoStatus } from '../backend';
import { useUpdateStatus, useDeleteTodo } from '../hooks/useQueries';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Pencil, Trash2, Calendar, CheckCircle2, Circle, Clock } from 'lucide-react';
import EditTodoDialog from './EditTodoDialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';

interface TodoCardProps {
  todo: TodoItemWithId;
}

export default function TodoCard({ todo }: TodoCardProps) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const { mutate: updateStatus } = useUpdateStatus();
  const { mutate: deleteTodo, isPending: isDeleting } = useDeleteTodo();

  const handleStatusChange = (newStatus: string) => {
    updateStatus({
      id: todo.id,
      status: newStatus as TodoStatus,
    });
  };

  const handleDelete = () => {
    deleteTodo(todo.id);
  };

  const formatDate = (timestamp?: bigint) => {
    if (!timestamp) return null;
    const date = new Date(Number(timestamp) / 1_000_000);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getStatusIcon = (status: TodoStatus) => {
    switch (status) {
      case TodoStatus.done:
        return <CheckCircle2 className="h-4 w-4" />;
      case TodoStatus.inProgress:
        return <Clock className="h-4 w-4" />;
      default:
        return <Circle className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: TodoStatus) => {
    switch (status) {
      case TodoStatus.done:
        return 'default';
      case TodoStatus.inProgress:
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const getStatusLabel = (status: TodoStatus) => {
    switch (status) {
      case TodoStatus.done:
        return 'Done';
      case TodoStatus.inProgress:
        return 'In Progress';
      default:
        return 'To Do';
    }
  };

  const isDone = todo.item.status === TodoStatus.done;

  return (
    <>
      <Card className={`transition-all hover:shadow-md ${isDone ? 'opacity-75' : ''}`}>
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-2">
              <div className="flex items-start gap-3">
                <div className="flex-1">
                  <h3 className={`text-lg font-semibold ${isDone ? 'line-through' : ''}`}>
                    {todo.item.title}
                  </h3>
                  {todo.item.description && (
                    <p className={`mt-1 text-sm text-muted-foreground ${isDone ? 'line-through' : ''}`}>
                      {todo.item.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Select value={todo.item.status} onValueChange={handleStatusChange}>
                  <SelectTrigger className="w-[140px] h-8">
                    <SelectValue>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(todo.item.status)}
                        <span className="text-xs">{getStatusLabel(todo.item.status)}</span>
                      </div>
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={TodoStatus.todo}>
                      <div className="flex items-center gap-2">
                        <Circle className="h-4 w-4" />
                        To Do
                      </div>
                    </SelectItem>
                    <SelectItem value={TodoStatus.inProgress}>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        In Progress
                      </div>
                    </SelectItem>
                    <SelectItem value={TodoStatus.done}>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4" />
                        Done
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>

                {todo.item.dueDate && (
                  <Badge variant="outline" className="gap-1">
                    <Calendar className="h-3 w-3" />
                    {formatDate(todo.item.dueDate)}
                  </Badge>
                )}
              </div>
            </div>

            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsEditDialogOpen(true)}
              >
                <Pencil className="h-4 w-4" />
              </Button>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="icon" disabled={isDeleting}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Task</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete "{todo.item.title}"? This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </CardContent>
      </Card>

      <EditTodoDialog
        todo={todo}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
      />
    </>
  );
}
