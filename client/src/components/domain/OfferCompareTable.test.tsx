import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { OfferCompareTable } from "./OfferCompareTable";
import { makeOffer } from "../../test/fixtures";

describe("OfferCompareTable", () => {
  it("highlights the highest salary and can sort by company", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <OfferCompareTable
          offers={[
            makeOffer({ id: "1", applicationId: "a1", companyName: "Zephyr", baseSalary: 80000, bonus: 1000 }),
            makeOffer({
              id: "2",
              applicationId: "a2",
              companyName: "Acme",
              baseSalary: 120000,
              bonus: 20000,
              currency: "USD",
            }),
          ]}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText("Highest")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Company" }));
    const links = screen.getAllByRole("link");
    expect(links[0]).toHaveTextContent("Acme");
    expect(links[1]).toHaveTextContent("Zephyr");
  });
});
