import { clsx } from "clsx";
import type { CSSProperties } from "react";
import { foundationSizes, iconSizes } from "@refineui/tokens";
import { componentTypographyTokens } from "../../tokens/componentTypographyTokens";
import { componentTextClass, sizedComponentTextClass } from "../../typography";
import type { CommandSize } from "./types";

/** List grows with its results up to this cap, then scrolls. */
const COMMAND_LIST_MAX_HEIGHT = `min(60vh, ${foundationSizes.foundationSize3200})`;

export const commandStyles = {
    /** Detached layout: the search field and the results panel are separate surfaces, so the root has none. */
    root: "flex w-full flex-col gap-refineui-size-small text-refineui-alias-foreground-primary outline-none [--refineui-command-list-radius:var(--refineui-radius-rounded-x-large)] data-[size=sm]:[--refineui-command-list-radius:var(--refineui-radius-rounded-large)] data-[size=lg]:[--refineui-command-list-radius:var(--refineui-radius-rounded-xx-large)]",
    rootInDialog: "min-h-0 w-full",
    /** Dialog panel stays transparent — the field and results panel float on the scrim themselves. */
    dialogContentPanel: {
        padding: 0,
        overflow: "visible",
        backgroundColor: "transparent",
        boxShadow: "none",
        borderRadius: 0,
    } as const,
    dialogBody: "flex min-h-0 w-full flex-col",
    inputWrap: "shrink-0",
    /**
     * Results surface. Height is measured from the results (animated in refineui.css), capped by `maxHeight`.
     * Radius comes from `--refineui-command-list-radius` (per size, refineui.css) so the scrollbar inset can share it.
     */
    listShell: clsx(
        "box-border w-full overflow-hidden rounded-[var(--refineui-command-list-radius)] data-[animate=true]:transition-[height] data-[animate=true]:duration-[var(--refineui-motion-duration-medium)] data-[animate=true]:ease-[var(--refineui-motion-easing-emphasized)] motion-reduce:data-[animate=true]:transition-none",
        "border-refineui-hairline border-refineui-alias-border-default",
        "bg-refineui-alias-background-primary shadow-refineui-2",
        /*
         * Once the sliding indicator is live, items stop painting their own hover/selected fill —
         * otherwise the destination row fills in place and masks the glide. Press keeps its fill.
         */
        "[&[data-animate=true]_[data-refineui=command-item]:not(:active)]:bg-transparent",
    ),
    list: "h-full min-h-0 w-full [&>[data-refineui=scroll-area]]:h-full [&>[data-refineui=scroll-area]]:min-h-0 [&>[data-refineui=scroll-area]>[data-refineui=scroll-area-scrollbar][data-orientation=vertical]]:inset-y-[calc(var(--refineui-command-list-radius)/2)]",
    listShellMaxHeight: {
        maxHeight: COMMAND_LIST_MAX_HEIGHT,
    } satisfies CSSProperties,
    listViewport: "outline-none",
    listInner:
        "relative flex flex-col gap-refineui-size-xxx-small px-refineui-size-medium py-refineui-size-small",
    /** Sliding highlight behind the selected item; geometry is measured, so physical `left`/`top` (inline) are intentional. */
    indicator:
        "pointer-events-none absolute rounded-refineui-large bg-refineui-alias-background-surface-hover opacity-0 transition-none data-[ready=true]:opacity-100 data-[animate=true]:transition-[top,left,height,width,opacity,background-color] data-[animate=true]:duration-[var(--refineui-motion-duration-medium)] data-[animate=true]:ease-[var(--refineui-motion-easing-emphasized)] motion-reduce:transition-none",
    empty: clsx(
        componentTextClass(componentTypographyTokens.command.empty),
        "px-refineui-size-medium py-refineui-size-xx-large text-center text-refineui-alias-foreground-tertiary [animation:refineui-fade-enter_var(--refineui-motion-duration-normal)_var(--refineui-motion-easing-standard)] motion-reduce:animation-none",
    ),
    /** `overflow-clip`, not hidden: a hidden group would become the scroll container the edge effect tracks. */
    group: "flex flex-col gap-refineui-size-xxx-small overflow-clip",
    groupHeading: clsx(
        componentTextClass(componentTypographyTokens.command.group),
        "flex w-full items-center overflow-hidden px-refineui-size-x-small py-refineui-size-xxx-small text-refineui-alias-foreground-tertiary",
    ),
    dividerWrap: "flex w-full items-center px-refineui-size-x-small py-refineui-size-x-small",
    dividerLine: "h-px w-full shrink-0 bg-refineui-alias-border-default",
    itemBase: clsx(
        "relative flex w-full items-center gap-refineui-size-x-small rounded-refineui-large border-none bg-transparent",
        "px-refineui-size-x-small text-start outline-none will-change-transform transition-[background-color,color,transform] duration-[var(--refineui-motion-duration-normal)] ease-[var(--refineui-motion-easing-emphasized)] motion-reduce:transition-none hover:bg-refineui-alias-background-surface-hover hover:text-refineui-alias-foreground-primary-hover active:bg-refineui-alias-background-surface-active active:text-refineui-alias-foreground-primary active:[transform:scale(var(--refineui-foundation-motion-scale-96))] data-[selected=true]:bg-refineui-alias-background-surface-hover data-[selected=true]:text-refineui-alias-foreground-primary-hover data-[state=hover]:bg-refineui-alias-background-surface-hover data-[state=hover]:text-refineui-alias-foreground-primary-hover data-[state=pressed]:bg-refineui-alias-background-surface-active data-[state=pressed]:text-refineui-alias-foreground-primary data-[state=active]:bg-refineui-alias-background-surface-hover data-[state=active]:text-refineui-alias-foreground-primary data-[state=disabled]:bg-transparent data-[state=disabled]:text-refineui-alias-foreground-disabled",
    ),
    itemDisabled: "cursor-not-allowed text-refineui-alias-foreground-disabled",
    itemEnabled: "cursor-pointer text-refineui-alias-foreground-primary",
    iconWrap: "inline-flex shrink-0 items-center justify-center self-center leading-none text-current [&>span]:justify-center [&>span]:leading-none [&>[data-refineui=web-icon]]:translate-y-refineui-foundation-size-10 [&>svg]:block",
    label: "min-w-0 flex-1 truncate text-start",
    rightWrap: "ms-auto flex shrink-0 items-center gap-refineui-size-x-small",
    shortcut: clsx(
        componentTextClass(componentTypographyTokens.command.shortcut),
        "shrink-0 tracking-wide text-refineui-alias-foreground-tertiary",
    ),
} as const;

export const commandItemSizeClass: Record<CommandSize, string> = {
    xs: clsx(sizedComponentTextClass(componentTypographyTokens.command.item, "xs"), "py-refineui-size-xxx-small"),
    sm: clsx(sizedComponentTextClass(componentTypographyTokens.command.item, "sm"), "py-refineui-size-xx-small"),
    md: clsx(sizedComponentTextClass(componentTypographyTokens.command.item, "md"), "py-refineui-size-small"),
    lg: clsx(sizedComponentTextClass(componentTypographyTokens.command.item, "lg"), "py-refineui-size-medium"),
    xl: clsx(sizedComponentTextClass(componentTypographyTokens.command.item, "xl"), "py-refineui-size-large"),
};

export const commandItemIconSize: Record<CommandSize, number> = {
    xs: iconSizes.xsmall,
    sm: iconSizes.xsmall,
    md: iconSizes.small,
    lg: iconSizes.medium,
    xl: iconSizes.large,
};
