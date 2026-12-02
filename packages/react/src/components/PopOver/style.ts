import type { PopoverAlign, PopoverPlacement } from "./types";

export const popoverStyles = {
    root: "relative inline-block",
    fallbackTrigger:
        "cursor-pointer border-none bg-transparent p-0 font-inherit text-inherit",
    floatingRoot: "absolute z-refineui-popup",
    panelWrap: "relative inline-block",
    panelWrapSurface: "min-w-refineui-popover-panel-width",
    panel: "relative z-10 box-border outline-none",
    panelSurface: "rounded-refineui-xx-large border-refineui-hairline border-refineui-alias-border-default bg-refineui-alias-surface-frosted shadow-refineui-2 backdrop-blur-refineui-surface-frost",
    motion: "transition-[opacity,transform] duration-[var(--refineui-motion-duration-fast)] ease-[var(--refineui-motion-easing-emphasized)] motion-reduce:transition-none",
} as const;

export function popoverFloatingClasses(placement: PopoverPlacement, align: PopoverAlign): string {
    if (placement === "bottom") {
        if (align === "center") return "top-full start-1/2 -translate-x-1/2";
        if (align === "start") return "top-full start-0";
        return "top-full end-0";
    }
    if (placement === "top") {
        if (align === "center") return "bottom-full start-1/2 -translate-x-1/2";
        if (align === "start") return "bottom-full start-0";
        return "bottom-full end-0";
    }
    if (placement === "left") {
        if (align === "center") return "end-full top-1/2 -translate-y-1/2";
        if (align === "start") return "end-full top-0";
        return "end-full bottom-0";
    }
    if (align === "center") return "start-full top-1/2 -translate-y-1/2";
    if (align === "start") return "start-full top-0";
    return "start-full bottom-0";
}

