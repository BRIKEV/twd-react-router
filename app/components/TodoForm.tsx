import { useEffect, useRef } from "react";
import { useFetcher } from "react-router";
import { useForm, type SubmitHandler } from "react-hook-form";
import Alert from "~/components/Alert";
import FormField from "~/components/FormField";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import type { NewTodo } from "~/api/todos";

export default function TodoForm() {
  const fetcher = useFetcher<{ error: string }>();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<NewTodo>();
  const isSubmitting = fetcher.state !== "idle";
  const error = isSubmitting ? undefined : fetcher.data?.error;

  // Clear the form only once the todo is saved, so a failed request keeps the text.
  const wasSubmitting = useRef(false);
  useEffect(() => {
    if (wasSubmitting.current && !isSubmitting && !error) reset();
    wasSubmitting.current = isSubmitting;
  }, [isSubmitting, error, reset]);

  const onSubmit: SubmitHandler<NewTodo> = (values) => {
    fetcher.submit({ ...values }, { method: "POST", action: "/todos" });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Create New Todo</h2>
        </CardTitle>
        <CardDescription>Add a title, a description and a date</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} method="POST" action="/todos" className="space-y-4">
          <FormField
            id="title"
            label="Title"
            placeholder="Enter todo title"
            error={errors.title?.message}
            {...register("title", { required: "Title is required" })}
          />
          <FormField
            id="description"
            label="Description"
            placeholder="Enter todo description"
            error={errors.description?.message}
            {...register("description", { required: "Description is required" })}
          />
          <FormField
            id="date"
            label="Date"
            type="date"
            error={errors.date?.message}
            {...register("date", { required: "Date is required" })}
          />
          {error && <Alert>{error}</Alert>}
          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? "Creating..." : "Create Todo"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
