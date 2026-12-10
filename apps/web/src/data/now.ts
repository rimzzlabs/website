import type { Dictionary } from "@rimzzlabs/i18n/en";
import { MAYARIN_BOOKING, PROJECTS } from "@/data/projects";

export const NOW_UPDATED_AT = "12/11/2026";

export const NOW_INTRO_LINKS = {
	derek: { href: "https://sive.rs", label: "Derek Sivers" },
	nownownow: { href: "https://nownownow.com", label: "nownownow.com" },
};

export interface NowLink {
	label: string;
	href: string;
}

export const NOW_WORK_LINKS: ReadonlyArray<NowLink> = [
	{ label: "kolosal.ai", href: "https://kolosal.ai" },
];

function projectLink(key: (typeof PROJECTS)[number]["key"]) {
	const project = PROJECTS.find((item) => item.key === key);
	return { label: project?.name ?? key, href: project?.href ?? "" };
}

/** Links for the {placeholders} in the /now prose that do not depend on the page. */
export function getNowProseLinks(t: Dictionary) {
	return {
		mayarin: projectLink("mayarin"),
		lanjut: projectLink("lanjut"),
		ayawe: projectLink("ayawe"),
		bookMayarin: {
			label: t.now.building.bookMayarin,
			href: MAYARIN_BOOKING,
		},
		sourceCode: {
			label: t.now.site.sourceCode,
			href: "https://github.com/rimzzlabs/website",
		},
	};
}
