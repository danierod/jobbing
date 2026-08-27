import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ApplicationCard } from "./ApplicationCard";
import { makeApplication } from "../../test/fixtures";
import { PHASE_LABELS } from "../../types";

describe("ApplicationCard", () => {
  it("renders company, role, next interview, and phase", () => {
    render(
      <ApplicationCard
        application={makeApplication({
          nextInterviewAt: new Date(Date.now() + 86400000 * 2).toISOString(),
          nextInterviewPhase: "technical_code_challenge",
        })}
      />,
    );

    expect(screen.getByText("Acme Robotics")).toBeInTheDocument();
    expect(screen.getByText("Staff Engineer")).toBeInTheDocument();
    expect(screen.getByText(PHASE_LABELS.technical_code_challenge)).toBeInTheDocument();
    expect(screen.getByText(/in /i)).toBeInTheDocument();
  });
});

describe("ApplicationCard interaction", () => {
  it("calls onOpen when clicked", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(<ApplicationCard application={makeApplication()} onOpen={onOpen} />);
    await user.click(screen.getByText("Acme Robotics"));
    expect(onOpen).toHaveBeenCalled();
  });
});
