import { useQuery } from "@tanstack/react-query";

import { getMyBranding } from "../../../api/brandingApi";

export const MY_BRANDING_KEY = ["branding", "me"];

// Returns the raw API response: { success, data: {...} }
function useMyBranding(enabled = true) {
  return useQuery({
    queryKey: MY_BRANDING_KEY,
    queryFn: getMyBranding,
    enabled,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

export default useMyBranding;