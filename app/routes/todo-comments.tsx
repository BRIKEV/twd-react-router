import { useNavigation } from "react-router";
import type { Route } from "./+types/todo-comments";
import CommentForm from "~/components/CommentForm";
import CommentItem from "~/components/CommentItem";
import { addCommentAction, readComment, validateComment } from "~/loaders/todo";
import { useTodo } from "./todo";

export const action = ({ request, params }: Route.ActionArgs) =>
  addCommentAction({ request, params });

export default function TodoComments({ actionData }: Pick<Route.ComponentProps, "actionData">) {
  const { comments } = useTodo();
  const navigation = useNavigation();

  // Show a valid comment at once, while the action is still running.
  const sending = navigation.formMethod === "POST" ? navigation.formData : undefined;
  const sent = sending && readComment(sending);
  const pendingComment = sent && !validateComment(sent) ? sent : undefined;

  return (
    <div className="grid items-start gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <CommentForm
        actionData={actionData}
        isPosting={Boolean(sending)}
        commentCount={comments.length}
      />
      {comments.length === 0 && !pendingComment ? (
        <p className="rounded-lg border border-dashed px-6 py-12 text-center text-muted-foreground">
          No comments yet. Start the conversation.
        </p>
      ) : (
        <ul aria-label="Comments" className="space-y-4">
          {pendingComment && <CommentItem {...pendingComment} />}
          {comments.map((comment) => (
            <CommentItem key={comment.id} {...comment} />
          ))}
        </ul>
      )}
    </div>
  );
}
