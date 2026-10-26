"use client";

import { cn } from "cn";
import {
  createContext,
  useContext,
  useId,
  type ComponentProps,
  type PropsWithChildren,
} from "react";

import { Input } from "./input";
import { Button, type ButtonProps } from "./link-button";

type InputProps = ComponentProps<typeof Input>;

interface InputGroupRootProps {
  className?: string;
  focusMode?: "container" | "individual";
  size?: ButtonProps["size"];
}

interface InputGroupContextValue extends InputGroupRootProps {
  inputId: string;
  descriptionId: string;
}

const InputGroupContext = createContext<InputGroupContextValue | null>(null);

function Root({
  size,
  children,
  className,
  focusMode = "container",
}: PropsWithChildren<InputGroupRootProps>) {
  const value = { size, inputId: useId(), descriptionId: useId(), focusMode };
  const individual = focusMode === "individual";

  return (
    <InputGroupContext.Provider value={value}>
      <div
        className={cn(
          "flex h-9 w-full gap-0 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors",
          size === "xs" && "h-7 text-xs",
          size === "sm" && "h-8 text-sm",
          size === "lg" && "h-10 text-base",
          "flex w-full gap-0 border-0 px-0",
          individual
            ? "isolate overflow-visible"
            : "overflow-hidden shadow-xs ring ring-border focus-within:ring-ring",
          className,
        )}
      >
        {children}
      </div>
    </InputGroupContext.Provider>
  );
}

function Label({ children }: PropsWithChildren) {
  const value = useContext(InputGroupContext);
  const individual = value?.focusMode === "individual";

  return (
    <label
      htmlFor={value?.inputId}
      className={cn(
        "flex h-full items-center px-2 text-muted-foreground",
        individual && "first:rounded-l-[inherit] last:rounded-r-[inherit]",
      )}
    >
      {children}
    </label>
  );
}

function GroupInput(props: InputProps) {
  const value = useContext(InputGroupContext);
  const individual = value?.focusMode === "individual";

  return (
    <Input
      id={value?.inputId}
      aria-describedby={value?.descriptionId}
      {...props}
      className={cn(
        "grow rounded-none border-0 bg-background px-2 font-sans",
        individual
          ? "relative ring ring-border first:rounded-l-[inherit] last:rounded-r-[inherit] focus:relative"
          : "focus:border-border",
        props.className,
      )}
    />
  );
}

function Description({ children }: PropsWithChildren) {
  const value = useContext(InputGroupContext);
  const individual = value?.focusMode === "individual";

  return (
    <span
      id={value?.descriptionId}
      className={cn(
        "flex h-full items-center px-2 text-muted-foreground",
        individual && "first:rounded-l-[inherit] last:rounded-r-[inherit]",
      )}
    >
      {children}
    </span>
  );
}

function GroupButton({ children, className, ...props }: PropsWithChildren<ButtonProps>) {
  const value = useContext(InputGroupContext);
  const individual = value?.focusMode === "individual";

  return (
    <Button
      {...props}
      size={value?.size ?? "base"}
      className={cn(
        "rounded-none disabled:bg-muted disabled:text-muted-foreground",
        individual &&
          "relative ring ring-border first:rounded-l-[inherit] last:rounded-r-[inherit] focus:relative",
        className,
      )}
    >
      {children}
    </Button>
  );
}

export {
  Description as InputGroupDescription,
  Root as InputGroup,
  GroupButton as InputGroupButton,
  GroupInput as InputGroupInput,
  Label as InputGroupLabel,
};
