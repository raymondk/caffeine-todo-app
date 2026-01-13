import { useState, useEffect } from 'react';
import type { TodoItemWithId } from '../backend';
import { TodoStatus } from '../backend';
import { useUpdateTodo } from '../hooks/useQueries';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Circle, Clock, CheckCircle2 } from 'lucide-react';

interface EditTodoDialogProps {
  todo: TodoItemWithId;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function EditTodoDialog({ todo, open, onOpenChange }: EditTodoDialogProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState<TodoStatus>(TodoStatus.todo);
  const { mutate: updateTodo, isPending } = useUpdateTodo();

  useEffect(() => {
    if (open) {
      setTitle(todo.item.title);
      setDescription(todo.item.description);
      setStatus(todo.item.status);
      if (todo.item.dueDate) {
        const date = new Date(Number(todo.item.dueDate) / 1_000_000);
        setDueDate(date.toISOString().split('T')[0]);
      } else {
        setDueDate('');
      }
    }
  }, [open, todo]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const dueDateBigInt = dueDate
      ? BigInt(new Date(dueDate).getTime() * 1_000_000)
      : null;

    updateTodo(
      {
        id: todo.id,
        title: title.trim(),
        description: description.trim(),
        dueDate: dueDateBigInt,
        status,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Task</DialogTitle>
          <DialogDescription>Update your task details</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-title">Title *</Label>
              <Input
                id="edit-title"
                placeholder="Enter task title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                placeholder="Enter task description (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-dueDate">Due Date</Label>
              <Input
                id="edit-dueDate"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-status">Status</Label>
              <Select value={status} onValueChange={(value) => setStatus(value as TodoStatus)}>
                <SelectTrigger id="edit-status">
                  <SelectValue />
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
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || !title.trim()}>
              {isPending ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                  Updating...
                </>
              ) : (
                'Update Task'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
