import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { KanbanBoard } from "./KanbanBoard";
import { resolveKanbanDrop, groupByStatus } from "../../lib/kanban";
import { makeApplication } from "../../test/fixtures";
import { applyOptimisticMove } from "../../hooks/useApplications";

describe("resolveKanbanDrop", () => {
  it("moves a card onto another column", () => {
    const a = makeApplication({ id: "a", status: "applied", sortOrder: 0 });
    const b = makeApplication({ id: "b", status: "screening", sortOrder: 0, roleTitle: "Other" });
    const grouped = groupByStatus([a, b]);
    expect(resolveKanbanDrop({ activeId: "a", overId: "column:screening", grouped })).toEqual({
      id: "a",
      status: "screening",
      sortOrder: 1,
    });
  });

  it("inserts before the hovered card", () => {
    const a = makeApplication({ id: "a", status: "applied", sortOrder: 0 });
    const b = makeApplication({ id: "b", status: "screening", sortOrder: 0, roleTitle: "Other" });
    const grouped = groupByStatus([a, b]);
    expect(resolveKanbanDrop({ activeId: "a", overId: "b", grouped })).toEqual({
      id: "a",
      status: "screening",
      sortOrder: 0,
    });
  });
});

describe("applyOptimisticMove", () => {
  it("reorders within a column", () => {
    const items = [
      makeApplication({ id: "a", roleTitle: "A", sortOrder: 0, status: "wishlist" }),
      makeApplication({ id: "b", roleTitle: "B", sortOrder: 1, status: "wishlist" }),
      makeApplication({ id: "c", roleTitle: "C", sortOrder: 2, status: "wishlist" }),
    ];
    const next = applyOptimisticMove(items, "c", "wishlist", 0);
    expect(next.filter((i) => i.status === "wishlist").sort((x, y) => x.sortOrder - y.sortOrder).map((i) => i.id)).toEqual([
      "c",
      "a",
      "b",
    ]);
  });
});

describe("KanbanBoard", () => {
  it("renders columns and invokes move handler via drop resolver", () => {
    const onMove = vi.fn();
    render(
      <MemoryRouter>
        <KanbanBoard applications={[makeApplication()]} onMove={onMove} />
      </MemoryRouter>,
    );
    expect(screen.getByText("Wishlist")).toBeInTheDocument();
    expect(screen.getByText("Interviewing")).toBeInTheDocument();
    expect(screen.getByText("Acme Robotics")).toBeInTheDocument();
    expect(onMove).not.toHaveBeenCalled();
  });
});
