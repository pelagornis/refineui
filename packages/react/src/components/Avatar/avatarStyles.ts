import { iconSizes } from "@refineui/tokens";
import { resolveColorTokenValue } from "@refineui/utilities/color";
import { componentColorTokens } from "../../tokens/componentColorTokens";
import { componentTypographyTokens } from "../../tokens/componentTypographyTokens";
import { buildSemanticTextClassMap, componentTextClass } from "../../typography";
import type { CSSProperties } from "react";

export type AvatarSize =
    | "3xs"
    | "2xs"
    | "xs"
    | "sm"
    | "md"
    | "lg"
    | "xl"
    | "2xl"
    | "3xl";

/** MCP / Figma `Avatar` `layout` */
export type AvatarLayout = "image" | "icon" | "initials";

export type AvatarColorImage = "neutral";

export type AvatarColorIcon =
    | "blue"
    | "green"
    | "lime"
    | "magenta"
    | "neutral"
    | "orange"
    | "purple"
    | "red"
    | "teal"
    | "yellow";

export type AvatarColorInitials = AvatarColorIcon;

export type AvatarColor = AvatarColorImage | AvatarColorIcon;

const ICON_INITIALS_PALETTE: readonly AvatarColorIcon[] = [
    "blue",
    "green",
    "lime",
    "magenta",
    "neutral",
    "orange",
    "purple",
    "red",
    "teal",
    "yellow",
];

function isAvatarColorIcon(c: string): c is AvatarColorIcon {
    return (ICON_INITIALS_PALETTE as readonly string[]).includes(c);
}

export function normalizeAvatarColor(layout: AvatarLayout | undefined, color: AvatarColor | undefined): AvatarColor {
    if (layout === "image" || layout === undefined) return "neutral";
    const c = color ?? "neutral";
    if (layout === "icon" || layout === "initials") {
        return isAvatarColorIcon(c) ? c : "neutral";
    }
    return "neutral";
}

/** Figma `Global/Size/{n}` → CSS var (Avatar shell — do not rely only on Tailwind `size-*`). */
export const avatarSizeVar: Record<AvatarSize, string> = {
    "3xs": "var(--refineui-size-foundation-size-160)",
    "2xs": "var(--refineui-size-foundation-size-200)",
    xs: "var(--refineui-size-foundation-size-240)",
    sm: "var(--refineui-size-foundation-size-280)",
    md: "var(--refineui-size-foundation-size-320)",
    lg: "var(--refineui-size-foundation-size-360)",
    xl: "var(--refineui-size-foundation-size-480)",
    "2xl": "var(--refineui-size-foundation-size-540)",
    "3xl": "var(--refineui-size-foundation-size-600)",
};

/** Tailwind mirror of `avatarSizeVar` (optional; var styles are authoritative). */
export const avatarSizeDim: Record<AvatarSize, string> = {
    "3xs": "size-refineui-foundation-size-160",
    "2xs": "size-refineui-foundation-size-200",
    xs: "size-refineui-foundation-size-240",
    sm: "size-refineui-foundation-size-280",
    md: "size-refineui-foundation-size-320",
    lg: "size-refineui-foundation-size-360",
    xl: "size-refineui-foundation-size-480",
    "2xl": "size-refineui-foundation-size-540",
    "3xl": "size-refineui-foundation-size-600",
};

const avatarTypoNeutralByToken = buildSemanticTextClassMap(
    componentTypographyTokens.avatar.initialsNeutral,
);

export const avatarTypoNeutral: Record<AvatarSize, string> = {
    "3xs": avatarTypoNeutralByToken.xxxsmall,
    "2xs": avatarTypoNeutralByToken.xxsmall,
    xs: avatarTypoNeutralByToken.xsmall,
    sm: avatarTypoNeutralByToken.small,
    md: avatarTypoNeutralByToken.medium,
    lg: avatarTypoNeutralByToken.large,
    xl: avatarTypoNeutralByToken.xlarge,
    "2xl": avatarTypoNeutralByToken.xxlarge,
    "3xl": avatarTypoNeutralByToken.xxxlarge,
};

export const avatarIconSlotSize: Record<AvatarSize, number> = {
    "3xs": iconSizes.xxsmall,
    "2xs": iconSizes.xsmall,
    xs: iconSizes.small,
    sm: iconSizes.small,
    md: iconSizes.medium,
    lg: iconSizes.medium,
    xl: iconSizes.large,
    "2xl": iconSizes.xlarge,
    "3xl": iconSizes.xxlarge,
};

export const AVATAR_INNER_MASK =
    "relative flex size-full min-h-0 min-w-0 items-center justify-center overflow-hidden rounded-refineui-circle";

function initialsAccentTypo(size: AvatarSize): string {
    const tokens = componentTypographyTokens.avatar.initialsAccent;
    if (size === "3xl") return componentTextClass(tokens.xxxlarge);
    if (size === "2xl") return componentTextClass(tokens.xxlarge);
    if (size === "xl") return componentTextClass(tokens.xlarge);
    return componentTextClass(tokens.default);
}

const avatarShellBackgroundColor: Record<AvatarColor, string> = {
    neutral: resolveColorTokenValue(componentColorTokens.avatar.shell.background.neutral),
    blue: resolveColorTokenValue(componentColorTokens.avatar.shell.background.blue),
    green: resolveColorTokenValue(componentColorTokens.avatar.shell.background.green),
    lime: resolveColorTokenValue(componentColorTokens.avatar.shell.background.lime),
    magenta: resolveColorTokenValue(componentColorTokens.avatar.shell.background.magenta),
    orange: resolveColorTokenValue(componentColorTokens.avatar.shell.background.orange),
    purple: resolveColorTokenValue(componentColorTokens.avatar.shell.background.purple),
    red: resolveColorTokenValue(componentColorTokens.avatar.shell.background.red),
    teal: resolveColorTokenValue(componentColorTokens.avatar.shell.background.teal),
    yellow: resolveColorTokenValue(componentColorTokens.avatar.shell.background.yellow),
};

const avatarShellInitialsForegroundColor: Record<AvatarColor, string> = {
    neutral: resolveColorTokenValue(componentColorTokens.avatar.icon.neutral),
    blue: resolveColorTokenValue(componentColorTokens.avatar.icon.blue),
    green: resolveColorTokenValue(componentColorTokens.avatar.icon.green),
    lime: resolveColorTokenValue(componentColorTokens.avatar.icon.lime),
    magenta: resolveColorTokenValue(componentColorTokens.avatar.icon.magenta),
    orange: resolveColorTokenValue(componentColorTokens.avatar.icon.orange),
    purple: resolveColorTokenValue(componentColorTokens.avatar.icon.purple),
    red: resolveColorTokenValue(componentColorTokens.avatar.icon.red),
    teal: resolveColorTokenValue(componentColorTokens.avatar.icon.teal),
    yellow: resolveColorTokenValue(componentColorTokens.avatar.icon.yellow),
};

export const avatarNeutralForegroundColor = resolveColorTokenValue(componentColorTokens.avatar.icon.neutral);
const avatarShellBorderColor = resolveColorTokenValue(componentColorTokens.avatar.shell.border);

export function resolveAvatarShellStyle(
    color: AvatarColor,
    layout: AvatarLayout | undefined,
): CSSProperties {
    if (layout === "initials") {
        return {
            backgroundColor: avatarShellBackgroundColor[color],
            color: avatarShellInitialsForegroundColor[color],
            borderColor: avatarShellInitialsForegroundColor[color],
        };
    }

    return {
        backgroundColor: avatarShellBackgroundColor[color],
        borderColor: avatarShellBorderColor,
    };
}

export function resolveAvatarShellColorLayer(
    _color: AvatarColor,
    size: AvatarSize,
    layout: AvatarLayout | undefined,
): string {
    if (layout === "initials") {
        return initialsAccentTypo(size);
    }
    return "";
}

export const defaultPersonIconColor: Record<AvatarColorIcon, string> = {
    neutral: resolveColorTokenValue(componentColorTokens.avatar.icon.neutral),
    blue: resolveColorTokenValue(componentColorTokens.avatar.icon.blue),
    green: resolveColorTokenValue(componentColorTokens.avatar.icon.green),
    lime: resolveColorTokenValue(componentColorTokens.avatar.icon.lime),
    magenta: resolveColorTokenValue(componentColorTokens.avatar.icon.magenta),
    orange: resolveColorTokenValue(componentColorTokens.avatar.icon.orange),
    purple: resolveColorTokenValue(componentColorTokens.avatar.icon.purple),
    red: resolveColorTokenValue(componentColorTokens.avatar.icon.red),
    teal: resolveColorTokenValue(componentColorTokens.avatar.icon.teal),
    yellow: resolveColorTokenValue(componentColorTokens.avatar.icon.yellow),
};

/** `AvatarOverflow` more-horizontal */
export const avatarOverflowIconSize: Record<AvatarSize, number> = {
    "3xs": iconSizes.xsmall,
    "2xs": iconSizes.xsmall,
    xs: iconSizes.small,
    sm: iconSizes.small,
    md: iconSizes.medium,
    lg: iconSizes.medium,
    xl: iconSizes.large,
    "2xl": iconSizes.xlarge,
    "3xl": iconSizes.xxlarge,
};

/** `AvatarGroup` `layout="spread"` — Web Kit `Avatar` Spread `69:3007` */
export const avatarSpreadGap: Record<AvatarSize, string> = {
    "3xs": "gap-refineui-size-xx-small",
    "2xs": "gap-refineui-size-xx-small",
    xs: "gap-refineui-size-x-small",
    sm: "gap-refineui-size-medium",
    md: "gap-refineui-size-medium",
    lg: "gap-refineui-size-large",
    xl: "gap-refineui-size-large",
    "2xl": "gap-refineui-size-x-large",
    "3xl": "gap-refineui-size-x-large",
};

const avatarGroupCountTypoByToken = buildSemanticTextClassMap(
    componentTypographyTokens.avatar.groupCount,
);

export const avatarGroupCountTypo: Record<AvatarSize, string> = {
    "3xs": avatarGroupCountTypoByToken.xxxsmall,
    "2xs": avatarGroupCountTypoByToken.xxsmall,
    xs: avatarGroupCountTypoByToken.xsmall,
    sm: avatarGroupCountTypoByToken.small,
    md: avatarGroupCountTypoByToken.medium,
    lg: avatarGroupCountTypoByToken.large,
    xl: avatarGroupCountTypoByToken.xlarge,
    "2xl": avatarGroupCountTypoByToken.xxlarge,
    "3xl": avatarGroupCountTypoByToken.xxxlarge,
};

export const avatarStatusPosition: Record<AvatarSize, string> = {
    "3xs": "bottom-0 end-0",
    "2xs": "bottom-0 end-0",
    xs: "bottom-px end-px",
    sm: "bottom-px end-px",
    md: "bottom-px end-px",
    lg: "bottom-px end-px",
    xl: "bottom-px end-px",
    "2xl": "bottom-0 end-0",
    "3xl": "bottom-[-2px] end-[-2px]",
};

export const avatarStatusDim: Record<AvatarSize, string> = {
    "3xs": "size-refineui-foundation-size-40",
    "2xs": "size-refineui-foundation-size-60",
    xs: "size-refineui-foundation-size-60",
    sm: "size-refineui-foundation-size-60",
    md: "size-refineui-foundation-size-80",
    lg: "size-refineui-foundation-size-100",
    xl: "size-refineui-foundation-size-120",
    "2xl": "size-refineui-foundation-size-120",
    "3xl": "size-refineui-avatar-status-xxxlarge",
};

/** Status dot CSS vars — prevents SVG default ~300px when Tailwind `size-*` is missing. */
export const avatarStatusSizeVar: Record<AvatarSize, string> = {
    "3xs": "var(--refineui-size-foundation-size-40)",
    "2xs": "var(--refineui-size-foundation-size-60)",
    xs: "var(--refineui-size-foundation-size-60)",
    sm: "var(--refineui-size-foundation-size-60)",
    md: "var(--refineui-size-foundation-size-80)",
    lg: "var(--refineui-size-foundation-size-100)",
    xl: "var(--refineui-size-foundation-size-120)",
    "2xl": "var(--refineui-size-foundation-size-120)",
    "3xl": "var(--refineui-size-avatar-status-xxxlarge)",
};

export const avatarStackOverlapCssVar: Record<AvatarSize, string> = {
    "3xs": "var(--refineui-size-foundation-size-40)",
    "2xs": "var(--refineui-size-foundation-size-40)",
    xs: "var(--refineui-size-foundation-size-40)",
    sm: "var(--refineui-size-foundation-size-60)",
    md: "var(--refineui-size-foundation-size-60)",
    lg: "var(--refineui-size-foundation-size-80)",
    xl: "var(--refineui-size-foundation-size-100)",
    "2xl": "var(--refineui-size-foundation-size-100)",
    "3xl": "var(--refineui-size-foundation-size-120)",
};
