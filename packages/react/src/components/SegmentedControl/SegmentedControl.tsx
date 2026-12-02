import { clsx } from "clsx";
import type { CSSProperties, KeyboardEvent, RefObject } from "react";
import {
    createContext,
    forwardRef,
    useCallback,
    useContext,
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { segmentedControlStyles } from "./style";
import type { SegmentedControlItemProps, SegmentedControlProps } from "./types";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const ITEM_SELECTOR = '[data-refineui="segmented-control-item"]';
const ITEM_ENABLED_SELECTOR = `${ITEM_SELECTOR}:not([disabled])`;

type SegmentedControlContextValue = {
    selectedValue: string;
    setSelectedValue: (next: string) => void;
    groupRef: RefObject<HTMLDivElement | null>;
    disabled: boolean;
};

const SegmentedControlContext = createContext<SegmentedControlContextValue | null>(null);

function useSegmentedControlContext(component: string): SegmentedControlContextValue {
    const v = useContext(SegmentedControlContext);
    if (!v) throw new Error(`${component} must be used within SegmentedControl.`);
    return v;
}

export function SegmentedControl({
    children,
    className,
    defaultValue = "",
    value: valueControlled,
    onValueChange,
    size = "md",
    block = false,
    disabled = false,
    ...props
}: SegmentedControlProps) {
    const isControlled = valueControlled !== undefined;
    const [internalValue, setInternalValue] = useState(defaultValue);
    const selectedValue = isControlled ? valueControlled! : internalValue;

    const setSelectedValue = useCallback(
        (next: string) => {
            if (!isControlled) setInternalValue(next);
            onValueChange?.(next);
        },
        [isControlled, onValueChange],
    );

    const groupRef = useRef<HTMLDivElement | null>(null);

    const ctx = useMemo(
        () => ({
            selectedValue,
            setSelectedValue,
            groupRef,
            disabled,
        }),
        [selectedValue, setSelectedValue, disabled],
    );

    const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });
    const [animate, setAnimate] = useState(false);
    const measured = useRef(false);
    const updateIndicator = useCallback(() => {
        const selected = groupRef.current?.querySelector<HTMLElement>(`${ITEM_SELECTOR}[data-selected="true"]`);
        if (!selected) {
            measured.current = false;
            setAnimate(false);
            setIndicator({ left: 0, width: 0, ready: false });
            return;
        }
        setIndicator({ left: selected.offsetLeft, width: selected.offsetWidth, ready: true });
    }, []);
    useIsomorphicLayoutEffect(() => { updateIndicator(); }, [updateIndicator, selectedValue, children]);
    useEffect(() => {
        if (!indicator.ready || measured.current) return;
        measured.current = true;
        let second = 0;
        const first = requestAnimationFrame(() => { second = requestAnimationFrame(() => setAnimate(true)); });
        return () => { cancelAnimationFrame(first); cancelAnimationFrame(second); };
    }, [indicator.ready]);
    useEffect(() => {
        const group = groupRef.current;
        if (!group) return;
        const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(updateIndicator);
        observer?.observe(group);
        group.querySelectorAll(ITEM_SELECTOR).forEach((item) => observer?.observe(item));
        window.addEventListener("resize", updateIndicator);
        return () => { observer?.disconnect(); window.removeEventListener("resize", updateIndicator); };
    }, [updateIndicator, children]);
    const indicatorStyle: CSSProperties = { width: indicator.width, transform: `translate3d(${indicator.left}px, 0, 0)` };

    return (
        <SegmentedControlContext.Provider value={ctx}>
            <div
                ref={groupRef}
                data-refineui="segmented-control"
                data-ready={indicator.ready ? "true" : "false"}
                role="radiogroup"
                aria-orientation="horizontal"
                aria-disabled={disabled || undefined}
                data-size={size}
                data-block={block || undefined}
                className={clsx(segmentedControlStyles.root, className)}
                {...props}
            >
                <div data-refineui="segmented-control-indicator" data-ready={indicator.ready ? "true" : undefined} data-animate={animate ? "true" : undefined} aria-hidden className={segmentedControlStyles.indicator} style={indicatorStyle} />
                {children}
            </div>
        </SegmentedControlContext.Provider>
    );
}

export const SegmentedControlItem = forwardRef<HTMLButtonElement, SegmentedControlItemProps>(
    function SegmentedControlItem(
        { value, disabled: itemDisabled, className, children, onKeyDown, onClick, ...rest },
        ref,
    ) {
        const ctx = useSegmentedControlContext("SegmentedControlItem");
        const disabled = ctx.disabled || itemDisabled;
        const selected = ctx.selectedValue === value;

        const moveSelection = useCallback(
            (delta: number) => {
                const root = ctx.groupRef.current;
                if (!root) return;
                const arr = Array.from(root.querySelectorAll<HTMLButtonElement>(ITEM_ENABLED_SELECTOR));
                const n = arr.length;
                if (n === 0) return;
                const ix = arr.findIndex((b) => b.dataset.segmentValue === value);
                if (ix < 0) return;
                const next = arr[(ix + delta + n) % n];
                const nextValue = next?.dataset.segmentValue;
                next?.focus();
                if (nextValue) ctx.setSelectedValue(nextValue);
            },
            [ctx, value],
        );

        const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
            onKeyDown?.(e);
            if (e.defaultPrevented) return;
            switch (e.key) {
                case "ArrowRight":
                case "ArrowDown":
                    e.preventDefault();
                    moveSelection(1);
                    break;
                case "ArrowLeft":
                case "ArrowUp":
                    e.preventDefault();
                    moveSelection(-1);
                    break;
                case "Home": {
                    e.preventDefault();
                    const first = ctx.groupRef.current?.querySelector<HTMLButtonElement>(ITEM_ENABLED_SELECTOR);
                    const nextValue = first?.dataset.segmentValue;
                    first?.focus();
                    if (nextValue) ctx.setSelectedValue(nextValue);
                    break;
                }
                case "End": {
                    e.preventDefault();
                    const all = ctx.groupRef.current?.querySelectorAll<HTMLButtonElement>(ITEM_ENABLED_SELECTOR);
                    if (!all?.length) break;
                    const last = all[all.length - 1];
                    const nextValue = last?.dataset.segmentValue;
                    last?.focus();
                    if (nextValue) ctx.setSelectedValue(nextValue);
                    break;
                }
                default:
                    break;
            }
        };

        return (
            <button
                ref={ref}
                type="button"
                data-refineui="segmented-control-item"
                data-segment-value={value}
                data-selected={selected ? "true" : "false"}
                role="radio"
                aria-checked={selected}
                aria-disabled={disabled || undefined}
                disabled={disabled}
                tabIndex={selected && !disabled ? 0 : -1}
                className={clsx(
                    segmentedControlStyles.item,
                    disabled ? segmentedControlStyles.itemDisabled : segmentedControlStyles.itemEnabled,
                    selected && !disabled && segmentedControlStyles.itemSelectedEnabled,
                    selected && disabled && segmentedControlStyles.itemSelectedDisabled,
                    !selected && segmentedControlStyles.itemUnselected,
                    className,
                )}
                onClick={(e) => {
                    onClick?.(e);
                    if (!disabled && !e.defaultPrevented) ctx.setSelectedValue(value);
                }}
                onKeyDown={handleKeyDown}
                {...rest}
            >
                {children}
            </button>
        );
    },
);
