import { useTodo } from "./todo";

export default function TodoDetails() {
  const { todo, comments } = useTodo();
  const lastComment = comments[0];

  return (
    <dl className="grid gap-6 rounded-lg border bg-card p-6 sm:grid-cols-[10rem_1fr]">
      <dt className="font-medium">Description</dt>
      <dd className="text-muted-foreground">{todo.description}</dd>
      <dt className="font-medium">Due date</dt>
      <dd className="font-mono text-sm text-muted-foreground">{todo.date}</dd>
      <dt className="font-medium">Last comment</dt>
      <dd className="text-muted-foreground">
        {lastComment ? `${lastComment.author}: ${lastComment.text}` : "No comments yet"}
      </dd>
    </dl>
  );
}
