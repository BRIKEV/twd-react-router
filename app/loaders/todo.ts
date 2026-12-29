import { isAxiosError } from "axios";
import { data, redirect, type ActionFunctionArgs, type LoaderFunctionArgs } from "react-router";
import { createComment, fetchActivity, fetchComments } from "~/api/comments";
import { fetchTodo } from "~/api/todos";

type Params = Pick<LoaderFunctionArgs, "params">;

export async function loadTodo({ params }: Params) {
  const todoId = params.todoId!;
  try {
    const [todo, comments] = await Promise.all([fetchTodo(todoId), fetchComments(todoId)]);
    return { todo, comments };
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) {
      throw data("Todo not found", { status: 404 });
    }
    throw error;
  }
}

export async function loadActivity({ params }: Params) {
  return { activity: await fetchActivity(params.todoId!) };
}

export interface CommentValues {
  author: string;
  text: string;
}

export interface CommentErrors extends Partial<CommentValues> {
  form?: string;
}

export const MAX_COMMENT_LENGTH = 200;

export function readComment(formData: FormData): CommentValues {
  return {
    author: String(formData.get("author") ?? "").trim(),
    text: String(formData.get("text") ?? "").trim(),
  };
}

export function validateComment({ author, text }: CommentValues): CommentErrors | null {
  const errors: CommentErrors = {};
  if (!author) errors.author = "Tell us your name";
  if (!text) errors.text = "Write a comment first";
  if (text.length > MAX_COMMENT_LENGTH) {
    errors.text = `Use ${MAX_COMMENT_LENGTH} characters or fewer`;
  }
  return Object.keys(errors).length > 0 ? errors : null;
}

export async function addCommentAction({
  request,
  params,
}: Pick<ActionFunctionArgs, "request" | "params">) {
  const values = readComment(await request.formData());
  const todoId = params.todoId!;

  const errors = validateComment(values);
  if (errors) return data({ values, errors }, { status: 400 });

  try {
    await createComment({ todoId, ...values });
  } catch {
    const errors: CommentErrors = { form: "The comment was not saved. Please try again." };
    return data({ values, errors }, { status: 502 });
  }
  return redirect(`/todos/${todoId}/comments`);
}
