import { CaretDownIcon } from "@phosphor-icons/react";
import type { Dictionary } from "@rimzzlabs/i18n/en";
import { cn } from "cn";
import { type RefObject, useId, useState } from "react";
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
	specsLabel: string;
	/** The back panel opens to the right, so the specs move to the left. */
	side: "left" | "right";
}

/** The object in the hand. On a wide screen its specs are beside it. On a small one, a tap on its name shows them. */
export function SpecsTooltip(props: SpecsTooltipProps) {
	const { entry, side } = props;
	const [isOpen, setIsOpen] = useState(false);
	const specsId = useId();
	return (
		<div
			className={cn(
				SURFACE,
				"absolute inset-x-4 top-4 z-1 mx-auto max-w-sm px-4 py-2.5 text-sm md:top-16 short:right-auto short:w-64 max-lg:group-data-full/viewer:top-[max(1rem,env(safe-area-inset-top))] max-lg:group-data-full/viewer:right-20 short:group-data-full/viewer:right-auto lg:inset-x-auto lg:top-[calc(4.5rem+var(--stage)/2)] lg:mx-0 lg:w-60 lg:-translate-y-1/2 lg:p-4",
				"lg:before:absolute lg:before:top-1/2 lg:before:size-3 lg:before:-translate-y-1/2 lg:before:rotate-45 lg:before:rounded-[2px] lg:before:bg-popover",
				side === "right"
					? "lg:left-[min(50%+var(--stage)*0.54,100%-16rem)] lg:before:-left-1.5"
					: "lg:right-[min(50%+var(--stage)*0.54,100%-16rem)] lg:before:-right-1.5",
			)}
		>
			<h2
				ref={props.headingRef}
				tabIndex={-1}
				className="font-serif leading-snug font-semibold outline-none max-lg:truncate max-lg:pr-16 lg:text-lg lg:text-balance"
			>
				{entry.name}
			</h2>
			<p className="text-xs text-muted-foreground">{entry.kind}</p>
			<button
				type="button"
				aria-expanded={isOpen}
				aria-controls={specsId}
				onClick={() => setIsOpen(!isOpen)}
				className="absolute inset-x-0 top-0 flex h-15 items-center justify-end gap-1.5 rounded-md px-4 text-xs text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/60 lg:hidden"
			>
				{props.specsLabel}
				<CaretDownIcon
					aria-hidden="true"
					className={cn("transition-transform", isOpen && "rotate-180")}
				/>
			</button>
			<dl
				id={specsId}
				className={cn(
					"grid gap-1.5 pt-3 max-lg:max-h-[45svh] max-lg:overflow-y-auto lg:gap-2",
					!isOpen && "max-lg:hidden",
				)}
			>
				{entry.specs.map((spec) => (
					<div
						key={spec.label}
						className="max-lg:grid max-lg:grid-cols-[6.5rem_1fr] max-lg:items-baseline"
					>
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
