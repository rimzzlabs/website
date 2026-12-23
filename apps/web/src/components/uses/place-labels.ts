import type { Viewer } from "@/lib/uses/viewer";

const LABEL_HEIGHT = 30;
const GAP = 6;
/** These parts sit under the memory, so their labels hang below them. */
const LABEL_BELOW = new Set(["pc_chassis", "pc_motherboard"]);

type Labels = ReadonlyMap<string, HTMLElement>;

/** Put a label at each loose PC part. Runs after each frame, so it writes to the DOM directly. */
export function placeLabels(viewer: Viewer, labels: Labels) {
	const placed: Array<{ x: number; y: number; width: number }> = [];
	for (const [id, node] of labels) {
		const point = viewer.project(id);
		node.dataset.shown = String(Boolean(point?.visible));
		if (!point?.visible) continue;
		const width = node.offsetWidth;
		let y = LABEL_BELOW.has(id)
			? point.bottom + GAP + LABEL_HEIGHT
			: point.top - GAP;
		const isTaken = () =>
			placed.some(
				(other) =>
					Math.abs(other.x - point.x) < (other.width + width) / 2 + 4 &&
					Math.abs(other.y - y) < LABEL_HEIGHT,
			);
		while (isTaken()) y -= 4;
		placed.push({ x: point.x, y, width });
		moveLabel(node, { x: point.x, y });
	}
}

/** Hide every label, but keep the one with the keyboard focus at its object. */
export function placeFocusedLabel(viewer: Viewer, labels: Labels) {
	for (const [id, node] of labels) {
		node.dataset.shown = "false";
		if (node !== document.activeElement) continue;
		const point = viewer.project(id);
		if (point) moveLabel(node, { x: point.x, y: point.top - GAP });
	}
}

/** Center a label above a point, inside its container. */
export function moveLabel(node: HTMLElement, point: { x: number; y: number }) {
	const half = node.offsetWidth / 2;
	const limit = (node.offsetParent?.clientWidth ?? 0) - half;
	const x = Math.max(half, Math.min(limit, point.x));
	const y = Math.max(node.offsetHeight, point.y);
	node.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
}
