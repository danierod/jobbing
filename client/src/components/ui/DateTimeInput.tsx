import { Input } from "./Input";
import type { InputHTMLAttributes } from "react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label?: string;
};

export function DateTimeInput({ label, ...props }: Props) {
  return <Input label={label} type="datetime-local" {...props} />;
}

export function DateInput({ label, ...props }: Props) {
  return <Input label={label} type="date" {...props} />;
}
