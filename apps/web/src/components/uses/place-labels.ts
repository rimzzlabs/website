import type { Viewer } from "@/lib/uses/viewer";

const LABEL_HEIGHT = 30;
const GAP = 6;
/** These parts sit under the memory, so their labels hang below them. */
const LABEL_BELOW = new Set(["pc_chassis", "pc_motherboard"]);

/** Put a label at each loose PC part. Runs after each frame, so it writes to the DOM directly. */
export function placeLabels(
	viewer: Viewer,
	labels: ReadonlyMap<string, HTMLElement>,
) {
	const placed: Array<{ x: number; y: number; width: number }> = [];
	for (const [id, node] of labels) {
		const point = viewer.project(id);
		node.hidden = !point?.visible;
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
		node.style.transform = `translate(${point.x}px, ${y}px) translate(-50%, -100%)`;
	}
}

export function hideLabels(labels: ReadonlyMap<string, HTMLElement>) {
	for (const node of labels.values()) node.hidden = true;
}
