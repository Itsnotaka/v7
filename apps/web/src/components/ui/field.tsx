import type { ComponentProps, ReactNode } from "react";

import { Field as FieldBase } from "@base-ui/react/field";

export function Field({
  children,
  label,
  error,
  description,
}: {
  children: ReactNode;
  label: ReactNode;
  error?: { message: ReactNode; match: ComponentProps<typeof FieldBase.Error>["match"] };
  description?: ReactNode;
}) {
  return (
    <FieldBase.Root className="grid gap-2 has-[[role=switch]]:grid-cols-[auto_1fr] has-[[role=switch]]:items-center has-[input[type=checkbox]]:grid-cols-[auto_1fr] has-[input[type=checkbox]]:items-center">
      <FieldBase.Label className="text-base font-medium text-foreground">{label}</FieldBase.Label>
      {children}
      {error ? (
        <FieldBase.Error className="col-span-full text-sm/5 text-destructive" match={error.match}>
          {error.message}
        </FieldBase.Error>
      ) : description ? (
        <FieldBase.Description className="col-span-full text-sm/5 text-muted-foreground">
          {description}
        </FieldBase.Description>
      ) : null}
    </FieldBase.Root>
  );
}
