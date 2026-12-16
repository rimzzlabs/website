import type { TimelineEntry } from "./types";

export interface TimelineGroup {
	org: string;
	href?: string;
	entries: ReadonlyArray<TimelineEntry>;
}

export function groupByOrg(
	entries: ReadonlyArray<TimelineEntry>,
): ReadonlyArray<TimelineGroup> {
	const orgs = [...new Set(entries.map((entry) => entry.org))];
	return orgs.map((org) => {
		const own = entries.filter((entry) => entry.org === org);
		return { org, href: own[0]?.href, entries: own };
	});
}
