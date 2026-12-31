import Form from "next/form";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface SearchFormProps {
  action: string;
  placeholder: string;
  defaultValue?: string;
  /** Otros filtros de la URL que hay que conservar. */
  hidden?: Record<string, string | undefined>;
}

export function SearchForm({
  action,
  placeholder,
  defaultValue,
  hidden = {},
}: SearchFormProps) {
  return (
    <Form action={action} className="relative w-full max-w-sm">
      {Object.entries(hidden).map(
        ([name, value]) =>
          value && <input key={name} type="hidden" name={name} value={value} />,
      )}
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
      <Input
        key={defaultValue}
        type="search"
        name="q"
        defaultValue={defaultValue}
        placeholder={placeholder}
        aria-label={placeholder}
        className="pl-9"
      />
    </Form>
  );
}
