"use client";

import { Field } from "@/components/calm/ui";
import { Eye, EyeOff } from "lucide-react";
import React, { useState } from "react";

type Props = Omit<React.ComponentProps<typeof Field>, "type" | "after" | "ref">;

/** A password or PIN, hidden until the customer asks to see it. */
export const PasswordField = (props: Props) => {
  const [seen, setSeen] = useState(false);
  const Icon = seen ? EyeOff : Eye;
  return (
    <Field
      {...props}
      type={seen ? "text" : "password"}
      after={
        <button
          type="button"
          aria-label={`${seen ? "Hide" : "Show"} ${props.label.toLowerCase()}`}
          onClick={() => setSeen(!seen)}
          className="-mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-pf-muted hover:bg-pf-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Icon size={19} aria-hidden="true" />
        </button>
      }
    />
  );
};
