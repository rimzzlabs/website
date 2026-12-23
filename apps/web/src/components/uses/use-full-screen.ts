import { type RefObject, useEffect, useState } from "react";

/** Everything outside the element, so the keyboard and screen readers stay inside it. */
function elementsAround(element: Element) {
	const around: Element[] = [];
	let node = element;
	while (node !== document.body && node.parentElement) {
		const parent = node.parentElement;
		for (const sibling of parent.children)
			if (sibling !== node && !sibling.hasAttribute("inert"))
				around.push(sibling);
		node = parent;
	}
	return around;
}

/**
 * Lets an element cover the page and stops the page from scrolling.
 * The Fullscreen API of the browser is not used, because Safari on the iPhone allows it only for videos.
 */
export function useFullScreen(elementRef: RefObject<HTMLElement | null>) {
	const [isFull, setIsFull] = useState(false);

	useEffect(() => {
		const element = elementRef.current;
		if (!isFull || !element) return;
		const around = elementsAround(element);
		const { style } = document.documentElement;
		const overflow = style.overflow;
		for (const other of around) other.setAttribute("inert", "");
		style.overflow = "hidden";
		return () => {
			for (const other of around) other.removeAttribute("inert");
			style.overflow = overflow;
		};
	}, [isFull, elementRef]);

	return [isFull, setIsFull] as const;
}
