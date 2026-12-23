import type { Locale } from "@rimzzlabs/i18n/config";
import { USES_EN } from "./en";
import { USES_ID } from "./id";
import { DESK_IDS, PC_PART_IDS } from "./ids";
import type { Uses, UsesText } from "./types";

const TEXT: Record<Locale, UsesText> = { en: USES_EN, id: USES_ID };

export function getUses(locale: Locale): Uses {
	const text = TEXT[locale];
	return {
		desk: DESK_IDS.map((id) => ({ id, ...text[id] })),
		pcParts: PC_PART_IDS.map((id) => ({ id, ...text[id] })),
	};
}

export type { Uses, UsesEntry } from "./types";
