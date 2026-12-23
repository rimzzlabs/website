import { type RefObject, useEffect, useRef, useState } from "react";
import modelUrl from "@/assets/uses/uses-desk.glb?url";
import type { PcState, View, Viewer } from "@/lib/uses/viewer";

type Load =
	/** The browser saves data, so the visitor starts the download. */
	| { status: "waiting" }
	| { status: "loading"; percent: number | null }
	| { status: "ready" }
	| { status: "error" };

interface Options {
	stageRef: RefObject<HTMLElement | null>;
	onFrame: (viewer: Viewer, view: View) => void;
	onTeardown: (amount: number) => void;
}

const CLOSED_PC: PcState = { doorOpen: false, backOpen: false, apart: false };

function isDataSaverOn() {
	if (!("connection" in navigator)) return false;
	const connection = navigator.connection;
	if (typeof connection !== "object" || connection === null) return false;
	return "saveData" in connection && connection.saveData === true;
}

/** Loads the 3D viewer and keeps React in step with it. The panel also works without the viewer. */
export function useDeskViewer(options: Options) {
	const { stageRef } = options;
	const [load, setLoad] = useState<Load>({
		status: "loading",
		percent: null,
	});
	const [started, setStarted] = useState(false);
	const [view, setView] = useState<View>({ name: "desk" });
	const [pc, setPc] = useState<PcState>(CLOSED_PC);
	const viewerRef = useRef<Viewer | null>(null);
	const viewRef = useRef<View>(view);
	const optionsRef = useRef(options);

	useEffect(() => {
		optionsRef.current = options;
	});

	useEffect(() => {
		if (isDataSaverOn()) setLoad({ status: "waiting" });
		else setStarted(true);
	}, []);

	useEffect(() => {
		const container = stageRef.current;
		if (!started || !container) return;
		let cancelled = false;

		async function start(target: HTMLElement) {
			setLoad({ status: "loading", percent: null });
			const { createViewer } = await import("@/lib/uses/viewer");
			// The viewer reports its own first view. Keep what the visitor picked during the load.
			let synced = false;
			const result = await createViewer({
				container: target,
				modelUrl,
				onChange: (next, state) => {
					if (cancelled || !synced) return;
					viewRef.current = next;
					setView(next);
					setPc(state);
				},
				onProgress: (percent) => {
					if (!cancelled) setLoad({ status: "loading", percent });
				},
				onFrame: () => {
					const viewer = viewerRef.current;
					if (viewer) optionsRef.current.onFrame(viewer, viewRef.current);
				},
				onTeardown: (amount) => optionsRef.current.onTeardown(amount),
			});
			if (cancelled) {
				if (result.ok) result.value.dispose();
				return;
			}
			if (!result.ok) {
				setLoad({ status: "error" });
				return;
			}
			synced = true;
			viewerRef.current = result.value;
			result.value.setView(viewRef.current);
			setLoad({ status: "ready" });
		}

		start(container).catch(() => {
			if (!cancelled) setLoad({ status: "error" });
		});

		return () => {
			cancelled = true;
			viewerRef.current?.dispose();
			viewerRef.current = null;
		};
	}, [started, stageRef]);

	function go(next: View) {
		if (viewerRef.current) {
			viewerRef.current.setView(next);
			return;
		}
		viewRef.current = next;
		setView(next);
	}

	function goBack() {
		const current = viewRef.current;
		if (current.name === "desk") return;
		const inPart = current.name === "pc" && current.part !== null;
		go(inPart ? { name: "pc", part: null } : { name: "desk" });
	}

	return {
		load,
		view,
		pc,
		go,
		goBack,
		start: () => setStarted(true),
		setDoor: (open: boolean) => viewerRef.current?.setDoor(open),
		setBack: (open: boolean) => viewerRef.current?.setBack(open),
		setApart: (apart: boolean) => viewerRef.current?.setApart(apart),
		setTeardown: (amount: number) => viewerRef.current?.setTeardown(amount),
	};
}

export type DeskViewer = ReturnType<typeof useDeskViewer>;
