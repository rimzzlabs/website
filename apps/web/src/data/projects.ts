export const MAYARIN_BOOKING =
	"https://calendly.com/ryzxkzky/30min?hide_event_type_details=1&hide_gdpr_banner=1&utm_source=rimzzlabs.com";

export const PROJECTS = [
	{
		key: "mayarin",
		name: "Mayarin",
		href: "https://mayarin.xyz",
		booking: MAYARIN_BOOKING,
	},
	{ key: "lanjut", name: "Lanjut", href: "https://lanjut.org" },
	{ key: "ayawe", name: "Ayawe", href: "https://ayawe.rimzzlabs.com" },
] as const;

export const PROJECT_NOTES: Partial<
	Record<(typeof PROJECTS)[number]["key"], string>
> = {
	mayarin: "/notes/my-first-trip-abroad-was-a-hackathon-at-ntu",
	lanjut: "/notes/introducing-lanjut",
};
