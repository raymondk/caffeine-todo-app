import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { TodoItemWithId, UserProfile, TodoStatus } from '../backend';
import { toast } from 'sonner';

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      toast.success('Profile saved successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to save profile: ${error.message}`);
    },
  });
}

export function useGetTodos(showDone: boolean) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<TodoItemWithId[]>({
    queryKey: ['todos', showDone],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTodos(showDone);
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useCreateTodo() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { title: string; description: string; dueDate: bigint | null }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createTodo(params.title, params.description, params.dueDate);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
      toast.success('To-do item created successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to create to-do: ${error.message}`);
    },
  });
}

export function useUpdateTodo() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      id: bigint;
      title: string;
      description: string;
      dueDate: bigint | null;
      status: TodoStatus;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateTodo(params.id, params.title, params.description, params.dueDate, params.status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
      toast.success('To-do item updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update to-do: ${error.message}`);
    },
  });
}

export function useDeleteTodo() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteTodo(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
      toast.success('To-do item deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete to-do: ${error.message}`);
    },
  });
}

export function useUpdateStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { id: bigint; status: TodoStatus }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateStatus(params.id, params.status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to update status: ${error.message}`);
    },
  });
}
