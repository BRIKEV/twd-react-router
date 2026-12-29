import { useEffect, useRef } from "react";
import { Form } from "react-router";
import Alert from "~/components/Alert";
import FormField from "~/components/FormField";
import { Button } from "~/components/ui/button";
import { Label } from "~/components/ui/label";
import type { CommentErrors, CommentValues } from "~/loaders/todo";

interface CommentFormProps {
  actionData?: { values: CommentValues; errors: CommentErrors };
  isPosting: boolean;
  commentCount: number;
}

export default function CommentForm({ actionData, isPosting, commentCount }: CommentFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const errors = isPosting ? undefined : actionData?.errors;

  // A new comment in the list means the action worked.
  useEffect(() => formRef.current?.reset(), [commentCount]);

  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [errors]);

  return (
    <Form
      ref={formRef}
      method="post"
      noValidate
      preventScrollReset
      className="space-y-4 rounded-lg border bg-card p-6"
    >
      <h2 className="font-semibold">Add a comment</h2>
      <FormField
        id="author"
        name="author"
        label="Name"
        autoComplete="name"
        defaultValue={actionData?.values.author}
        error={errors?.author}
      />
      <div>
        <Label htmlFor="text" className="mb-2">
          Comment
        </Label>
        <textarea
          id="text"
          name="text"
          rows={4}
          defaultValue={actionData?.values.text}
          aria-invalid={errors?.text ? true : undefined}
          aria-describedby={errors?.text ? "text-error" : undefined}
          className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-base outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 md:text-sm"
        />
        {errors?.text && (
          <p id="text-error" className="mt-1.5 text-sm text-destructive">
            {errors.text}
          </p>
        )}
      </div>
      {errors?.form && <Alert>{errors.form}</Alert>}
      <Button type="submit" disabled={isPosting} className="w-full">
        {isPosting ? "Posting..." : "Post comment"}
      </Button>
    </Form>
  );
}
