import { ArrowLeftIcon } from "@phosphor-icons/react";
import type { Dictionary } from "@rimzzlabs/i18n/en";
import { type RefObject, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import type { Uses, UsesEntry } from "@/data/uses";
import type { View } from "@/lib/uses/viewer";
import type { DeskViewer } from "./use-desk-viewer";

interface Props {
	copy: Dictionary["uses"]["viewer"];
	uses: Uses;
	viewer: DeskViewer;
	/** The teardown amount, from 0 to 1. The slider reads it when it appears. */
	amountRef: RefObject<number>;
	sliderRef: RefObject<HTMLInputElement | null>;
	onPick: () => void;
}

function focusedId(view: View) {
	if (view.name === "item") return view.id;
	if (view.name === "pc") return view.part ?? "pc";
	return null;
}

export function UsesPanel(props: Props) {
	const { copy, uses, viewer, onPick } = props;
	const { view, pc, load } = viewer;
	const panelRef = useRef<HTMLDivElement>(null);
	const headingRef = useRef<HTMLHeadingElement>(null);
	const usedPanelRef = useRef(false);
	const id = focusedId(view);
	const entry = [...uses.desk, ...uses.pcParts].find((item) => item.id === id);

	// biome-ignore lint/correctness/useExhaustiveDependencies: runs when the shown entry changes.
	useEffect(() => {
		panelRef.current?.scrollTo({ top: 0 });
		// The button that was used is gone, so move the keyboard focus to the new heading.
		if (usedPanelRef.current)
			headingRef.current?.focus({ preventScroll: true });
		usedPanelRef.current = false;
	}, [id]);

	function pick(next: View) {
		usedPanelRef.current = true;
		viewer.go(next);
		onPick();
	}

	function goBack() {
		usedPanelRef.current = true;
		viewer.goBack();
	}

	const isInPc = view.name === "pc";
	const isPart = view.name === "pc" && view.part !== null;

	return (
		<div
			ref={panelRef}
			className="p-5 [scrollbar-color:var(--border)_transparent] [scrollbar-width:thin] lg:overflow-y-auto lg:border-l"
		>
			{entry && (
				<Button variant="ghost" className="-ml-2.5 mb-2" onClick={goBack}>
					<ArrowLeftIcon aria-hidden="true" />
					{isPart ? copy.backToPc : copy.backToDesk}
				</Button>
			)}
			<h2
				ref={headingRef}
				tabIndex={-1}
				className="font-serif text-xl leading-snug font-semibold text-balance outline-none"
			>
				{entry ? entry.name : copy.deskTitle}
			</h2>
			<p className="pt-1 text-sm text-muted-foreground">
				{entry ? entry.kind : copy.deskHint}
			</p>

			{!entry && (
				<EntryList
					entries={uses.desk}
					onPick={(next) =>
						pick(
							next === "pc"
								? { name: "pc", part: null }
								: { name: "item", id: next },
						)
					}
				/>
			)}

			{entry && load.status === "ready" && (
				<>
					<p className="pt-4 text-xs text-muted-foreground [@media(hover:none)]:hidden">
						{copy.hintMouse}
					</p>
					<p className="hidden pt-4 text-xs text-muted-foreground [@media(hover:none)]:block">
						{copy.hintTouch}
					</p>
				</>
			)}

			{entry && (
				<dl className="pt-4 text-sm">
					{entry.specs.map((spec) => (
						<div key={spec.label} className="border-t py-2.5">
							<dt className="text-xs text-muted-foreground">{spec.label}</dt>
							<dd>{spec.value}</dd>
						</div>
					))}
				</dl>
			)}

			{id === "pc" && load.status === "ready" && (
				<PcControls {...props} pc={pc} />
			)}

			{isInPc && (
				<>
					<h3 className="border-t pt-5 text-sm font-medium">
						{copy.partsTitle}
					</h3>
					<EntryList
						entries={uses.pcParts}
						currentId={id}
						onPick={(part) => pick({ name: "pc", part })}
					/>
				</>
			)}
		</div>
	);
}

interface EntryListProps {
	entries: ReadonlyArray<UsesEntry>;
	currentId?: string | null;
	onPick: (id: string) => void;
}

function EntryList(props: EntryListProps) {
	return (
		<ul className="pt-3">
			{props.entries.map((entry) => (
				<li key={entry.id} className="border-t">
					<button
						type="button"
						aria-current={entry.id === props.currentId || undefined}
						onClick={() => props.onPick(entry.id)}
						className="flex min-h-11 w-full items-center justify-between gap-4 rounded-sm py-2 text-left text-sm transition-colors hover:text-primary aria-[current=true]:text-primary"
					>
						{entry.name}
						<span className="text-right text-xs text-muted-foreground">
							{entry.kind}
						</span>
					</button>
				</li>
			))}
		</ul>
	);
}

function PcControls(props: Props & { pc: DeskViewer["pc"] }) {
	const { copy, viewer, pc, amountRef, sliderRef } = props;

	function attachSlider(node: HTMLInputElement | null) {
		sliderRef.current = node;
		if (node) node.value = String(amountRef.current);
	}

	return (
		<div className="flex flex-col gap-2 pb-5">
			{/* First in both states, so it stays under the finger. */}
			<Button onClick={() => viewer.setApart(!pc.apart)}>
				{pc.apart ? copy.putBack : copy.takeApart}
			</Button>
			{pc.apart ? (
				<label className="pt-1 text-sm">
					{copy.pullApart}
					<input
						ref={attachSlider}
						type="range"
						min="0"
						max="1"
						step="0.005"
						defaultValue="0"
						onInput={(event) => {
							amountRef.current = event.currentTarget.valueAsNumber;
							viewer.setTeardown(amountRef.current);
						}}
						className="mt-1 block w-full accent-primary"
					/>
				</label>
			) : (
				<>
					<Button
						variant="outline"
						onClick={() => viewer.setDoor(!pc.doorOpen)}
					>
						{pc.doorOpen ? copy.closeDoor : copy.openDoor}
					</Button>
					<Button
						variant="outline"
						onClick={() => viewer.setBack(!pc.backOpen)}
					>
						{pc.backOpen ? copy.closeBack : copy.openBack}
					</Button>
					<p className="pt-1 text-xs text-muted-foreground">{copy.pcHint}</p>
				</>
			)}
		</div>
	);
}
