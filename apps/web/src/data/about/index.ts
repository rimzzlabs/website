import type { Locale } from "@rimzzlabs/i18n/config";
import { ABOUT_EN } from "./en";
import { ABOUT_ID } from "./id";
import type { About } from "./types";

const ABOUT: Record<Locale, About> = {
	en: ABOUT_EN,
	id: ABOUT_ID,
};

export function getAbout(locale: Locale) {
	return ABOUT[locale];
}

export { groupByOrg, type TimelineGroup } from "./group";
export { formatPeriod, yearOf } from "./period";
export type { About, AboutPhoto, TimelineEntry } from "./types";
