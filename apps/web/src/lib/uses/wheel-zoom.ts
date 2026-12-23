import type { ZoomStep } from "./grip";

interface WheelZoomOptions {
	/** The full viewer with its buttons and specs. A pinch here must not zoom the site. */
	area: HTMLElement;
	/** The 3D view. Only here does a plain scroll zoom. */
	view: HTMLElement;
	/** The part of the 3D view that the camera is made for. */
	frame: HTMLElement;
	isZoomed: () => boolean;
	/** A finger is on the canvas, so the pointer events already see the pinch. */
	isTouching: () => boolean;
	onZoom: (step: ZoomStep) => void;
}

/** A pause of this length ends a scroll. The inertia of a trackpad has no such pauses. */
const PAUSE_MS = 180;
const SCROLL_SPEED = 0.0013;
const PINCH_SPEED = 0.01;
/** A mouse wheel with the ctrl key sends large steps. A trackpad pinch sends small ones. */
const MAX_PINCH_PIXELS = 30;

function pixelsOf(event: WheelEvent) {
	return event.deltaMode === WheelEvent.DOM_DELTA_LINE
		? event.deltaY * 33
		: event.deltaY;
}

/** The 3D view is larger than the frame, but not by this much. */
const EDGE = 1.4;

function clampToView(value: number) {
	return Math.max(-EDGE, Math.min(EDGE, value));
}

/** Safari reports a trackpad pinch with its own events, which TypeScript does not know. */
function scaleOf(event: Event) {
	return "scale" in event && typeof event.scale === "number" ? event.scale : 1;
}

/**
 * Zoom with a trackpad pinch or the wheel.
 * Scroll up zooms in. Scroll down zooms out, and scrolls the page at normal size.
 */
export function attachWheelZoom(options: WheelZoomOptions) {
	const { area, view } = options;
	const abort = new AbortController();
	const { signal } = abort;
	let lastWheel = Number.NEGATIVE_INFINITY;
	let isNewScroll = true;
	/** One scroll does one thing until it ends, so the page does not stop at the 3D view. */
	let isZooming = false;
	let lastScale = 1;
	const pointer = { x: 0, y: 0 };

	function place() {
		const rect = options.frame.getBoundingClientRect();
		return {
			x: clampToView(((pointer.x - rect.left) / rect.width) * 2 - 1),
			y: clampToView(1 - ((pointer.y - rect.top) / rect.height) * 2),
		};
	}

	function claim(event: Event) {
		event.preventDefault();
		// Lenis scrolls the page from the wheel events that reach the window.
		event.stopPropagation();
	}

	function canZoom(event: WheelEvent) {
		if (!(event.target instanceof Node && view.contains(event.target)))
			return false;
		if (options.isZoomed()) return true;
		// First the page scrolls up until the full view is on the screen.
		return event.deltaY < 0 && view.getBoundingClientRect().top > -8;
	}

	function onAnyWheel(event: WheelEvent) {
		isNewScroll = event.timeStamp - lastWheel > PAUSE_MS;
		lastWheel = event.timeStamp;
	}

	function onWheel(event: WheelEvent) {
		pointer.x = event.clientX;
		pointer.y = event.clientY;
		const pixels = pixelsOf(event);
		// Browsers report a trackpad pinch as a wheel with the ctrl key.
		if (event.ctrlKey) {
			claim(event);
			const limited = Math.max(
				-MAX_PINCH_PIXELS,
				Math.min(MAX_PINCH_PIXELS, pixels),
			);
			options.onZoom({ factor: Math.exp(limited * PINCH_SPEED), ...place() });
			return;
		}
		if (isNewScroll) isZooming = canZoom(event);
		if (!isZooming) return;
		claim(event);
		options.onZoom({
			factor: Math.exp(pixels * SCROLL_SPEED),
			stopAtNormal: true,
			...place(),
		});
	}

	function onGestureStart(event: Event) {
		claim(event);
		lastScale = 1;
	}

	function onGestureChange(event: Event) {
		claim(event);
		const scale = scaleOf(event);
		if (!options.isTouching() && scale > 0)
			options.onZoom({ factor: lastScale / scale, ...place() });
		lastScale = scale;
	}

	function onPointerMove(event: PointerEvent) {
		pointer.x = event.clientX;
		pointer.y = event.clientY;
	}

	window.addEventListener("wheel", onAnyWheel, {
		capture: true,
		passive: true,
		signal,
	});
	area.addEventListener("wheel", onWheel, { passive: false, signal });
	area.addEventListener("pointermove", onPointerMove, { signal });
	area.addEventListener("gesturestart", onGestureStart, { signal });
	area.addEventListener("gesturechange", onGestureChange, { signal });
	return () => abort.abort();
}
