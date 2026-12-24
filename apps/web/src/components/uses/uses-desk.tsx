import { XIcon } from "@phosphor-icons/react";
import type { Dictionary } from "@rimzzlabs/i18n/en";
import { fill } from "@rimzzlabs/i18n/fill";
import { cn } from "cn";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import type { Uses } from "@/data/uses";
import type { View } from "@/lib/uses/viewer";
import { moveLabel, placeFocusedLabel, placeLabels } from "./place-labels";
import { useDeskViewer } from "./use-desk-viewer";
import { useFullScreen } from "./use-full-screen";
import { UsesControls } from "./uses-controls";
import {
	getHoverContent,
	HoverTooltip,
	ObjectLabels,
	SpecsTooltip,
} from "./uses-tooltips";

interface Props {
	copy: Dictionary["uses"]["viewer"];
	uses: Uses;
	/** A still of the desk, shown until the 3D model is ready. */
	poster: { src: string; width: number; height: number };
	modelSize: string;
}

/** From this point of the teardown the parts are far enough apart for labels. */
const LABELS_FROM = 0.85;
/** Distance between the mouse and its tooltip. */
const TOOLTIP_GAP = 14;

function heldId(view: View) {
	if (view.name === "item") return view.id;
	if (view.name === "pc") return view.part ?? "pc";
	return null;
}

function toView(id: string): View {
	if (id === "pc") return { name: "pc", part: null };
	if (id.startsWith("pc_")) return { name: "pc", part: id };
	return { name: "item", id };
}

export function UsesDesk(props: Props) {
	const { copy, uses, poster } = props;
	const rootRef = useRef<HTMLElement>(null);
	const stageRef = useRef<HTMLDivElement>(null);
	const frameRef = useRef<HTMLDivElement>(null);
	const headingRef = useRef<HTMLHeadingElement>(null);
	const tooltipRef = useRef<HTMLDivElement>(null);
	const sliderRef = useRef<HTMLInputElement>(null);
	const amountRef = useRef(0);
	const labelsRef = useRef(new Map<string, HTMLElement>());
	const closeRef = useRef<HTMLButtonElement>(null);
	const openRef = useRef<HTMLButtonElement>(null);
	const [isFull, setIsFull] = useFullScreen(rootRef);
	const [hovered, setHovered] = useState<string | null>(null);

	const viewer = useDeskViewer({
		stageRef,
		frameRef,
		onFrame: (instance, view) => {
			const isWholePc = view.name === "pc" && view.part === null;
			const isLoose = isWholePc && amountRef.current > LABELS_FROM;
			const place = isLoose ? placeLabels : placeFocusedLabel;
			place(instance, labelsRef.current);
		},
		onTeardown: (amount) => {
			amountRef.current = amount;
			if (sliderRef.current) sliderRef.current.value = String(amount);
		},
		onHover: (hover) => {
			setHovered(hover?.target ?? null);
			if (hover && tooltipRef.current)
				moveLabel(tooltipRef.current, { x: hover.x, y: hover.y - TOOLTIP_GAP });
		},
	});
	const { load, view, pc } = viewer;
	const isReady = load.status === "ready";
	const entries = [...uses.desk, ...uses.pcParts];
	const id = heldId(view);
	const entry = entries.find((item) => item.id === id);

	/** Set when the visitor used a button that goes away, so the focus must move. */
	const lostFocusRef = useRef(false);
	const lastIdRef = useRef<string | null>(null);
	useEffect(() => {
		const from = lastIdRef.current;
		lastIdRef.current = id;
		if (!lostFocusRef.current) return;
		lostFocusRef.current = false;
		const label = from ? labelsRef.current.get(from) : undefined;
		(label ?? headingRef.current)?.focus({ preventScroll: true });
	}, [id]);

	function changeFullScreen(full: boolean) {
		// The button that was used goes away, so the focus moves to its opposite.
		flushSync(() => setIsFull(full));
		viewer.setFullScreen(full);
		(full ? closeRef : openRef).current?.focus({ preventScroll: true });
	}

	const goBackRef = useRef(viewer.goBack);
	useEffect(() => {
		goBackRef.current = () => {
			if (isFull && view.name === "desk") changeFullScreen(false);
			else viewer.goBack();
		};
	});

	useEffect(() => {
		function onKeyDown(event: KeyboardEvent) {
			if (event.key !== "Escape" || event.defaultPrevented) return;
			// Menus and dialogs outside the viewer also close with Esc.
			const target = event.target;
			const isInside =
				target instanceof Node && Boolean(rootRef.current?.contains(target));
			if (target !== document.body && !isInside) return;
			lostFocusRef.current = isInside;
			goBackRef.current();
		}
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, []);

	function pick(next: string) {
		lostFocusRef.current = true;
		viewer.go(toView(next));
	}

	function goBack() {
		lostFocusRef.current = true;
		viewer.goBack();
	}

	return (
		// In full screen, this keeps the place of the view in the page.
		<div className={cn(isFull && "h-[max(20rem,100svh)]")}>
			<section
				ref={rootRef}
				aria-label={copy.label}
				data-full={isFull || undefined}
				// The view fills the screen, and the buttons and the specs float on it.
				className={cn(
					"group/viewer lg:[--stage:calc(max(32rem,100svh)-8.5rem)]",
					isFull
						? "fixed inset-0 z-60 bg-background [--stage:100dvh]"
						: "relative [--stage:max(20rem,100svh)]",
				)}
			>
				<div
					ref={stageRef}
					className={cn(
						"relative h-(--stage) overflow-hidden lg:h-[calc(var(--stage)+8.5rem)] [&>canvas]:absolute [&>canvas]:inset-0 [&>canvas]:outline-none",
						"max-lg:group-data-zoomed/viewer:mask-y-from-95% max-lg:group-data-zoomed/viewer:mask-y-to-100%",
						// The navigation bar has no background at the top of the page, so the view fades out behind it.
						"lg:[&>canvas]:[mask-image:linear-gradient(to_bottom,transparent_1rem,black_4.5rem,black_calc(100%-3rem),transparent)]",
					)}
				>
					<div
						ref={frameRef}
						className="pointer-events-none absolute inset-x-0 top-18 bottom-50 [container-type:size] sm:bottom-40 md:top-28 md:bottom-28 lg:top-18 lg:bottom-16 short:top-12 short:bottom-20 max-md:group-data-full/viewer:bottom-40 short:group-data-full/viewer:top-4 short:group-data-full/viewer:bottom-18"
					>
						<img
							src={poster.src}
							width={poster.width}
							height={poster.height}
							alt=""
							className={cn(
								// 1069 / (1069 * DESK_MIN_ASPECT / DESK_ROOM). The camera cuts the same empty sides.
								"absolute top-1/2 left-1/2 h-[min(100cqh,103.5cqw)] w-auto max-w-none -translate-1/2",
								isReady && "hidden",
							)}
						/>
					</div>
					{!isReady && (
						<LoadStatus
							copy={copy}
							load={load}
							modelSize={props.modelSize}
							onStart={viewer.start}
						/>
					)}
					{isReady && view.name !== "item" && (
						<ObjectLabels
							entries={view.name === "desk" ? uses.desk : uses.pcParts}
							labelsRef={labelsRef}
							onPick={pick}
						/>
					)}
					<HoverTooltip
						nodeRef={tooltipRef}
						content={getHoverContent({ target: hovered, entries, pc, copy })}
					/>
				</div>
				{isFull && (
					<Button
						ref={closeRef}
						variant="ghost"
						size="icon"
						aria-label={copy.closeFullScreen}
						onClick={() => changeFullScreen(false)}
						className="dark absolute top-[max(1rem,env(safe-area-inset-top))] right-[max(1rem,env(safe-area-inset-right))] z-2 size-12 bg-popover text-popover-foreground shadow-md hover:bg-popover hover:text-primary dark:hover:bg-popover"
					>
						<XIcon aria-hidden="true" className="size-5" />
					</Button>
				)}
				{isReady && (
					<UsesControls
						copy={copy}
						viewer={viewer}
						amountRef={amountRef}
						sliderRef={sliderRef}
						onBack={goBack}
						isFull={isFull}
						openRef={openRef}
						onOpenFull={() => changeFullScreen(true)}
					/>
				)}
				{/* The labels name the loose parts, so the specs of the PC step aside. */}
				{entry && !(pc.apart && id === "pc") && (
					<SpecsTooltip
						key={entry.id}
						entry={entry}
						headingRef={headingRef}
						specsLabel={copy.specs}
						side={pc.backOpen ? "left" : "right"}
					/>
				)}
			</section>
		</div>
	);
}

interface LoadStatusProps {
	copy: Props["copy"];
	load: ReturnType<typeof useDeskViewer>["load"];
	modelSize: string;
	onStart: () => void;
}

function LoadStatus(props: LoadStatusProps) {
	const { copy, load } = props;
	if (load.status === "waiting") {
		return (
			<div className="absolute inset-x-4 bottom-20 md:bottom-9 flex flex-col items-center gap-2 text-center text-sm text-muted-foreground">
				<p>{copy.dataSaver}</p>
				<Button onClick={props.onStart}>
					{fill(copy.load, { size: props.modelSize })}
				</Button>
			</div>
		);
	}
	const percent =
		load.status === "loading" && load.percent !== null
			? `, ${load.percent}%`
			: "";
	return (
		<p
			role="status"
			className="absolute inset-x-4 bottom-20 md:bottom-9 text-center text-sm text-muted-foreground"
		>
			{load.status === "error" ? copy.error : copy.loading}
			<span aria-hidden="true" className="tabular-nums">
				{percent}
			</span>
		</p>
	);
}
