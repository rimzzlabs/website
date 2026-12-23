import type { ZoomStep } from "./grip";

export interface GestureHandlers {
	/** True while an object is in the hand. Only then do drags and the wheel belong to the viewer. */
	isHolding: () => boolean;
	onSpin: (dx: number, dy: number) => void;
	/** Speed at release, in pixels per second. */
	onFling: (vx: number, vy: number) => void;
	onZoom: (step: ZoomStep) => void;
	onTap: (event: PointerEvent) => void;
	/** Null when the mouse leaves the canvas or starts to drag. */
	onHover: (event: PointerEvent | null) => void;
	onBack: () => void;
}

interface Track {
	x: number;
	y: number;
}

const TAP_PIXELS = 5;
const FLING_WINDOW_MS = 90;

/** Pointer input for held objects: one finger or the left button spins, two fingers or the wheel zoom, right click goes back. */
export function attachGestures(
	canvas: HTMLCanvasElement,
	handlers: GestureHandlers,
) {
	const pointers = new Map<number, Track>();
	let travel = 0;
	let pinched = false;
	let lastType = "mouse";
	let trail: readonly (Track & { time: number })[] = [];

	function place(point: Track) {
		const rect = canvas.getBoundingClientRect();
		return {
			x: ((point.x - rect.left) / rect.width) * 2 - 1,
			y: 1 - ((point.y - rect.top) / rect.height) * 2,
		};
	}

	function onPointerDown(event: PointerEvent) {
		lastType = event.pointerType;
		handlers.onHover(null);
		if (event.button !== 0) return;
		if (pointers.size === 0) {
			travel = 0;
			pinched = false;
			trail = [];
			handlers.onFling(0, 0);
		}
		pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
		if (handlers.isHolding()) canvas.setPointerCapture(event.pointerId);
	}

	function pinch(event: PointerEvent, from: Track) {
		const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1];
		if (!other) return;
		pinched = true;
		const before = Math.hypot(from.x - other.x, from.y - other.y);
		const after = Math.hypot(event.clientX - other.x, event.clientY - other.y);
		if (after === 0) return;
		handlers.onZoom({
			factor: before / after,
			...place({
				x: (event.clientX + other.x) / 2,
				y: (event.clientY + other.y) / 2,
			}),
		});
	}

	function onPointerMove(event: PointerEvent) {
		const from = pointers.get(event.pointerId);
		if (!from) {
			if (event.pointerType === "mouse" && event.buttons === 0)
				handlers.onHover(event);
			return;
		}
		const dx = event.clientX - from.x;
		const dy = event.clientY - from.y;
		travel += Math.hypot(dx, dy);
		if (handlers.isHolding()) {
			if (pointers.size > 1) pinch(event, from);
			else if (travel > TAP_PIXELS) handlers.onSpin(dx, dy);
		}
		pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
		trail = [
			...trail,
			{ x: event.clientX, y: event.clientY, time: event.timeStamp },
		].filter((point) => event.timeStamp - point.time < FLING_WINDOW_MS);
	}

	function onPointerUp(event: PointerEvent) {
		if (!pointers.delete(event.pointerId) || pointers.size > 0) return;
		if (travel <= TAP_PIXELS && !pinched) {
			handlers.onTap(event);
			return;
		}
		const first = trail.at(0);
		const last = trail.at(-1);
		if (
			pinched ||
			!handlers.isHolding() ||
			!first ||
			!last ||
			event.timeStamp - last.time > FLING_WINDOW_MS
		)
			return;
		const seconds = Math.max(0.016, (last.time - first.time) / 1000);
		handlers.onFling(
			(last.x - first.x) / seconds,
			(last.y - first.y) / seconds,
		);
	}

	function onPointerCancel(event: PointerEvent) {
		pointers.delete(event.pointerId);
	}

	/** The canvas is as wide as the page. At its sides, the wheel still scrolls the page. */
	function isNearMiddle(event: WheelEvent) {
		const rect = canvas.getBoundingClientRect();
		const offset = Math.abs(event.clientX - rect.left - rect.width / 2);
		return offset < rect.height * 0.6;
	}

	function onWheel(event: WheelEvent) {
		if (!handlers.isHolding() || !isNearMiddle(event)) return;
		event.preventDefault();
		// Lenis scrolls the page from the wheel events that reach the window.
		event.stopPropagation();
		const pixels =
			event.deltaMode === WheelEvent.DOM_DELTA_LINE
				? event.deltaY * 33
				: event.deltaY;
		handlers.onZoom({
			factor: Math.exp(pixels * 0.0013),
			...place({ x: event.clientX, y: event.clientY }),
		});
	}

	/** A long press on a touch screen also fires this event, so ignore touch. */
	function onContextMenu(event: MouseEvent) {
		if (!handlers.isHolding()) return;
		event.preventDefault();
		if (lastType !== "touch") handlers.onBack();
	}

	canvas.addEventListener("pointerdown", onPointerDown);
	canvas.addEventListener("pointermove", onPointerMove);
	canvas.addEventListener("pointerup", onPointerUp);
	canvas.addEventListener("pointercancel", onPointerCancel);
	canvas.addEventListener("pointerleave", () => handlers.onHover(null));
	canvas.addEventListener("wheel", onWheel, { passive: false });
	canvas.addEventListener("contextmenu", onContextMenu);
}
