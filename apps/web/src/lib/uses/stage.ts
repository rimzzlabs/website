import {
	DirectionalLight,
	HemisphereLight,
	Mesh,
	MeshBasicMaterial,
	OrthographicCamera,
	type PerspectiveCamera,
	PlaneGeometry,
	type Quaternion,
	Scene,
	ShadowMaterial,
	type Sphere,
	SRGBColorSpace,
	Vector3,
	type WebGLRenderer,
} from "three";
import { HELD_LAYER, PART_LAYER } from "./grip";

const KEY_DIRECTION = new Vector3(-1.6, 2.4, 1.7).normalize();
const RIM_DIRECTION = new Vector3(1.4, 1.5, -1.8).normalize();
// Held objects are lit from the camera side, wherever the camera is.
const HAND_KEY = new Vector3(-0.5, 0.72, 0.62).normalize();
const HAND_RIM = new Vector3(0.55, 0.5, -0.8).normalize();
const WIDE_SHADOW = 1.25;
/** How much the page colour covers what is behind each level. The PC stays readable behind a part. */
const DIM: Record<number, number> = { [HELD_LAYER]: 0.86, [PART_LAYER]: 0.72 };

export interface Level {
	layer: number;
	/** 0 to 1 while the object comes closer. */
	strength: number;
	ball: Sphere;
}

/** Lights, floor, and the render passes: the desk first, then each held object on top of a veil. */
export function createStage(scene: Scene, renderer: WebGLRenderer) {
	const key = new DirectionalLight("#fff1df", 1.9);
	key.castShadow = true;
	key.shadow.mapSize.set(2048, 2048);
	key.shadow.bias = -0.0003;
	key.shadow.radius = 5;
	const rim = new DirectionalLight("#f1f4ff", 0.7);
	// Soft fill from the camera side, only for held objects. A hemisphere light makes no hotspots on glass.
	const fill = new HemisphereLight("#ffffff", "#55565a", 0.7);
	fill.layers.set(HELD_LAYER);
	for (const light of [key, rim, fill]) light.layers.enable(PART_LAYER);
	for (const light of [key, rim]) light.layers.enable(HELD_LAYER);

	const floor = new Mesh(
		new PlaneGeometry(6, 6),
		new ShadowMaterial({ opacity: 0.22 }),
	);
	floor.rotation.x = -Math.PI / 2;
	floor.position.y = -0.753;
	floor.receiveShadow = true;
	scene.add(key, key.target, rim, fill, floor);

	const veil = new Mesh(
		new PlaneGeometry(2, 2),
		new MeshBasicMaterial({
			transparent: true,
			depthTest: false,
			depthWrite: false,
			toneMapped: false,
		}),
	);
	const veilScene = new Scene();
	veilScene.add(veil);
	const veilCamera = new OrthographicCamera(-1, 1, 1, -1, -1, 1);
	const swatch = document
		.createElement("canvas")
		.getContext("2d", { willReadFrequently: true });

	/** The theme uses oklch(), which three.js cannot parse. A canvas turns any CSS color into RGB. */
	function readPageColor() {
		if (!swatch) return;
		swatch.fillStyle = getComputedStyle(document.body).backgroundColor;
		swatch.fillRect(0, 0, 1, 1);
		const [r = 0, g = 0, b = 0] = swatch.getImageData(0, 0, 1, 1).data;
		veil.material.color.setRGB(r / 255, g / 255, b / 255, SRGBColorSpace);
	}
	readPageColor();
	renderer.autoClear = false;

	/** A small shadow frustum gives a small object a sharp shadow. */
	function aimShadow(center: Vector3, half: number) {
		key.target.position.copy(center);
		key.position.multiplyScalar(3.3).add(center);
		const { camera } = key.shadow;
		camera.left = camera.bottom = -half;
		camera.right = camera.top = half;
		camera.near = 0.5;
		camera.far = 6;
		camera.updateProjectionMatrix();
		key.shadow.normalBias = 0.0032 * half;
	}

	function aimAtDesk() {
		key.position.copy(KEY_DIRECTION);
		rim.position.copy(RIM_DIRECTION);
		aimShadow(new Vector3(0, 0, 0), WIDE_SHADOW);
	}

	function aimAtHand(ball: Sphere, view: Quaternion) {
		key.position.copy(HAND_KEY).applyQuaternion(view);
		rim.position.copy(HAND_RIM).applyQuaternion(view);
		fill.position.set(0, 0.35, 1).applyQuaternion(view);
		aimShadow(ball.center, ball.radius * 1.15);
	}

	function render(camera: PerspectiveCamera, levels: readonly Level[]) {
		renderer.clear();
		aimAtDesk();
		camera.layers.set(0);
		renderer.render(scene, camera);
		if (levels.length === 0) return;
		for (const level of levels) {
			veil.material.opacity = (DIM[level.layer] ?? 0) * level.strength;
			renderer.render(veilScene, veilCamera);
			renderer.clearDepth();
			aimAtHand(level.ball, camera.quaternion);
			camera.layers.set(level.layer);
			renderer.render(scene, camera);
		}
		camera.layers.set(0);
	}

	function dispose() {
		veil.geometry.dispose();
		veil.material.dispose();
		floor.geometry.dispose();
		floor.material.dispose();
		key.shadow.dispose();
	}

	return { render, readPageColor, dispose };
}
