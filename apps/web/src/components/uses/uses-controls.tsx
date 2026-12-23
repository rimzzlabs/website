import { ArrowLeftIcon } from "@phosphor-icons/react";
import type { Dictionary } from "@rimzzlabs/i18n/en";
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
}

const QUIET =
	"bg-foreground/8 hover:bg-foreground/15 dark:hover:bg-foreground/15";

/** The buttons and the hint under the 3D view. */
export function UsesControls(props: Props) {
	const { copy, viewer } = props;
	const { view } = viewer;
	const isPart = view.name === "pc" && view.part !== null;
	const isWholePc = view.name === "pc" && view.part === null;

	return (
		<div className="flex mx-auto min-h-20 w-11/12 flex-col items-center gap-3 pt-3">
			{view.name !== "desk" && (
				<div className="flex flex-wrap items-center justify-center gap-2">
					<Button variant="ghost" className={QUIET} onClick={props.onBack}>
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
	return (
		<p className="text-center text-xs text-pretty text-muted-foreground">
			<span className="[@media(hover:none)]:hidden">{hints[key]}</span>
			<span className="hidden [@media(hover:none)]:inline">
				{hints[`${key}Touch`]}
			</span>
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
			<Button onClick={() => viewer.setApart(!pc.apart)}>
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
					className="h-9 w-44 accent-primary"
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
