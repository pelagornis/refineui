/**
 * Button recipe — visual mapping only.
 * Contract (states, a11y, keyboard): packages/react/spec/components/button.json
 */
import { componentTypographyTokens } from "../tokens/componentTypographyTokens";
import { sizedComponentTextClass } from "../typography";
import { defineRecipe } from "./types";
import type { ButtonSize, ButtonVariant } from "../components/Button/types";

const buttonVariantClass: Record<ButtonVariant, string> = {
    primary:
        "border-refineui-none border border-transparent bg-refineui-alias-background-brand text-refineui-alias-foreground-inversed hover:bg-refineui-alias-background-brand-hover active:bg-refineui-alias-background-brand-active data-[inactive=true]:border-transparent data-[inactive=true]:bg-refineui-alias-background-brand-disabled data-[inactive=true]:text-refineui-alias-foreground-disabled",
    secondary:
        "border-refineui-none border border-transparent bg-refineui-alias-background-surface-hover text-refineui-alias-foreground-primary hover:bg-refineui-alias-background-surface-active hover:text-refineui-alias-foreground-primary-hover active:bg-refineui-alias-background-surface-active active:text-refineui-alias-foreground-primary data-[inactive=true]:border-transparent data-[inactive=true]:bg-refineui-alias-background-surface-disabled data-[inactive=true]:text-refineui-alias-foreground-disabled",
    outline:
        "border-refineui-thin border-refineui-alias-border-default bg-transparent text-refineui-alias-foreground-primary hover:border-refineui-alias-border-strong hover:text-refineui-alias-foreground-primary-hover active:border-refineui-alias-border-strong data-[inactive=true]:border-refineui-alias-border-disabled data-[inactive=true]:text-refineui-alias-foreground-disabled",
    ghost:
        "border-refineui-none border border-transparent bg-transparent text-refineui-alias-foreground-primary hover:bg-refineui-alias-background-primary-hover hover:text-refineui-alias-foreground-primary-hover active:bg-refineui-alias-background-primary-active active:text-refineui-alias-foreground-primary data-[inactive=true]:border-transparent data-[inactive=true]:text-refineui-alias-foreground-disabled",
};

const buttonLabelSizeClass: Record<ButtonSize, string> = {
    xs: `min-h-refineui-button-min-height-xs gap-refineui-size-xx-small rounded-refineui-medium px-refineui-size-small py-refineui-size-xxx-small ${sizedComponentTextClass(componentTypographyTokens.button, "xs")}`,
    sm: `min-h-refineui-button-min-height-sm gap-refineui-size-xx-small rounded-refineui-large px-refineui-size-medium py-refineui-size-xx-small ${sizedComponentTextClass(componentTypographyTokens.button, "sm")}`,
    md: `min-h-refineui-button-min-height-md gap-refineui-size-xx-small rounded-refineui-x-large px-refineui-size-medium py-refineui-size-x-small ${sizedComponentTextClass(componentTypographyTokens.button, "md")}`,
    lg: `min-h-refineui-button-min-height-lg gap-refineui-size-xx-small rounded-refineui-xx-large px-refineui-size-large py-refineui-size-medium ${sizedComponentTextClass(componentTypographyTokens.button, "lg")}`,
    xl: `min-h-refineui-button-min-height-xl gap-refineui-size-x-small rounded-refineui-xx-large px-refineui-size-x-large py-refineui-size-large ${sizedComponentTextClass(componentTypographyTokens.button, "xl")}`,
};

const buttonIconSizeClass: Record<ButtonSize, string> = {
    xs: "min-h-refineui-button-min-height-xs min-w-refineui-button-min-height-xs shrink-0 gap-0 rounded-refineui-medium p-refineui-size-xxx-small leading-none",
    sm: "min-h-refineui-button-min-height-sm min-w-refineui-button-min-height-sm shrink-0 gap-0 rounded-refineui-large p-refineui-size-xx-small leading-none",
    md: "min-h-refineui-button-min-height-md min-w-refineui-button-min-height-md shrink-0 gap-0 rounded-refineui-x-large p-refineui-size-x-small leading-none",
    lg: "min-h-refineui-button-min-height-lg min-w-refineui-button-min-height-lg shrink-0 gap-0 rounded-refineui-xx-large p-refineui-size-medium leading-none",
    xl: "min-h-refineui-button-min-height-xl min-w-refineui-button-min-height-xl shrink-0 gap-0 rounded-refineui-xx-large p-refineui-size-large leading-none",
};

export const buttonRecipe = defineRecipe({
    name: "button",
    base: "box-border inline-flex cursor-pointer items-center justify-center border will-change-transform transition-[opacity,background-color,border-color,color,transform] duration-[var(--refineui-motion-duration-normal)] ease-[var(--refineui-motion-easing-emphasized)] focus-visible:outline-none active:[transform:scale(var(--refineui-foundation-motion-scale-96))] data-[inactive=true]:opacity-100 data-[inactive=true]:transform-none motion-reduce:transition-none",
    variants: {
        variant: buttonVariantClass,
        layout: {
            label: "",
            icon: "",
        },
        size: {
            xs: "",
            sm: "",
            md: "",
            lg: "",
            xl: "",
        },
    },
    compoundVariants: [
        {
            match: { variant: "ghost", layout: "icon" },
            className:
                "border-refineui-none border border-transparent bg-transparent text-refineui-alias-foreground-secondary hover:bg-refineui-alias-background-primary-hover hover:text-refineui-alias-foreground-primary-hover active:bg-refineui-alias-background-primary-active active:text-refineui-alias-foreground-primary data-[inactive=true]:border-transparent data-[inactive=true]:text-refineui-alias-foreground-disabled",
        },
        {
            match: { layout: "icon", variant: "primary" },
            className: "border-0",
        },
        {
            match: { layout: "icon", variant: "secondary" },
            className: "border-0",
        },
        {
            match: { layout: "icon", variant: "ghost" },
            className: "border-0",
        },
    ],
    defaultVariants: {
        variant: "primary",
        layout: "label",
        size: "md",
    },
    cssStates: ["hover", "active", "focus-visible", "disabled"],
    dataStates: ["default", "loading"],
});

/** Resolved class maps consumed by Button/style.ts and component spec. */
export const buttonStyles = {
    base: buttonRecipe.base,
    iconGhost: buttonRecipe.compoundVariants?.[0]?.className ?? "",
} as const;

export { buttonVariantClass, buttonLabelSizeClass, buttonIconSizeClass };
