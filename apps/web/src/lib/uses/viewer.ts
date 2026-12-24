import { isMotionReduced } from "@rimzzlabs/utils/motion";
import {
	Box3,
	MathUtils,
	Mesh,
	MeshStandardMaterial,
	type Object3D,
	PerspectiveCamera,
	PMREMGenerator,
	type Quaternion,
	Raycaster,
	Scene,
	Sphere,
	Vector2,
	Vector3,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { DESK_IDS, PC_PART_IDS } from "@/data/uses/ids";
import { createDeskZoom } from "./desk-zoom";
import { attachGestures } from "./gestures";
import {
	createGrip,
	createRestPose,
	HELD_LAYER,
	PART_LAYER,
	type Target,
	type ZoomStep,
} from "./grip";
import {
	createRenderer,
	loadModel,
	prepareMaterials,
	type Result,
} from "./model";
import {
	ANGLES,
	APART_ANGLE,
	BACK_ANGLE,
	OPEN_DOOR_ANGLE,
	STANDS,
	WIDTHS,
} from "./poses";
import { createStage } from "./stage";
import { createTeardown } from "./teardown";
import { attachWheelZoom } from "./wheel-zoom";

/** The desk, one item in the hand, or the PC in the hand with an optional part in front of it. */
export type View =
	| { name: "desk" }
	| { name: "item"; id: string }
	| { name: "pc"; part: string | null };

export interface PcState {
	doorOpen: boolean;
	backOpen: boolean;
	apart: boolean;
}

export interface ViewerOptions {
	container: HTMLElement;
	/** The part of the container that the title and the buttons leave free. The desk and held objects fit in it. */
	frame: HTMLElement;
	/** The 3D view with its buttons and specs. A trackpad pinch here zooms the 3D view, not the site. */
	zoomArea: HTMLElement;
	modelUrl: string;
	onChange: (view: View, pc: PcState) => void;
	/** Percent of the model file. Null when the server sends no size. */
	onProgress?: (percent: number | null) => void;
	/** Runs after each frame. Use project() here to place labels. */
	onFrame?: () => void;
	onTeardown?: (amount: number) => void;
	/** What a click would act on. Only the mouse hovers. */
	onHover?: (hover: Hover | null) => void;
}

export interface Hover {
	/** The id of an entry, or a panel of the PC that opens. */
	target: string;
	/** Pointer place in container pixels. */
	x: number;
	y: number;
}

export const DOOR_TARGET = "door";
export const BACK_TARGET = "back";

/** Screen bounds of a part, in container pixels. */
export interface ScreenBounds {
	x: number;
	top: number;
	bottom: number;
	visible: boolean;
}

export interface Viewer {
	setView: (view: View) => void;
	/** One level up: from a part to the PC, from the PC or an item to the desk. */
	goBack: () => void;
	setDoor: (open: boolean) => void;
	/** The steel panel on the cable side. */
	setBack: (open: boolean) => void;
	setApart: (apart: boolean) => void;
	setTeardown: (amount: number) => void;
	/** In full screen no page scrolls behind the desk, so a finger turns it in every direction. */
	setFullScreen: (full: boolean) => void;
	project: (id: string) => ScreenBounds | null;
	dispose: () => void;
}

type Hit =
	| { kind: "door" }
	| { kind: "back" }
	| { kind: "held" }
	| { kind: "entry"; view: View };

const DESK_EYE = new Vector3(-1.05, 0.86, 2.45);
const DESK_TARGET = new Vector3(0, -0.1, 0);
/** Below this container aspect ratio the camera moves back. */
const DESK_MIN_ASPECT = 1.15;
/** Free space around the desk. */
const DESK_ROOM = 1.19;
/** From this window width, the specs are beside the object. In CSS pixels. */
const SPECS_BESIDE_FROM = 1024;
const SPECS_WIDTH = 256;
const TEARDOWN_SECONDS = 2.4;
const DOOR_SECONDS = 0.9;
const BACK_SECONDS = 1.3;
/** These nodes have no entry of their own. */
const ALIASES: Record<string, string> = {
	pc_rear_fan: "pc_front_fans",
	pc_top_fans: "pc_front_fans",
};
const BEHIND_MESH = new Set(["pc_front_fans", "pc_top_fans", "pc_rear_fan"]);
/** This entry shows the whole PC, so no part comes to the front. */
const SHOWN_IN_PLACE = "pc_chassis";
const NEEDS_NO_CABLES = new Set(["pc_gpu", "pc_psu", "pc_motherboard"]);

function materialName(object: Object3D) {
	return object instanceof Mesh &&
		object.material instanceof MeshStandardMaterial
		? object.material.name
		: "";
}

function namesUpFrom(object: Object3D) {
	const names: string[] = [];
	for (let node: Object3D | null = object; node; node = node.parent)
		names.push(node.name);
	return names;
}

export async function createViewer(
	options: ViewerOptions,
): Promise<Result<Viewer>> {
	const { container, frame, modelUrl } = options;
	const model = await loadModel(modelUrl, options.onProgress);
	const created = createRenderer();
	if (!created.ok) return created;
	if (!model.ok) return model;
	const renderer = created.value;
	const root = model.value;
	const canvas = renderer.domElement;

	const scene = new Scene();
	const pmrem = new PMREMGenerator(renderer);
	scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
	scene.environmentIntensity = 0.45;
	pmrem.dispose();
	const stage = createStage(scene, renderer);
	prepareMaterials(root, renderer.capabilities.getMaxAnisotropy());
	scene.add(root);

	const found = root.getObjectByName("pc");
	if (!found)
		return { ok: false, error: new Error("The model has no 'pc' node") };
	const pc = found;
	const pcCords = root.getObjectByName("cords_pc");
	const webcamCord = root.getObjectByName("cords_webcam");
	/** The lead runs from the webcam, down the monitor, to the PC. */
	const webcamCordEnds = ["pc", "monitor", "webcam"].flatMap(
		(id) => root.getObjectByName(id) ?? [],
	);
	const teardown = createTeardown(pc);
	const camera = new PerspectiveCamera(32, 1, 0.01, 20);
	function getFreeAspect() {
		if (window.innerWidth < SPECS_BESIDE_FROM) return camera.aspect;
		return (frame.clientWidth - 2 * SPECS_WIDTH) / frame.clientHeight;
	}
	const grip = createGrip(camera, getFreeAspect);
	const restore = createRestPose(
		DESK_IDS.flatMap((id) => root.getObjectByName(id) ?? []),
	);
	const rotors: { object: Object3D; rest: Quaternion }[] = [];
	root.traverse((object) => {
		if (object.name.endsWith("_rotor"))
			rotors.push({ object, rest: object.quaternion.clone() });
	});

	// The camera only moves around the full desk. A held object turns by itself.
	const controls = new OrbitControls(camera, canvas);
	controls.enableDamping = true;
	controls.enablePan = false;
	controls.enableZoom = false;
	controls.maxPolarAngle = Math.PI * 0.53;
	controls.target.copy(DESK_TARGET);
	const deskZoom = createDeskZoom(camera, controls.target);

	let view: View = { name: "desk" };
	let isFullScreen = false;
	const pcState: PcState = { doorOpen: false, backOpen: false, apart: false };
	let amount = 0;
	let door = 0;
	let back = 0;
	/** The slider holds the parts where the visitor left them. */
	let scrubbing = false;
	let needsFrame = true;
	let onScreen = true;
	let last = performance.now();

	/** Bounds in the local space of an object. */
	function localBall(object: Object3D) {
		root.updateMatrixWorld(true);
		const ball = new Box3()
			.setFromObject(object, true)
			.getBoundingSphere(new Sphere());
		object.worldToLocal(ball.center);
		return ball;
	}

	function pcBallAt(pose: { amount: number; door: number; back: number }) {
		teardown.apply({ ...pose, hideCables: false });
		const ball = localBall(pc);
		teardown.apply({ amount: 0, door: 0, back: 0, hideCables: false });
		return ball;
	}

	const balls = new Map<string, Sphere>(
		[...DESK_IDS, ...PC_PART_IDS].flatMap((id) => {
			const object = root.getObjectByName(id);
			return object ? [[id, localBall(object)] as const] : [];
		}),
	);
	const closedBall = pcBallAt({ amount: 0, door: 0, back: 0 });
	const openBall = pcBallAt({ amount: 0, door: 1, back: 0 });
	const apartBall = pcBallAt({ amount: 1, door: 0, back: 0 });
	// The loose parts leave the corners of their bounds empty.
	apartBall.radius *= 0.82;

	/** The PC needs more room when its door is open or its parts are out. */
	function pcBall() {
		const ball = closedBall.clone();
		// The steel panel may leave the picture, because the cables matter more.
		ball.center
			.lerp(openBall.center, door * 0.5)
			.lerp(apartBall.center, amount);
		ball.radius = MathUtils.lerp(
			MathUtils.lerp(ball.radius, openBall.radius, door * 0.5),
			apartBall.radius,
			amount,
		);
		return ball;
	}

	const fits = new Map<string, number>(
		[...balls].map(([id, ball]) => {
			const object = root.getObjectByName(id);
			const size = object
				? new Box3().setFromObject(object, true).getSize(new Vector3())
				: new Vector3();
			const stand = STANDS[id];
			if (stand) size.applyQuaternion(stand);
			return [
				id,
				Math.max(0.88, (1.15 * Math.abs(size.y)) / 2 / ball.radius),
			] as const;
		}),
	);

	function targetFor(id: string): Target | null {
		const object = root.getObjectByName(id);
		const angle = ANGLES[id];
		const ball = balls.get(id);
		if (!object || !angle || !ball) return null;
		const layer = id.startsWith("pc_") ? PART_LAYER : HELD_LAYER;
		return {
			object,
			layer,
			angle,
			stand: STANDS[id],
			ball: id === "pc" ? pcBall : () => ball,
			fit: fits.get(id) ?? 1,
			wide: WIDTHS[id] ?? 1,
		};
	}

	function targetsFor(next: View) {
		if (next.name === "desk") return [];
		if (next.name === "item") return [targetFor(next.id)];
		const part =
			next.part && next.part !== SHOWN_IN_PLACE ? targetFor(next.part) : null;
		return [targetFor("pc"), part];
	}

	/** Put every object where the current animations want it. */
	function pose() {
		restore();
		const part = view.name === "pc" ? view.part : null;
		teardown.apply({
			amount,
			door,
			back,
			hideCables: part !== null && NEEDS_NO_CABLES.has(part),
		});
		// Unplug first: the leads vanish as soon as the PC leaves the desk.
		if (pcCords) pcCords.visible = grip.amountOf(pc) < 0.02;
		if (webcamCord)
			webcamCord.visible = webcamCordEnds.every(
				(end) => grip.amountOf(end) < 0.02,
			);
		grip.pose();
	}

	function announce() {
		options.onChange(view, { ...pcState });
		// The object under the mouse moves away, so its name must not stay.
		options.onHover?.(null);
	}

	function setView(next: View) {
		view = next;
		if (next.name !== "pc")
			pcState.doorOpen = pcState.backOpen = pcState.apart = false;
		if (next.name === "pc" && next.part === SHOWN_IN_PLACE)
			pcState.apart = false;
		if (!pcState.apart) scrubbing = false;
		grip.hold(targetsFor(next).filter((target) => target !== null));
		controls.enabled = next.name === "desk";
		updateTouchAction();
		needsFrame = true;
		announce();
	}

	/** On the desk in the page, vertical swipes scroll the page. */
	function updateTouchAction() {
		canvas.style.touchAction =
			view.name === "desk" && !isFullScreen ? "pan-y" : "none";
	}

	function setFullScreen(full: boolean) {
		isFullScreen = full;
		updateTouchAction();
	}

	function goBack() {
		if (view.name === "desk") {
			deskZoom.reset();
			return;
		}
		setView(
			view.name === "pc" && view.part
				? { name: "pc", part: null }
				: { name: "desk" },
		);
	}

	function setDoor(open: boolean) {
		pcState.doorOpen = open;
		if (open) grip.turnTo(pc, OPEN_DOOR_ANGLE);
		needsFrame = true;
		announce();
	}

	function setBack(open: boolean) {
		pcState.backOpen = open;
		if (open) {
			pcState.doorOpen = false;
			grip.turnTo(pc, BACK_ANGLE);
		}
		needsFrame = true;
		announce();
	}

	function setApart(apart: boolean) {
		pcState.apart = apart;
		if (apart) pcState.backOpen = false;
		scrubbing = false;
		grip.turnTo(pc, apart ? APART_ANGLE : OPEN_DOOR_ANGLE);
		needsFrame = true;
		announce();
	}

	function setTeardown(value: number) {
		amount = MathUtils.clamp(value, 0, 1);
		scrubbing = true;
		needsFrame = true;
	}

	function resize() {
		const { clientWidth, clientHeight } = container;
		if (clientWidth === 0 || frame.clientHeight === 0) return;
		renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
		renderer.setSize(clientWidth, clientHeight);
		// The camera is made for the frame, and the canvas shows more above and below it.
		camera.aspect = clientWidth / frame.clientHeight;
		camera.setViewOffset(
			clientWidth,
			frame.clientHeight,
			0,
			-frame.offsetTop,
			clientWidth,
			clientHeight,
		);
		camera.position
			.copy(DESK_EYE)
			.sub(DESK_TARGET)
			.multiplyScalar(Math.max(DESK_ROOM, DESK_MIN_ASPECT / camera.aspect))
			.add(DESK_TARGET);
		controls.target.copy(DESK_TARGET);
		controls.update();
		deskZoom.setHome();
		needsFrame = true;
	}

	function advancePc(dt: number) {
		let moving = false;
		const doorGoal = pcState.doorOpen ? 1 : 0;
		if (door !== doorGoal) {
			door += MathUtils.clamp(
				doorGoal - door,
				-dt / DOOR_SECONDS,
				dt / DOOR_SECONDS,
			);
			moving = true;
		}
		const backGoal = pcState.backOpen ? 1 : 0;
		if (back !== backGoal) {
			const pace = view.name === "pc" ? 1 : 2;
			back += MathUtils.clamp(
				backGoal - back,
				(-dt / BACK_SECONDS) * pace,
				dt / BACK_SECONDS,
			);
			moving = true;
		}
		const goal = pcState.apart ? 1 : 0;
		if (!scrubbing && amount !== goal) {
			// Parts must be back inside before the PC reaches the desk.
			const pace = view.name === "pc" ? 1 : 4;
			amount += MathUtils.clamp(
				goal - amount,
				(-dt / TEARDOWN_SECONDS) * 1.6 * pace,
				dt / TEARDOWN_SECONDS,
			);
			options.onTeardown?.(amount);
			moving = true;
		}
		return moving;
	}

	function advanceFans(dt: number) {
		// Loose fans stand still with their logos upright.
		if (
			amount > 0.05 ||
			(view.name === "pc" && view.part !== null && view.part !== SHOWN_IN_PLACE)
		) {
			for (const rotor of rotors) rotor.object.quaternion.copy(rotor.rest);
			return false;
		}
		if (isMotionReduced()) return false;
		for (const rotor of rotors) rotor.object.rotateY(-dt * 9);
		return true;
	}

	/** Advance every animation by dt seconds. Returns true while something still moves. */
	function advance(dt: number) {
		const instant = isMotionReduced();
		const pcMoves = advancePc(instant ? 10 : dt);
		const gripMoves = grip.advance(dt, instant);
		return [pcMoves, gripMoves, advanceFans(dt)].includes(true);
	}

	function tick(now: number) {
		const dt = Math.min(0.05, (now - last) / 1000);
		last = now;
		if (!onScreen) return;
		const moving = advance(dt);
		const zooming = deskZoom.advance(dt);
		const orbiting = controls.enabled && controls.update();
		if (!moving && !zooming && !orbiting && !needsFrame) return;
		needsFrame = false;
		options.zoomArea.toggleAttribute("data-zoomed", isZoomed());
		// The page shows its title only on the full desk, because the view is behind it.
		options.zoomArea.toggleAttribute(
			"data-busy",
			view.name !== "desk" || deskZoom.isZoomed(),
		);
		pose();
		stage.render(camera, grip.levels());
		options.onFrame?.();
	}

	const raycaster = new Raycaster();

	function hitsOn(layer: number, event: PointerEvent) {
		const rect = canvas.getBoundingClientRect();
		const point = new Vector2(
			((event.clientX - rect.left) / rect.width) * 2 - 1,
			1 - ((event.clientY - rect.top) / rect.height) * 2,
		);
		raycaster.layers.set(layer);
		raycaster.setFromCamera(point, camera);
		return raycaster.intersectObject(root, true).map((entry) => ({
			names: namesUpFrom(entry.object),
			material: materialName(entry.object),
		}));
	}

	/** What the pointer touches on the PC in the hand. */
	function pickPc(event: PointerEvent): Hit | null {
		const hits = hitsOn(HELD_LAYER, event);
		const [first] = hits;
		if (!first) return null;
		const inReach =
			!pcState.apart &&
			view.name === "pc" &&
			(view.part === null || view.part === SHOWN_IN_PLACE);
		if (inReach && first.names.includes("pc_glass")) return { kind: "door" };
		if (inReach && first.names.includes("pc_side_panel"))
			return { kind: "back" };
		// The cables have no entry, so a click goes to the part behind them.
		const solid = hits.filter(
			(hit) =>
				!hit.names.includes("pc_glass") && !hit.names.includes("pc_cables"),
		);
		const front = solid.find((hit) => hit.material !== "CaseMesh");
		// The fans show through the perforated steel, so a click there means the fan.
		const seenThrough =
			solid[0]?.material === "CaseMesh" &&
			front?.names.some((name) => BEHIND_MESH.has(name));
		const names = (seenThrough ? front : solid[0])?.names ?? [];
		if (names.length === 0) return null;
		const part = names
			.map((name) => ALIASES[name] ?? name)
			.find((name) => PC_PART_IDS.some((id) => id === name));
		return { kind: "entry", view: { name: "pc", part: part ?? "pc_chassis" } };
	}

	function pickDesk(event: PointerEvent): Hit | null {
		const names = hitsOn(0, event).at(0)?.names ?? [];
		const id = names.find((name) => DESK_IDS.some((item) => item === name));
		if (!id) return null;
		return {
			kind: "entry",
			view: id === "pc" ? { name: "pc", part: null } : { name: "item", id },
		};
	}

	function pick(event: PointerEvent): Hit | null {
		if (view.name === "desk") return pickDesk(event);
		if (view.name === "item")
			return hitsOn(HELD_LAYER, event).length > 0
				? { kind: "held" }
				: pickDesk(event);
		if (view.part && hitsOn(PART_LAYER, event).length > 0)
			return { kind: "held" };
		return pickPc(event);
	}

	function onTap(event: PointerEvent) {
		const hit = pick(event);
		if (hit?.kind === "door") setDoor(!pcState.doorOpen);
		if (hit?.kind === "back") setBack(!pcState.backOpen);
		if (hit?.kind === "entry") setView(hit.view);
	}

	function targetOf(hit: Hit | null) {
		if (hit?.kind === "door") return DOOR_TARGET;
		if (hit?.kind === "back") return BACK_TARGET;
		if (hit?.kind !== "entry") return null;
		if (hit.view.name === "item") return hit.view.id;
		return hit.view.name === "pc" ? (hit.view.part ?? "pc") : null;
	}

	function onHover(event: PointerEvent | null) {
		const target = event && targetOf(pick(event));
		canvas.style.cursor = target ? "pointer" : "grab";
		if (!event || !target) {
			options.onHover?.(null);
			return;
		}
		const rect = canvas.getBoundingClientRect();
		options.onHover?.({
			target,
			x: event.clientX - rect.left,
			y: event.clientY - rect.top,
		});
	}

	const box = new Box3();
	const corner = new Vector3();
	function project(id: string): ScreenBounds | null {
		const object = root.getObjectByName(id);
		if (!object) return null;
		box.setFromObject(object);
		const corners = Array.from({ length: 8 }, (_, i) => {
			corner
				.set(
					i & 1 ? box.max.x : box.min.x,
					i & 2 ? box.max.y : box.min.y,
					i & 4 ? box.max.z : box.min.z,
				)
				.project(camera);
			return { x: corner.x, y: corner.y, z: corner.z };
		});
		const xs = corners.map((point) => point.x);
		const ys = corners.map((point) => point.y);
		const x = (Math.min(...xs) + Math.max(...xs)) / 2;
		const { clientWidth, clientHeight } = container;
		return {
			x: (x * 0.5 + 0.5) * clientWidth,
			top: (0.5 - Math.max(...ys) * 0.5) * clientHeight,
			bottom: (0.5 - Math.min(...ys) * 0.5) * clientHeight,
			visible: corners.every((point) => point.z < 1) && Math.abs(x) < 1,
		};
	}

	function zoomAt(step: ZoomStep) {
		if (view.name === "desk") deskZoom.zoomAt(step);
		else grip.zoomAt(step);
		needsFrame = true;
	}

	const gestures = attachGestures(canvas, {
		frame,
		isHolding: () => view.name !== "desk",
		onSpin: (dx, dy) => {
			grip.spin(dx, dy);
			needsFrame = true;
		},
		onFling: grip.fling,
		onZoom: zoomAt,
		// OrbitControls keeps the first finger, so it would turn the desk during a pinch.
		onPinch: (active) => {
			controls.enableRotate = !active;
		},
		onTap,
		onHover,
		onBack: goBack,
	});
	function isZoomed() {
		return view.name === "desk" ? deskZoom.isZoomed() : grip.isZoomed();
	}

	const detachWheelZoom = attachWheelZoom({
		area: options.zoomArea,
		view: container,
		frame,
		isZoomed,
		isTouching: gestures.isTouching,
		onZoom: zoomAt,
	});
	container.append(canvas);
	const resizeObserver = new ResizeObserver(resize);
	resizeObserver.observe(container);
	const visibility = new IntersectionObserver((entries) => {
		onScreen = entries.some((entry) => entry.isIntersecting);
		needsFrame = true;
	});
	visibility.observe(container);
	// The theme and motion settings of the site are attributes on <html>.
	const settings = new MutationObserver(() => {
		needsFrame = true;
	});
	settings.observe(document.documentElement, {
		attributes: true,
		attributeFilter: ["class", "data-motion"],
	});
	resize();
	setView(view);
	renderer.setAnimationLoop(tick);

	function dispose() {
		renderer.setAnimationLoop(null);
		resizeObserver.disconnect();
		visibility.disconnect();
		settings.disconnect();
		controls.dispose();
		root.traverse((object) => {
			if (!(object instanceof Mesh)) return;
			object.geometry.dispose();
			if (object.material instanceof MeshStandardMaterial) {
				object.material.map?.dispose();
				object.material.emissiveMap?.dispose();
				object.material.dispose();
			}
		});
		detachWheelZoom();
		stage.dispose();
		renderer.dispose();
		canvas.remove();
	}

	return {
		ok: true,
		value: {
			setView,
			goBack,
			setDoor,
			setBack,
			setApart,
			setTeardown,
			setFullScreen,
			project,
			dispose,
		},
	};
}
