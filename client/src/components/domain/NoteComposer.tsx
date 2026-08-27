import { useState } from "react";
import { Button } from "../ui/Button";
import { Textarea } from "../ui/Textarea";

type Props = {
  onSubmit: (body: string) => Promise<unknown> | void;
  placeholder?: string;
};

export function NoteComposer({ onSubmit, placeholder = "Leave a note…" }: Props) {
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    const next = body.trim();
    if (!next || busy) return;
    setBusy(true);
    try {
      await onSubmit(next);
      setBody("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-lg border border-white/[0.08] bg-[#141416] p-3">
      <Textarea
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder={placeholder}
        className="min-h-[72px] border-0 bg-transparent px-0 focus:border-0"
        onKeyDown={(event) => {
          if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
            event.preventDefault();
            void submit();
          }
        }}
      />
      <div className="mt-2 flex justify-end">
        <Button variant="primary" size="sm" onClick={() => void submit()} disabled={!body.trim() || busy}>
          Comment
        </Button>
      </div>
    </div>
  );
}
