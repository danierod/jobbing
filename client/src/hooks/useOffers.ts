import { useQuery } from "@tanstack/react-query";
import { offersApi } from "../api/resources";

export function useOffers() {
  return useQuery({
    queryKey: ["offers"],
    queryFn: () => offersApi.list(),
  });
}
