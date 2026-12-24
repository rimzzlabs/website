import {
	CustomBlending,
	DirectionalLight,
	HemisphereLight,
	Mesh,
	MeshBasicMaterial,
	OneMinusSrcAlphaFactor,
	OrthographicCamera,
	type PerspectiveCamera,
	PlaneGeometry,
	type Quaternion,
	Scene,
	ShadowMaterial,
	type Sphere,
	Vector3,
	type WebGLRenderer,
	ZeroFactor,
} from "three";
import { HELD_LAYER, PART_LAYER } from "./grip";

const KEY_DIRECTION = new Vector3(-1.6, 2.4, 1.7).normalize();
const RIM_DIRECTION = new Vector3(1.4, 1.5, -1.8).normalize();
// Held objects are lit from the camera side, wherever the camera is.
const HAND_KEY = new Vector3(-0.5, 0.72, 0.62).normalize();
const HAND_RIM = new Vector3(0.55, 0.5, -0.8).normalize();
const WIDE_SHADOW = 1.25;
/** Nothing on the desk comes this close to the camera, in metres. */
const DESK_NEAR = 0.1;
const HELD_NEAR_MIN = 0.005;
/** How far the things behind each level fade out. The PC stays readable behind a part. */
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

	// The veil only scales down what is on the canvas, alpha included, so the page shows through.
	const veil = new Mesh(
		new PlaneGeometry(2, 2),
		new MeshBasicMaterial({
			transparent: true,
			blending: CustomBlending,
			blendSrc: ZeroFactor,
			blendDst: OneMinusSrcAlphaFactor,
			depthTest: false,
			depthWrite: false,
			toneMapped: false,
		}),
	);
	const veilScene = new Scene();
	veilScene.add(veil);
	const veilCamera = new OrthographicCamera(-1, 1, 1, -1, -1, 1);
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

	/**
	 * The depth buffer is most exact when the near plane is far from the camera.
	 * Too close, thin layers flicker: a screen is only 0.06 mm above its glass.
	 */
	function setNear(camera: PerspectiveCamera, near: number) {
		camera.near = near;
		camera.updateProjectionMatrix();
	}

	function nearOf(camera: PerspectiveCamera, ball: Sphere) {
		// Measured along the view, because a zoomed object can be far from the middle.
		const depth = ball.center
			.clone()
			.sub(camera.position)
			.dot(camera.getWorldDirection(new Vector3()));
		const gap = depth - ball.radius;
		return Math.max(HELD_NEAR_MIN, gap * 0.5);
	}

	function render(camera: PerspectiveCamera, levels: readonly Level[]) {
		renderer.clear();
		setNear(camera, DESK_NEAR);
		aimAtDesk();
		camera.layers.set(0);
		renderer.render(scene, camera);
		if (levels.length === 0) return;
		for (const level of levels) {
			veil.material.opacity = (DIM[level.layer] ?? 0) * level.strength;
			renderer.render(veilScene, veilCamera);
			renderer.clearDepth();
			aimAtHand(level.ball, camera.quaternion);
			setNear(camera, nearOf(camera, level.ball));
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

	return { render, dispose };
}
