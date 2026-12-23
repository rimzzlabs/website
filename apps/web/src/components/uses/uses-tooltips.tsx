import type { Dictionary } from "@rimzzlabs/i18n/en";
import { cn } from "cn";
import type { RefObject } from "react";
import type { UsesEntry } from "@/data/uses";
import type { PcState } from "@/lib/uses/viewer";

/** The dark surface of the menus on this site, in both themes. */
const SURFACE = "dark rounded-md bg-popover text-popover-foreground shadow-lg";

const FLOATING = cn(
	SURFACE,
	"absolute top-0 left-0 z-1 px-2.5 py-1.5 text-xs whitespace-nowrap",
);

interface HoverTooltipProps {
	nodeRef: RefObject<HTMLDivElement | null>;
	/** What the mouse points at, or null. */
	content: { title: string; note?: string } | null;
}

/** Follows the mouse. The names are also in the focusable labels, so it is hidden from screen readers. */
export function HoverTooltip(props: HoverTooltipProps) {
	const { content } = props;
	return (
		<div
			ref={props.nodeRef}
			aria-hidden="true"
			className={cn(
				FLOATING,
				"pointer-events-none transition-opacity duration-100",
				content ? "opacity-100" : "opacity-0",
			)}
		>
			<span className="font-medium">{content?.title}</span>
			{content?.note && (
				<span className="pl-2 text-muted-foreground">{content.note}</span>
			)}
		</div>
	);
}

interface ObjectLabelsProps {
	entries: ReadonlyArray<UsesEntry>;
	labelsRef: RefObject<Map<string, HTMLElement>>;
	onPick: (id: string) => void;
}

/** One button for each object. They show at the loose PC parts, and on keyboard focus. */
export function ObjectLabels(props: ObjectLabelsProps) {
	const { labelsRef } = props;
	return props.entries.map((entry) => (
		<button
			key={entry.id}
			ref={(node) => {
				if (node) labelsRef.current.set(entry.id, node);
				return () => {
					labelsRef.current.delete(entry.id);
				};
			}}
			type="button"
			aria-label={`${entry.name}, ${entry.kind}`}
			onClick={() => props.onPick(entry.id)}
			className={cn(
				FLOATING,
				"pointer-events-none opacity-0 outline-none hover:text-primary focus-visible:opacity-100 focus-visible:ring-3 focus-visible:ring-ring/60",
				"lg:data-[shown=true]:pointer-events-auto lg:data-[shown=true]:opacity-100",
			)}
		>
			{entry.kind}
		</button>
	));
}

interface SpecsTooltipProps {
	entry: UsesEntry;
	headingRef: RefObject<HTMLHeadingElement | null>;
	/** The back panel opens to the right, so the specs move to the left. */
	side: "left" | "right";
}

/** The specs of the object in the hand. Beside it on a wide screen, below it on a phone. */
export function SpecsTooltip(props: SpecsTooltipProps) {
	const { entry, side } = props;
	return (
		<div
			className={cn(
				SURFACE,
				"mx-auto mt-4 w-11/12 max-w-sm p-4 text-sm lg:absolute lg:top-[calc(4.5rem+var(--stage)/2)] lg:z-1 lg:mt-0 lg:w-60 lg:-translate-y-1/2",
				"lg:before:absolute lg:before:top-1/2 lg:before:size-3 lg:before:-translate-y-1/2 lg:before:rotate-45 lg:before:rounded-[2px] lg:before:bg-popover",
				side === "right"
					? "lg:left-[min(50%+var(--stage)*0.54,100%-16rem)] lg:before:-left-1.5"
					: "lg:right-[min(50%+var(--stage)*0.54,100%-16rem)] lg:before:-right-1.5",
			)}
		>
			<h2
				ref={props.headingRef}
				tabIndex={-1}
				className="font-serif text-lg leading-snug font-semibold text-balance outline-none"
			>
				{entry.name}
			</h2>
			<p className="text-xs text-muted-foreground">{entry.kind}</p>
			<dl className="grid gap-2 pt-3">
				{entry.specs.map((spec) => (
					<div key={spec.label}>
						<dt className="text-xs text-muted-foreground">{spec.label}</dt>
						<dd>{spec.value}</dd>
					</div>
				))}
			</dl>
		</div>
	);
}

interface HoverContentParams {
	target: string | null;
	entries: ReadonlyArray<UsesEntry>;
	pc: PcState;
	copy: Dictionary["uses"]["viewer"];
}

export function getHoverContent(params: HoverContentParams) {
	const { target, entries, pc, copy } = params;
	if (target === null) return null;
	if (target === "door")
		return { title: pc.doorOpen ? copy.closeDoor : copy.openDoor };
	if (target === "back")
		return { title: pc.backOpen ? copy.closeBack : copy.openBack };
	const entry = entries.find((item) => item.id === target);
	if (!entry) return null;
	return { title: entry.name, note: entry.kind };
}
