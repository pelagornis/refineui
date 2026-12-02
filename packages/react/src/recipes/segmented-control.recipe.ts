/**
 * Segmented Control slot recipe — visual mapping only.
 * Contract: packages/react/spec/components/segmented-control.json
 * Tokens: componentTokens.segmentedControl
 *   color → componentColorTokens.segmentedControl
 *   typography → componentTypographyTokens.segmentedControl
 *   motion.indicator → CSS in refineui.css (`data-animate`; transform leads, width lags)
 *   elevation.surface → selected thumb shadow
 *   Pre-measure fill → selected item background until indicator `data-ready`
 */
import { clsx } from "clsx";
import { componentTypographyTokens } from "../tokens/componentTypographyTokens";
import { componentTextClass } from "../typography";
import { defineSlotRecipe, resolveSlotClasses } from "./types";

export const segmentedControlRecipe = defineSlotRecipe({
    name: "segmented-control",
    slots: ["root", "indicator", "item"],
    base: {
        root: clsx(
            "relative box-border inline-flex max-w-full w-fit flex-nowrap items-stretch gap-refineui-size-none p-refineui-size-xx-small data-[block=true]:w-full data-[block=true]:[&_[data-refineui=segmented-control-item]]:flex-1",
            /**
             * Scrolls rather than clips: `max-w-full` caps the pill at the container,
             * so at narrow widths `overflow-hidden` would make trailing options
             * unreachable. Scrollbar chrome is suppressed in `refineui.css`.
             */
            "overflow-x-auto overflow-y-hidden rounded-refineui-circle [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
            "bg-refineui-alias-background-surface-hover data-[ready=false]:[&_[data-refineui=segmented-control-item][data-selected=true]]:bg-refineui-alias-background-primary",
        ),
        indicator: clsx(
            "pointer-events-none absolute inset-y-refineui-size-xx-small start-0 z-0 block opacity-0 data-[ready=true]:opacity-100",
            "rounded-refineui-circle bg-refineui-alias-background-primary",
            "will-change-[transform,width] transition-none data-[animate=true]:transition-[transform,width] data-[animate=true]:duration-[var(--refineui-motion-duration-medium)] data-[animate=true]:ease-[var(--refineui-motion-easing-emphasized)] motion-reduce:transition-none",
        ),
        item: clsx(
            componentTextClass(componentTypographyTokens.segmentedControl),
            "relative z-[1] box-border inline-flex min-h-0 min-w-0 shrink-0 items-center justify-center gap-refineui-size-xx-small",
            "rounded-refineui-circle border-none bg-transparent px-refineui-size-medium py-refineui-size-x-small outline-none [[data-size=xs]_&]:px-refineui-size-small [[data-size=xs]_&]:py-refineui-size-xxx-small [[data-size=sm]_&]:py-refineui-size-xx-small [[data-size=lg]_&]:py-refineui-size-medium [[data-size=xl]_&]:px-refineui-size-large [[data-size=xl]_&]:py-refineui-size-large",
            "transition-colors duration-[var(--refineui-motion-duration-fast)] ease-[var(--refineui-motion-easing-ease-out)] active:transform-none",
        ),
    },
});

export function resolveSegmentedControlSlotClasses(slot: string): string {
    return resolveSlotClasses(segmentedControlRecipe, slot);
}

export const segmentedControlStyles = {
    root: segmentedControlRecipe.base.root,
    indicator: segmentedControlRecipe.base.indicator,
    item: segmentedControlRecipe.base.item,
    itemDisabled: "cursor-not-allowed text-refineui-alias-foreground-disabled",
    itemEnabled: "cursor-pointer",
    itemSelectedEnabled: "text-refineui-alias-foreground-primary",
    itemSelectedDisabled: "text-refineui-alias-foreground-disabled",
    /** Hover changes only unselected labels. */
    itemUnselected: "text-refineui-alias-foreground-secondary enabled:hover:text-refineui-alias-foreground-primary",
} as const;
