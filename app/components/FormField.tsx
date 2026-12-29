import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";

interface FormFieldProps extends React.ComponentProps<"input"> {
  id: string;
  label: string;
  error?: string;
}

export default function FormField({ id, label, error, ...props }: FormFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div>
      <Label htmlFor={id} className="mb-2">
        {label}
      </Label>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      {error && (
        <p id={errorId} className="mt-1.5 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
