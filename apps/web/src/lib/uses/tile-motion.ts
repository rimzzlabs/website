/** The animations in uses-tile.css end at this distance, in rem. */
const DONE_AT = 26;

/** Tell each tile its column, so it slots in from its own side. Offsets ignore the running animations. */
function setSides(tiles: readonly HTMLElement[]) {
	for (const tile of tiles) {
		const grid = tile.parentElement;
		if (!grid || grid.clientWidth === 0) continue;
		const middle = tile.offsetLeft - grid.offsetLeft + tile.offsetWidth / 2;
		const side = (middle / grid.clientWidth) * 2 - 1;
		tile.style.setProperty("--side", side.toFixed(2));
	}
}

function followMouse(tile: HTMLElement) {
	tile.addEventListener("pointermove", (event) => {
		if (event.pointerType !== "mouse") return;
		const box = tile.getBoundingClientRect();
		const x = ((event.clientX - box.left) / box.width) * 2 - 1;
		const y = ((event.clientY - box.top) / box.height) * 2 - 1;
		tile.style.setProperty("--x", x.toFixed(2));
		tile.style.setProperty("--y", y.toFixed(2));
	});
}

/**
 * Tell each tile how far it is above the bottom edge of the window, in rem.
 * The value only grows, so a tile slots in once and stays there when the visitor scrolls up.
 */
function slotInOnScroll(tiles: readonly HTMLElement[]) {
	const reached = new Map(tiles.map((tile) => [tile, 0]));
	const listeners = new AbortController();

	function update() {
		const rem = Number.parseFloat(
			getComputedStyle(document.documentElement).fontSize,
		);
		for (const [tile, before] of reached) {
			const grid = tile.parentElement;
			if (!grid) continue;
			// The box of the tile includes its animation, so measure from the grid.
			const top =
				grid.getBoundingClientRect().top + tile.offsetTop - grid.offsetTop;
			const entry = Math.max(before, (window.innerHeight - top) / rem);
			tile.style.setProperty("--entry", entry.toFixed(2));
			if (entry >= DONE_AT) reached.delete(tile);
			else reached.set(tile, entry);
		}
		if (reached.size === 0) listeners.abort();
	}

	const { signal } = listeners;
	window.addEventListener("scroll", update, { passive: true, signal });
	window.addEventListener("resize", update, { signal });
	update();
}

export function startTileMotion() {
	const tiles = [...document.querySelectorAll<HTMLElement>(".uses-tile")];
	setSides(tiles);
	window
		.matchMedia("(min-width: 64rem)")
		.addEventListener("change", () => setSides(tiles));
	for (const tile of tiles) followMouse(tile);
	slotInOnScroll(tiles);
}
