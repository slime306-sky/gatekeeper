// Password input with show/hide, using shadcn input-group.
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { FormField } from "@/components/FormFields";

export function PasswordField({ control, name = "password", label = "Password", labelAction, autoComplete = "current-password" }) {
  const [show, setShow] = useState(false);
  return (
    <FormField
      control={control}
      name={name}
      label={label}
      labelAction={labelAction}
      render={({ field, fieldState, id }) => (
        <InputGroup>
          <InputGroupInput id={id} type={show ? "text" : "password"} autoComplete={autoComplete} aria-invalid={fieldState.invalid} {...field} />
          <InputGroupAddon align="inline-end">
            <InputGroupButton size="icon-xs" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"}>
              {show ? <EyeOff /> : <Eye />}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      )}
    />
  );
}
