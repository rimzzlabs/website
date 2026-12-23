import {
	DesktopIcon,
	HouseIcon,
	type Icon,
	NotebookIcon,
	PulseIcon,
	SignatureIcon,
	UserIcon,
} from "@phosphor-icons/react";
import type { Dictionary, Locale } from "@rimzzlabs/i18n";
import { cn } from "cn";
import { NavigationBarSettings } from "@/components/layouts/navigation-bar-settings";
import { NavigationBarTheme } from "@/components/layouts/navigation-bar-theme";
import {
	isCurrentLink,
	type NavigationLink,
	type NavigationLinkId,
} from "@/components/layouts/navigation-links";
import { buttonVariants } from "@/components/ui/button";
import { useHideOnScroll } from "@/lib/hooks/use-hide-on-scroll";
import { Separator } from "../ui/separator";

const LINK_ICONS: Record<NavigationLinkId, Icon> = {
	home: HouseIcon,
	about: UserIcon,
	notes: NotebookIcon,
	now: PulseIcon,
	uses: DesktopIcon,
	guestbook: SignatureIcon,
};

interface NavigationBarMobileProps {
	copy: Dictionary["nav"];
	locale: Locale;
	links: ReadonlyArray<NavigationLink>;
	pathname: string;
}

export function NavigationBarMobile(props: NavigationBarMobileProps) {
	const hidden = useHideOnScroll();

	return (
		<header
			data-hidden={hidden}
			className="dark fixed inset-x-2.5 text-popover-foreground bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-50 rounded-[calc(var(--radius-md)+0.375rem+1px)] border border-foreground/10 bg-popover/70 shadow-md before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:rounded-[inherit] before:backdrop-blur-2xl before:backdrop-saturate-150 transition-[translate,opacity] duration-300 ease-out data-[hidden=true]:pointer-events-none data-[hidden=true]:translate-y-[calc(100%+0.5rem+env(safe-area-inset-bottom))] data-[hidden=true]:opacity-0 has-focus-visible:pointer-events-auto has-focus-visible:translate-y-0 has-focus-visible:opacity-100 has-aria-expanded:pointer-events-auto has-aria-expanded:translate-y-0 has-aria-expanded:opacity-100 md:hidden"
		>
			<div className="flex h-12 items-center px-1.5">
				<nav
					aria-label={props.copy.main}
					className="flex min-w-0 items-center gap-1 pr-2 text-muted-foreground max-[374px]:gap-0"
				>
					{props.links.map((link) => {
						const LinkIcon = LINK_ICONS[link.id];
						const current = isCurrentLink(link.href, props.pathname);
						return (
							<a
								key={link.id}
								href={link.href}
								aria-current={current ? "page" : undefined}
								className={cn(
									buttonVariants({ variant: "ghost", size: "icon" }),
									// Six links do not fit at full width on the smallest phones.
									"min-w-0 shrink aria-[current=page]:text-foreground",
								)}
							>
								<LinkIcon aria-hidden="true" className="size-5" />
								<span className="sr-only">{link.label}</span>
							</a>
						);
					})}
				</nav>

				<Separator
					orientation="vertical"
					className="ml-auto shrink-0 bg-foreground/10"
				/>

				<div className="inline-flex shrink-0 items-center gap-1 pl-2">
					<NavigationBarTheme copy={props.copy} />
					<NavigationBarSettings
						copy={props.copy}
						locale={props.locale}
						side="top"
					/>
				</div>
			</div>
		</header>
	);
}
