import type { Locale } from "@rimzzlabs/i18n/config";
import { USES_EN } from "./en";
import { USES_ID } from "./id";
import { DESK_IDS, PC_PART_IDS } from "./ids";
import type { Uses, UsesEntry, UsesText } from "./types";

const TEXT: Record<Locale, UsesText> = { en: USES_EN, id: USES_ID };

export function getUses(locale: Locale): Uses {
	const text = TEXT[locale];
	return {
		desk: DESK_IDS.map((id) => ({ id, ...text[id] })),
		pcParts: PC_PART_IDS.map((id) => ({ id, ...text[id] })),
	};
}

/** The devices that leave the desk. */
const PORTABLE_IDS: ReadonlyArray<UsesEntry["id"]> = [
	"macbook",
	"iphone",
	"redmi",
];

/** The most important parts first. The viewer uses another order: the one to take them out. */
const PART_ORDER: ReadonlyArray<UsesEntry["id"]> = [
	"pc_cpu",
	"pc_gpu",
	"pc_motherboard",
	"pc_ram",
	"pc_ssd",
	"pc_cooler",
	"pc_psu",
	"pc_chassis",
	"pc_front_fans",
	"pc_dongles",
	"pc_cables",
];

/** The items by what they belong to. The PC is apart, because it opens its own group. */
export function groupUses(uses: Uses) {
	const isPortable = (entry: UsesEntry) => PORTABLE_IDS.includes(entry.id);
	return {
		pc: uses.desk.filter((entry) => entry.id === "pc"),
		pcParts: uses.pcParts.toSorted(
			(a, b) => PART_ORDER.indexOf(a.id) - PART_ORDER.indexOf(b.id),
		),
		desk: uses.desk.filter((entry) => entry.id !== "pc" && !isPortable(entry)),
		portable: uses.desk.filter(isPortable),
	};
}

export type { Uses, UsesEntry } from "./types";
