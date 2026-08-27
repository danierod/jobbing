import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { NoteComposer } from "./NoteComposer";

describe("NoteComposer", () => {
  it("submits a trimmed note and clears the field", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<NoteComposer onSubmit={onSubmit} />);

    const field = screen.getByPlaceholderText("Leave a note…");
    await user.type(field, "  Recruiter was warm  ");
    await user.click(screen.getByRole("button", { name: "Comment" }));

    expect(onSubmit).toHaveBeenCalledWith("Recruiter was warm");
    expect(field).toHaveValue("");
  });
});
