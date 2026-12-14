"use client";

import * as React from "react";
import { ALL_MASTER_ADDONS, PURPOSE_PACKAGES, type FacilityAddon, type PurposePackage } from "@/lib/mock-rooms";

interface LiveServicesPayload {
  success?: boolean;
  packages?: PurposePackage[];
}

export function useLivePurposeServices() {
  const [packages, setPackages] = React.useState<PurposePackage[]>(PURPOSE_PACKAGES);

  React.useEffect(() => {
    let active = true;
    fetch("/api/services")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: LiveServicesPayload | null) => {
        if (!active || !data?.success || !Array.isArray(data.packages) || data.packages.length === 0) return;
        setPackages(data.packages);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const allAddons = React.useMemo<FacilityAddon[]>(() => {
    const byId = new Map<string, FacilityAddon>();
    for (const addon of ALL_MASTER_ADDONS) {
      byId.set(addon.id, addon);
    }
    for (const pkg of packages) {
      for (const addon of pkg.paidAddons) {
        byId.set(addon.id, addon);
      }
    }
    return Array.from(byId.values());
  }, [packages]);

  return { packages, allAddons };
}
