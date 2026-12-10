import type { Dictionary } from "@rimzzlabs/i18n/en";
import { HomeContactDialog } from "@/components/home/home-contact/home-contact-dialog";
import { HomeContactDrawer } from "@/components/home/home-contact/home-contact-drawer";
import { useMediaQuery } from "@/lib/hooks/use-media-query";

interface HomeContactMessageProps {
	copy: Dictionary["contact"];
	variant?: "default" | "outline";
}

export function HomeContactMessage(props: HomeContactMessageProps) {
	const desktop = useMediaQuery("(min-width: 48rem)");

	if (desktop)
		return <HomeContactDialog copy={props.copy} variant={props.variant} />;
	return <HomeContactDrawer copy={props.copy} variant={props.variant} />;
}
