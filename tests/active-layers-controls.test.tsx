import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ActiveLayersList } from "@/components/ActiveLayersList";
import { DEFAULT_LAYER_CONTROL } from "@/lib/map-layers";
import type { ActiveLayer } from "@/lib/active-layers";

const TWO_LAYERS: ActiveLayer[] = [
  { datasetId: "crime", layerId: "violent_crime" },
  { datasetId: "heat", layerId: "extreme_heat_days" },
];

describe("ActiveLayersList overhaul controls", () => {
  it("renders starter stacks in the empty state and applies one on click", () => {
    const onApplyStarter = vi.fn();
    render(
      <ActiveLayersList
        active={[]}
        onRemove={vi.fn()}
        isVisible={() => true}
        onToggleVisible={vi.fn()}
        onApplyStarter={onApplyStarter}
      />,
    );
    expect(screen.getByText("No layers on the map yet -- add one below to get started.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Relocation check/ }));
    expect(onApplyStarter).toHaveBeenCalledOnce();
    expect(onApplyStarter.mock.calls[0][0]).toHaveLength(3);
  });

  it("supports reordering, opacity slider, and invert toggle per layer", () => {
    const onReorder = vi.fn();
    const onUpdateControl = vi.fn();
    render(
      <ActiveLayersList
        active={TWO_LAYERS}
        onRemove={vi.fn()}
        isVisible={() => true}
        onToggleVisible={vi.fn()}
        getLayerControl={() => DEFAULT_LAYER_CONTROL}
        onUpdateControl={onUpdateControl}
        onReorder={onReorder}
      />,
    );

    const moveDown = screen.getByRole("button", { name: /Move Crime: Violent crime down/ });
    fireEvent.click(moveDown);
    expect(onReorder).toHaveBeenCalledWith(0, 1);

    const invertBtn = screen.getByRole("button", { name: /Invert Crime: Violent crime color scale/ });
    fireEvent.click(invertBtn);
    expect(onUpdateControl).toHaveBeenCalledWith("crime::violent_crime", { inverted: true });

    const slider = screen.getByLabelText("Crime: Violent crime opacity");
    fireEvent.change(slider, { target: { value: "45" } });
    expect(onUpdateControl).toHaveBeenCalledWith("crime::violent_crime", { opacity: 45 });
  });
});
