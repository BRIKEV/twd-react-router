import { api } from "./client";

export interface Todo {
  id: string;
  title: string;
  description: string;
  date: string;
}

export interface NewTodo {
  title: string;
  description: string;
  date: string;
}

export const fetchTodos = async () => {
  const response = await api.get<Todo[]>('/todos');
  return response.data;
};

export const fetchTodo = async (id: string) => {
  const response = await api.get<Todo>(`/todos/${id}`);
  return response.data;
};

export const createTodo = async (todo: NewTodo) => {
  const response = await api.post<Todo>('/todos', todo);
  return response.data;
};

export const deleteTodo = async (id: string) => {
  await api.delete(`/todos/${id}`);
};
