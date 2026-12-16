import type { Locale } from "@rimzzlabs/i18n/config";
import { formatDate } from "@rimzzlabs/utils/datetime";
import type { TimelineEntry } from "./types";

const MONTH_YEAR: Intl.DateTimeFormatOptions = {
	month: "short",
	year: "numeric",
};

function formatPoint(point: string, locale: Locale) {
	if (!point.includes("-")) return point;
	return formatDate(MONTH_YEAR, locale)(`${point}-01T00:00:00+07:00`);
}

function formatEnd(entry: TimelineEntry, locale: Locale, present: string) {
	if (entry.end === undefined) return present;
	return formatPoint(entry.end, locale);
}

export function formatPeriod(
	entry: TimelineEntry,
	locale: Locale,
	present: string,
) {
	return `${formatPoint(entry.start, locale)} – ${formatEnd(entry, locale, present)}`;
}

export function yearOf(point: string) {
	return Number(point.slice(0, 4));
}
