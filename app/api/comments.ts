import { api } from "./client";

export interface Comment {
  id: string;
  todoId: string;
  author: string;
  text: string;
  createdAt: string;
}

export type NewComment = Pick<Comment, "todoId" | "author" | "text">;

export interface ActivityEntry {
  id: string;
  todoId: string;
  type: "created" | "comment";
  text: string;
  createdAt: string;
}

const newestFirst = (todoId: string) => ({
  params: { todoId, _sort: "createdAt", _order: "desc" },
});

export const fetchComments = async (todoId: string) => {
  const response = await api.get<Comment[]>("/comments", newestFirst(todoId));
  return response.data;
};

export const createComment = async (comment: NewComment) => {
  const response = await api.post<Comment>("/comments", comment);
  return response.data;
};

export const fetchActivity = async (todoId: string) => {
  const response = await api.get<ActivityEntry[]>("/activity", newestFirst(todoId));
  return response.data;
};
