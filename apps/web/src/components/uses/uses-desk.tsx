import type { Dictionary } from "@rimzzlabs/i18n/en";
import { fill } from "@rimzzlabs/i18n/fill";
import { cn } from "cn";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import type { Uses } from "@/data/uses";
import { hideLabels, placeLabels } from "./place-labels";
import { useDeskViewer } from "./use-desk-viewer";
import { UsesPanel } from "./uses-panel";

interface Props {
	copy: Dictionary["uses"]["viewer"];
	uses: Uses;
	/** A still of the desk, shown until the 3D model is ready. */
	poster: { src: string; width: number; height: number };
	modelSize: string;
}

/** From this point of the teardown the parts are far enough apart for labels. */
const LABELS_FROM = 0.85;
/** The `lg` breakpoint, where the panel moves next to the model. */
const SIDE_BY_SIDE = "(width >= 64rem)";

export function UsesDesk(props: Props) {
	const { copy, uses, poster } = props;
	const rootRef = useRef<HTMLElement>(null);
	const stageRef = useRef<HTMLDivElement>(null);
	const sliderRef = useRef<HTMLInputElement>(null);
	const amountRef = useRef(0);
	const labelsRef = useRef(new Map<string, HTMLElement>());

	const viewer = useDeskViewer({
		stageRef,
		onFrame: (instance, view) => {
			const isWholePc = view.name === "pc" && view.part === null;
			if (isWholePc && amountRef.current > LABELS_FROM) {
				placeLabels(instance, labelsRef.current);
				return;
			}
			hideLabels(labelsRef.current);
		},
		onTeardown: (amount) => {
			amountRef.current = amount;
			if (sliderRef.current) sliderRef.current.value = String(amount);
		},
	});
	const { load, goBack } = viewer;
	const goBackRef = useRef(goBack);

	useEffect(() => {
		goBackRef.current = goBack;
	});

	useEffect(() => {
		function onKeyDown(event: KeyboardEvent) {
			if (event.key !== "Escape" || event.defaultPrevented) return;
			// Menus and dialogs outside the viewer also close with Esc.
			const target = event.target;
			const isOurs =
				target === document.body ||
				(target instanceof Node && rootRef.current?.contains(target));
			if (isOurs) goBackRef.current();
		}
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, []);

	/** On a phone the panel is below the model, so start at the top of the new entry. */
	function showEntry() {
		if (window.matchMedia(SIDE_BY_SIDE).matches) return;
		const top = rootRef.current?.getBoundingClientRect().top ?? 0;
		if (top < 0) rootRef.current?.scrollIntoView({ block: "start" });
	}

	return (
		<section
			ref={rootRef}
			aria-label={copy.label}
			className="grid overflow-clip rounded-xl border lg:h-[min(76dvh,44rem)] lg:grid-cols-[minmax(0,1fr)_19rem]"
		>
			<div
				ref={stageRef}
				className="sticky top-0 z-1 h-[46dvh] min-h-56 overflow-hidden bg-background max-lg:border-b lg:relative lg:h-full [&>canvas]:absolute [&>canvas]:inset-0 [&>canvas]:outline-none"
			>
				<img
					src={poster.src}
					width={poster.width}
					height={poster.height}
					alt=""
					className={cn(
						"absolute inset-0 size-full object-contain",
						load.status === "ready" && "hidden",
					)}
				/>
				<LoadStatus
					copy={copy}
					load={load}
					modelSize={props.modelSize}
					onStart={viewer.start}
				/>
				<div className="pointer-events-none absolute inset-0 z-1 max-lg:hidden">
					{uses.pcParts
						.filter((part) => part.id !== "pc_cables")
						.map((part) => (
							<button
								key={part.id}
								ref={(node) => {
									if (node) labelsRef.current.set(part.id, node);
									return () => {
										labelsRef.current.delete(part.id);
									};
								}}
								type="button"
								hidden
								onClick={() => viewer.go({ name: "pc", part: part.id })}
								className="pointer-events-auto absolute top-0 left-0 rounded-sm border bg-background px-2 py-1 text-xs whitespace-nowrap hover:border-primary focus-visible:outline-2"
							>
								{part.kind}
							</button>
						))}
				</div>
			</div>

			<UsesPanel
				copy={copy}
				uses={uses}
				viewer={viewer}
				amountRef={amountRef}
				sliderRef={sliderRef}
				onPick={showEntry}
			/>
		</section>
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
	if (load.status === "ready") return null;
	if (load.status === "waiting") {
		return (
			<div className="absolute inset-x-4 bottom-4 flex flex-col items-center gap-2 text-center text-sm text-muted-foreground">
				<p>{copy.dataSaver}</p>
				<Button variant="outline" onClick={props.onStart}>
					{fill(copy.load, { size: props.modelSize })}
				</Button>
			</div>
		);
	}
	const isError = load.status === "error";
	const percent =
		load.status === "loading" && load.percent !== null
			? `, ${load.percent}%`
			: "";
	return (
		<p
			role="status"
			className="absolute inset-x-4 bottom-4 text-center text-sm text-muted-foreground"
		>
			{isError ? copy.error : copy.loading}
			<span aria-hidden="true" className="tabular-nums">
				{percent}
			</span>
		</p>
	);
}
