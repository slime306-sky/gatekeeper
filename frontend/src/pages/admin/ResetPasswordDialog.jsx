import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FieldGroup } from "@/components/ui/field";
import { FormDialog } from "@/components/FormDialog";
import { PasswordField } from "@/components/PasswordField";
import { resetPasswordSchema } from "@/utils/schemas/auth";
import { applyServerErrors } from "@/utils/errors";

export function ResetPasswordDialog({ user, onSubmit, onClose }) {
  const form = useForm({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onTouched",
    defaultValues: { password: "", confirmPassword: "" },
  });

  const handleSubmit = async (values) => {
    try {
      await onSubmit(user?.id, values.password);
      onClose();
    } catch (err) {
      applyServerErrors(err, form.setError);
    }
  };

  return (
    <FormDialog
      form={form}
      onSubmit={handleSubmit}
      onClose={onClose}
      title={`Reset password — ${user?.username ?? ""}`}
      description="Set a new password (at least 6 characters). The user can sign in with it immediately."
      submitLabel="Reset password"
    >
      <FieldGroup>
        <PasswordField
          control={form.control}
          name="password"
          label="New password"
          autoComplete="new-password"
        />
        <PasswordField
          control={form.control}
          name="confirmPassword"
          label="Confirm password"
          autoComplete="new-password"
        />
      </FieldGroup>
    </FormDialog>
  );
}

export default ResetPasswordDialog;
