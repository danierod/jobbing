import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";
import { Modal } from "./Modal";

describe("Button", () => {
  it("fires onClick", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalled();
  });
});

describe("Modal", () => {
  it("renders title when open and closes from the dismiss control", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Modal open title="New application" onClose={onClose}>
        <p>Body</p>
      </Modal>,
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("New application")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalled();
  });

  it("renders nothing when closed", () => {
    const { container } = render(
      <Modal open={false} title="Hidden" onClose={() => undefined}>
        secret
      </Modal>,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
