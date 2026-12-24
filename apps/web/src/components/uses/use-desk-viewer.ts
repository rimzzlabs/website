import { type RefObject, useEffect, useRef, useState } from "react";
import modelUrl from "@/assets/uses/uses-desk.glb?url";
import type { Hover, PcState, View, Viewer } from "@/lib/uses/viewer";

type Load =
	/** The browser saves data, so the visitor starts the download. */
	| { status: "waiting" }
	| { status: "loading"; percent: number | null }
	| { status: "ready" }
	| { status: "error" };

interface Options {
	stageRef: RefObject<HTMLElement | null>;
	/** The free part of the stage, inside it. */
	frameRef: RefObject<HTMLElement | null>;
	onFrame: (viewer: Viewer, view: View) => void;
	onTeardown: (amount: number) => void;
	onHover: (hover: Hover | null) => void;
}

const CLOSED_PC: PcState = { doorOpen: false, backOpen: false, apart: false };

function isDataSaverOn() {
	if (!("connection" in navigator)) return false;
	const connection = navigator.connection;
	if (typeof connection !== "object" || connection === null) return false;
	return "saveData" in connection && connection.saveData === true;
}

/** Loads the 3D viewer and keeps React in step with it. */
export function useDeskViewer(options: Options) {
	const { stageRef, frameRef } = options;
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
		const frame = frameRef.current;
		if (!started || !container || !frame) return;
		let cancelled = false;

		async function start(target: HTMLElement, frame: HTMLElement) {
			setLoad({ status: "loading", percent: null });
			const { createViewer } = await import("@/lib/uses/viewer");
			const result = await createViewer({
				container: target,
				frame,
				zoomArea: target.parentElement ?? target,
				modelUrl,
				onChange: (next, state) => {
					if (cancelled) return;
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
				onHover: (hover) => optionsRef.current.onHover(hover),
			});
			if (cancelled) {
				if (result.ok) result.value.dispose();
				return;
			}
			if (!result.ok) {
				setLoad({ status: "error" });
				return;
			}
			viewerRef.current = result.value;
			setLoad({ status: "ready" });
		}

		start(container, frame).catch(() => {
			if (!cancelled) setLoad({ status: "error" });
		});

		return () => {
			cancelled = true;
			viewerRef.current?.dispose();
			viewerRef.current = null;
		};
	}, [started, stageRef, frameRef]);

	return {
		load,
		view,
		pc,
		go: (next: View) => viewerRef.current?.setView(next),
		goBack: () => viewerRef.current?.goBack(),
		start: () => setStarted(true),
		setDoor: (open: boolean) => viewerRef.current?.setDoor(open),
		setBack: (open: boolean) => viewerRef.current?.setBack(open),
		setApart: (apart: boolean) => viewerRef.current?.setApart(apart),
		setFullScreen: (full: boolean) => viewerRef.current?.setFullScreen(full),
		setTeardown: (amount: number) => viewerRef.current?.setTeardown(amount),
	};
}

export type DeskViewer = ReturnType<typeof useDeskViewer>;
