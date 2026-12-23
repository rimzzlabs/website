import { ArrowLeftIcon, CornersOutIcon } from "@phosphor-icons/react";
import type { Dictionary } from "@rimzzlabs/i18n/en";
import { cn } from "cn";
import type { RefObject } from "react";
import { Button } from "@/components/ui/button";
import type { DeskViewer } from "./use-desk-viewer";

interface Props {
	copy: Dictionary["uses"]["viewer"];
	viewer: DeskViewer;
	/** The teardown amount, from 0 to 1. The slider reads it when it appears. */
	amountRef: RefObject<number>;
	sliderRef: RefObject<HTMLInputElement | null>;
	onBack: () => void;
	isFull: boolean;
	openRef: RefObject<HTMLButtonElement | null>;
	onOpenFull: () => void;
}

/** On a phone, each button fills its grid cell and is tall enough for a thumb. */
const CELL =
	"h-11 w-full px-1.5 max-[359px]:text-xs sm:h-9 sm:w-auto sm:px-2.5";
/** Solid, because the 3D view runs behind the buttons. The same surface as the tooltips. */
const QUIET = cn(
	CELL,
	"dark bg-popover text-popover-foreground shadow-md hover:bg-popover hover:text-primary dark:hover:bg-popover",
);

/** The buttons and the hint under the 3D view. */
export function UsesControls(props: Props) {
	const { copy, viewer } = props;
	const { view } = viewer;
	const isPart = view.name === "pc" && view.part !== null;
	const isWholePc = view.name === "pc" && view.part === null;

	return (
		<div className="pointer-events-none absolute inset-x-0 bottom-0 z-1 mx-auto flex w-11/12 flex-col items-center gap-3 pb-[calc(4.75rem+env(safe-area-inset-bottom))] *:pointer-events-auto max-md:group-data-full/viewer:pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:pb-9">
			{view.name === "desk" && !props.isFull && (
				<Button
					ref={props.openRef}
					variant="ghost"
					// On a large screen, only a touch screen needs it. A mouse wheel and a drag already work there.
					className={cn(QUIET, "w-auto px-4 lg:not-pointer-coarse:hidden")}
					onClick={props.onOpenFull}
				>
					<CornersOutIcon aria-hidden="true" />
					{copy.openFullScreen}
				</Button>
			)}
			{view.name !== "desk" && (
				<div className="grid w-full max-w-sm grid-cols-2 gap-2 sm:flex sm:w-auto sm:max-w-none sm:justify-center">
					<Button
						variant="ghost"
						className={cn(QUIET, !isWholePc && "col-span-2")}
						onClick={props.onBack}
					>
						<ArrowLeftIcon aria-hidden="true" />
						{isPart ? copy.backToPc : copy.backToDesk}
					</Button>
					{isWholePc && <PcControls {...props} />}
				</div>
			)}
			<Hint {...props} />
		</div>
	);
}

function hintKey(viewer: DeskViewer) {
	const { view, pc } = viewer;
	if (view.name === "desk") return "desk";
	if (view.name === "pc" && view.part === null)
		return pc.apart ? "apart" : "pc";
	return "held";
}

function Hint(props: Props) {
	const { hints } = props.copy;
	const key = hintKey(props.viewer);
	const touchHint =
		key === "desk" && props.isFull ? hints.fullTouch : hints[`${key}Touch`];
	return (
		<p className="text-center text-xs text-pretty text-muted-foreground transition-opacity pointer-events-none! not-only:short:hidden group-data-zoomed/viewer:opacity-0">
			<span className="[@media(hover:none)]:hidden">{hints[key]}</span>
			<span className="hidden [@media(hover:none)]:inline">{touchHint}</span>
		</p>
	);
}

function PcControls(props: Props) {
	const { copy, viewer, amountRef, sliderRef } = props;
	const { pc } = viewer;

	function attachSlider(node: HTMLInputElement | null) {
		sliderRef.current = node;
		if (node) node.value = String(amountRef.current);
	}

	return (
		<>
			<Button className={CELL} onClick={() => viewer.setApart(!pc.apart)}>
				{pc.apart ? copy.putBack : copy.takeApart}
			</Button>
			{pc.apart ? (
				<input
					ref={attachSlider}
					type="range"
					aria-label={copy.pullApart}
					min="0"
					max="1"
					step="0.005"
					defaultValue="0"
					onInput={(event) => {
						amountRef.current = event.currentTarget.valueAsNumber;
						viewer.setTeardown(amountRef.current);
					}}
					className="col-span-2 h-11 w-full accent-primary sm:h-9 sm:w-44"
				/>
			) : (
				<>
					<Button
						variant="ghost"
						className={QUIET}
						onClick={() => viewer.setDoor(!pc.doorOpen)}
					>
						{pc.doorOpen ? copy.closeDoor : copy.openDoor}
					</Button>
					<Button
						variant="ghost"
						className={QUIET}
						onClick={() => viewer.setBack(!pc.backOpen)}
					>
						{pc.backOpen ? copy.closeBack : copy.openBack}
					</Button>
				</>
			)}
		</>
	);
}
