import { Controller } from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

export function FormField({ control, name, label, description, labelAction, render, className }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className={className}>
          {(label || labelAction) && (
            <div className="flex items-center">
              {label && <FieldLabel htmlFor={name}>{label}</FieldLabel>}
              {labelAction && <div className="ml-auto">{labelAction}</div>}
            </div>
          )}
          {render({ field, fieldState, id: name })}
          {description && <FieldDescription>{description}</FieldDescription>}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}

export function TextField({ control, name, label, description, labelAction, className, ...inputProps }) {
  return (
    <FormField
      control={control}
      name={name}
      label={label}
      description={description}
      labelAction={labelAction}
      className={className}
      render={({ field, fieldState, id }) => <Input id={id} aria-invalid={fieldState.invalid} {...inputProps} {...field} />}
    />
  );
}

export function TextAreaField({ rows = 2, ...props }) {
  return (
    <FormField
      {...props}
      render={({ field, fieldState, id }) => <Textarea id={id} rows={rows} aria-invalid={fieldState.invalid} {...field} />}
    />
  );
}

export function SelectField({ options, placeholder = "Select", ...props }) {
  return (
    <FormField
      {...props}
      render={({ field, fieldState, id }) => (
        <Select value={field.value} onValueChange={(v) => v && field.onChange(v)}>
          <SelectTrigger id={id} className="w-full" aria-invalid={fieldState.invalid} onBlur={field.onBlur}>
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {options.map((o) => (
              <SelectItem key={o.value} value={String(o.value)}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    />
  );
}

export function SwitchField({ control, name, label, description }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Field orientation="horizontal">
          <Switch id={name} checked={field.value} onCheckedChange={field.onChange} />
          <div>
            <FieldLabel htmlFor={name}>{label}</FieldLabel>
            {description && <FieldDescription>{description}</FieldDescription>}
          </div>
        </Field>
      )}
    />
  );
}
