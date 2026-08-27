import { PageHeader } from "../components/ui/PageHeader";
import { Spinner } from "../components/ui/Spinner";
import { EmptyState } from "../components/ui/EmptyState";
import { OfferCompareTable } from "../components/domain/OfferCompareTable";
import { useOffers } from "../hooks/useOffers";
import { useNavigate } from "react-router-dom";

export function OffersPage() {
  const { data, isLoading, isError, refetch } = useOffers();
  const navigate = useNavigate();

  return (
    <div className="flex h-full flex-col">
      <PageHeader title="Offers" description="Compare proposals side by side. Highest cash is highlighted in EUR-equivalent." />
      <div className="min-h-0 flex-1 overflow-auto px-6 py-5">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Spinner className="h-6 w-6" />
          </div>
        ) : isError ? (
          <EmptyState title="Couldn’t load offers" actionLabel="Retry" onAction={() => void refetch()} />
        ) : !data?.length ? (
          <EmptyState
            title="No proposals yet — move a role to Offer and add compensation."
            actionLabel="Go to board"
            onAction={() => navigate("/")}
          />
        ) : (
          <OfferCompareTable offers={data} />
        )}
      </div>
    </div>
  );
}
