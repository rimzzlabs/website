import type { ImageMetadata } from "astro";

export type TrustedHtml = string;

export interface AboutPhoto {
	src: ImageMetadata;
	alt: string;
}

export interface TimelineEntry {
	start: string;
	end?: string;
	role: string;
	org: string;
	href?: string;
	summary: TrustedHtml;
}

export interface About {
	experience: ReadonlyArray<TimelineEntry>;
	education: ReadonlyArray<TimelineEntry>;
	photos: ReadonlyArray<AboutPhoto>;
}
