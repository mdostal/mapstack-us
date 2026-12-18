import { describe, expect, it } from "vitest";
import { DATASETS } from "@/lib/datasets/registry";
import { resolveActiveLayer } from "@/lib/active-layers";
import { DATASET_DOMAIN_MAP, DATASET_DOMAINS, STARTER_STACKS } from "@/lib/dataset-categories";

describe("dataset-categories", () => {
  it("maps every single registered dataset to a valid domain", () => {
    const validIds = new Set(DATASET_DOMAINS.map((d) => d.id).filter((id) => id !== "all"));
    for (const dataset of DATASETS) {
      const domain = DATASET_DOMAIN_MAP[dataset.id];
      expect(domain, `Missing domain for dataset ${dataset.id}`).toBeDefined();
      expect(validIds.has(domain)).toBe(true);
    }
    expect(Object.keys(DATASET_DOMAIN_MAP)).toHaveLength(DATASETS.length);
  });

  it("resolves every layer in every starter stack to a real dataset and layer", () => {
    for (const stack of STARTER_STACKS) {
      expect(stack.layers.length).toBeGreaterThanOrEqual(2);
      for (const layer of stack.layers) {
        const resolved = resolveActiveLayer(layer);
        expect(resolved, `Unresolved starter layer ${layer.datasetId}:${layer.layerId}`).not.toBeNull();
      }
    }
  });
});
