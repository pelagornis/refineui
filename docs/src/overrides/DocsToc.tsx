import { useEffect, useRef, useState, type RefObject, type WheelEvent } from "react";
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarLink,
    Text,
    WebIcon,
} from "@refineui/react";
import { iconSizes } from "@refineui/tokens";

const PAGE_TITLE_ID = "_top";

export type DocsTocItem = {
    slug: string;
    text: string;
    children: DocsTocItem[];
};

type DocsTocProps = {
    title: string;
    items: DocsTocItem[];
    minHeadingLevel: number;
    maxHeadingLevel: number;
    variant?: "desktop" | "mobile";
};

function flatten(items: DocsTocItem[]): DocsTocItem[] {
    const out: DocsTocItem[] = [];
    for (const item of items) {
        out.push(item);
        if (item.children.length > 0) out.push(...flatten(item.children));
    }
    return out;
}

function useTocScrollSpy(
    rootRef: RefObject<HTMLElement | null>,
    items: DocsTocItem[],
    setActiveSlug: (slug: string) => void,
) {
    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        const slugs = flatten(items).map((item) => item.slug);
        let frame = 0;
        const update = () => {
            frame = 0;
            const viewport = document.querySelector<HTMLElement>("[data-docs-shell-main] [data-refineui='scroll-area-viewport']");
            const viewportRect = viewport?.getBoundingClientRect();
            const desktopViewport = viewport && viewportRect && viewportRect.height > 0 ? viewport : null;
            const headerBottom = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
            const mobileBottom = root.querySelector("summary")?.getBoundingClientRect().bottom ?? 0;
            const threshold = Math.max(headerBottom, mobileBottom, desktopViewport?.getBoundingClientRect().top ?? 0) + 32;
            let current = slugs[0] ?? PAGE_TITLE_ID;
            for (const slug of slugs) {
                const heading = document.getElementById(slug);
                if (heading && heading.closest("main") && heading.getBoundingClientRect().top <= threshold) current = slug;
            }
            const scrollTop = desktopViewport ? desktopViewport.scrollTop : window.scrollY;
            const remaining = desktopViewport
                ? desktopViewport.scrollHeight - desktopViewport.clientHeight - scrollTop
                : document.documentElement.scrollHeight - window.innerHeight - scrollTop;
            if (scrollTop > 0 && remaining <= 1) current = slugs[slugs.length - 1] ?? current;
            setActiveSlug(current);
        };
        const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
        const onScroll = (event: Event) => {
            const viewport = document.querySelector("[data-docs-shell-main] [data-refineui='scroll-area-viewport']");
            if (event.target === document || event.target === viewport) schedule();
        };
        document.addEventListener("scroll", onScroll, { capture: true, passive: true });
        window.addEventListener("resize", schedule);
        schedule();
        return () => {
            document.removeEventListener("scroll", onScroll, true);
            window.removeEventListener("resize", schedule);
            cancelAnimationFrame(frame);
        };
    }, [rootRef, items, setActiveSlug]);
}

function TocTree({
    items,
    depth = 0,
    activeSlug,
}: {
    items: DocsTocItem[];
    depth?: number;
    activeSlug: string;
}) {
    return (
        <>
            {items.map((item) => (
                <div key={item.slug}>
                    <SidebarLink
                        href={"#" + item.slug}
                        active={item.slug === activeSlug}
                        data-depth={depth}
                        className={
                            depth > 0
                                ? depth === 1
                                    ? "ps-refineui-size-x-large"
                                    : "ps-refineui-size-xx-large"
                                : undefined
                        }
                    >
                        {item.text}
                    </SidebarLink>
                    {item.children.length > 0 ? (
                        <TocTree items={item.children} depth={depth + 1} activeSlug={activeSlug} />
                    ) : null}
                </div>
            ))}
        </>
    );
}

export function DocsToc({
    title,
    items,
    variant = "desktop",
}: DocsTocProps) {
    const rootRef = useRef<HTMLElement>(null);
    const detailsRef = useRef<HTMLDetailsElement>(null);
    const [activeSlug, setActiveSlug] = useState(PAGE_TITLE_ID);
    const activeLabel =
        flatten(items).find((item) => item.slug === activeSlug)?.text ?? flatten(items)[0]?.text ?? "";

    const indicatorRef = useRef<HTMLSpanElement>(null);
    useTocScrollSpy(rootRef, items, setActiveSlug);

    useEffect(() => {
        if (variant !== "desktop") return;
        const root = rootRef.current;
        const indicator = indicatorRef.current;
        if (!root || !indicator) return;
        const update = () => {
            const active = root.querySelector<HTMLElement>('[data-refineui="sidebar-link"][data-active="true"]');
            if (!active) return;
            const parentRect = root.getBoundingClientRect();
            const rect = active.getBoundingClientRect();
            indicator.style.transform = `translateY(${rect.top - parentRect.top}px)`;
            indicator.style.height = `${rect.height}px`;
            indicator.dataset.ready = "true";
        };
        update();
        const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
        observer?.observe(root);
        window.addEventListener("resize", update);
        return () => { observer?.disconnect(); window.removeEventListener("resize", update); };
    }, [activeSlug, variant]);

    /**
     * The desktop TOC sits in Starlight's fixed right rail, outside the docs
     * ScrollArea. Forward wheel gestures from a TOC link to the actual reading
     * viewport so the fixed rail never becomes a dead-end scroll surface.
     */
    const forwardDesktopWheel = (event: WheelEvent<HTMLElement>) => {
        if (variant !== "desktop") return;
        const viewport = document.querySelector<HTMLElement>(
            "[data-docs-shell-main] [data-refineui='scroll-area-viewport']",
        );
        if (!viewport) return;
        event.preventDefault();
        viewport.scrollBy({ left: event.deltaX, top: event.deltaY });
    };

    useEffect(() => {
        if (variant !== "mobile") return;
        const details = detailsRef.current;
        if (!details) return;

        const closeToC = () => {
            details.open = false;
        };

        const onLinkClick = () => closeToC();
        details.querySelectorAll("a").forEach((a) => a.addEventListener("click", onLinkClick));

        const onWindowClick = (event: MouseEvent) => {
            if (!details.contains(event.target as Node)) closeToC();
        };
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape" && details.open) {
                const hasFocus = details.contains(document.activeElement);
                closeToC();
                if (hasFocus) details.querySelector("summary")?.focus();
            }
        };

        window.addEventListener("click", onWindowClick);
        window.addEventListener("keydown", onKeyDown);

        return () => {
            details.querySelectorAll("a").forEach((a) => a.removeEventListener("click", onLinkClick));
            window.removeEventListener("click", onWindowClick);
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [variant, items]);

    if (variant === "mobile") {
        return (
            <nav
                ref={rootRef}
                data-refineui-docs-toc-mobile
                aria-labelledby="refineui-docs-toc-mobile-heading"
            >
                <details id="refineui-docs-mobile-toc" ref={detailsRef}>
                    <summary id="refineui-docs-toc-mobile-heading" data-refineui-docs-toc-summary>
                        <span data-refineui-docs-toc-toggle>
                            <Text as="span" variant="captionLg">
                                {title}
                            </Text>
                            <span data-refineui-docs-toc-caret>
                                <WebIcon
                                    name="chevron-right"
                                    size={iconSizes.small}
                                    color="currentColor"
                                    fallback="›"
                                />
                            </span>
                        </span>
                        <Text
                            as="span"
                            variant="bodyMd"
                            className="min-w-0 truncate text-refineui-alias-foreground-primary"
                        >
                            <span data-refineui-docs-toc-current>{activeLabel}</span>
                        </Text>
                    </summary>
                    <div data-refineui-docs-toc-dropdown>
                        <SidebarGroup>
                            <TocTree items={items} activeSlug={activeSlug} />
                        </SidebarGroup>
                    </div>
                </details>
            </nav>
        );
    }

    return (
        <nav
            ref={rootRef}
            data-refineui-docs-toc
            aria-labelledby="refineui-docs-toc-heading"
            onWheel={forwardDesktopWheel}
        >
            <span ref={indicatorRef} aria-hidden="true" data-refineui-docs-toc-indicator />
            <SidebarGroup>
                <SidebarGroupLabel id="refineui-docs-toc-heading">{title}</SidebarGroupLabel>
                <TocTree items={items} activeSlug={activeSlug} />
            </SidebarGroup>
        </nav>
    );
}
