import type { ImageMetadata } from "astro";
import type { UsesId } from "./ids";

const FILES = import.meta.glob<{ default: ImageMetadata }>(
	"/src/assets/uses/items/*.webp",
	{ eager: true },
);

/** The product picture of an item, rendered from the 3D model. */
export function getUsesPicture(id: UsesId) {
	const file = FILES[`/src/assets/uses/items/${id}.webp`];
	if (!file) throw new Error(`No picture for the uses item "${id}"`);
	return file.default;
}
