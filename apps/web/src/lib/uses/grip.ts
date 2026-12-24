import {
	MathUtils,
	Matrix4,
	Mesh,
	type Object3D,
	type PerspectiveCamera,
	Quaternion,
	type Sphere,
	Vector2,
	Vector3,
} from "three";

/** An item or the PC in the hand. Drawn on top of the dimmed desk. */
export const HELD_LAYER = 1;
/** One PC part in the hand. Drawn on top of the dimmed PC. */
export const PART_LAYER = 3;
const HIDDEN_LAYER = 2;

const LIFT_SECONDS = 0.75;
const RADIANS_PER_PIXEL = 0.0075;
const MAX_YAW_SPEED = 10;
/** A swipe is mostly sideways, so a small slant must not tip the object over. */
const MAX_PITCH_SPEED = 2.5;
const ZOOM_MIN = 0.32;
const ZOOM_MAX = 1.5;
const X_AXIS = new Vector3(1, 0, 0);
const Y_AXIS = new Vector3(0, 1, 0);

type Direction = readonly [number, number, number];

export interface Target {
	object: Object3D;
	layer: number;
	/** Direction from the object toward the eye at the start. */
	angle: Direction;
	/** Turns the object upright first, for example a phone that lies on the desk. */
	stand?: Quaternion;
	/** Bounds in the local space of the object. */
	ball: () => Sphere;
	/** Distance factor. Tall objects need more than wide ones. */
	fit: number;
	/** Largest width while the object spins, as a part of the ball. */
	wide: number;
}

interface Grip extends Target {
	/** 0 is in its place, 1 is in the hand. */
	amount: number;
	goal: number;
	yaw: number;
	pitch: number;
	yawSpeed: number;
	pitchSpeed: number;
	turn: { yaw: number; pitch: number } | null;
	zoom: number;
	zoomGoal: number;
	pan: Vector2;
	panGoal: Vector2;
}

export interface ZoomStep {
	factor: number;
	/** Do not make the object smaller than its normal size. */
	stopAtNormal?: boolean;
	/** Pointer place in the frame, from -1 to 1. Outside the frame it is larger. */
	x: number;
	y: number;
	/** How far two fingers moved together, in the same units. The object follows them. */
	moveX?: number;
	moveY?: number;
}

function isContactShadow(object: Object3D) {
	return (
		object instanceof Mesh &&
		!Array.isArray(object.material) &&
		object.material.name === "Contact"
	);
}

/** The soft shadow under an item belongs to the desk, so it is not drawn while the item is away. */
function setLayer(object: Object3D, layer: number) {
	object.traverse((child) =>
		child.layers.set(
			layer !== 0 && isContactShadow(child) ? HIDDEN_LAYER : layer,
		),
	);
}

function ease(t: number) {
	return t * t * (3 - 2 * t);
}

function anglesOf(direction: Direction) {
	const [x, y, z] = direction;
	return { yaw: -Math.atan2(x, z), pitch: Math.asin(y / Math.hypot(x, y, z)) };
}

function createGripState(target: Target): Grip {
	return {
		...target,
		...anglesOf(target.angle),
		amount: 0,
		goal: 1,
		yawSpeed: 0,
		pitchSpeed: 0,
		turn: null,
		zoom: 1,
		zoomGoal: 1,
		pan: new Vector2(),
		panGoal: new Vector2(),
	};
}

/**
 * Holds objects in front of the camera. The object turns; the camera does not move.
 * `getFreeAspect` gives the shape of the area that the specs leave free.
 */
export function createGrip(
	camera: PerspectiveCamera,
	getFreeAspect: () => number,
) {
	let grips: readonly Grip[] = [];

	/** The object that the pointer moves: a part before the PC. */
	function active() {
		return grips.findLast((grip) => grip.goal === 1) ?? null;
	}

	function syncLayers() {
		for (const grip of grips) setLayer(grip.object, grip.layer);
	}

	/** Hold exactly these objects. Everything else returns to its place. */
	function hold(targets: readonly Target[]) {
		for (const grip of grips)
			grip.goal = targets.some((target) => target.object === grip.object)
				? 1
				: 0;
		const added = targets
			.filter((target) => !grips.some((grip) => grip.object === target.object))
			.map(createGripState);
		grips = [...grips, ...added].toSorted((a, b) => a.layer - b.layer);
		syncLayers();
	}

	function spin(dx: number, dy: number) {
		const grip = active();
		if (!grip) return;
		grip.turn = null;
		grip.yaw += dx * RADIANS_PER_PIXEL;
		grip.pitch = MathUtils.clamp(
			grip.pitch + dy * RADIANS_PER_PIXEL,
			-Math.PI / 2,
			Math.PI / 2,
		);
	}

	/** Speed in pixels per second. Zero stops the object. */
	function fling(vx: number, vy: number) {
		const grip = active();
		if (!grip) return;
		grip.yawSpeed = MathUtils.clamp(
			vx * RADIANS_PER_PIXEL,
			-MAX_YAW_SPEED,
			MAX_YAW_SPEED,
		);
		grip.pitchSpeed =
			Math.abs(vy) < Math.abs(vx) * 0.6
				? 0
				: MathUtils.clamp(
						vy * RADIANS_PER_PIXEL,
						-MAX_PITCH_SPEED,
						MAX_PITCH_SPEED,
					);
	}

	function distanceOf(grip: Grip) {
		const half = MathUtils.degToRad(camera.fov / 2);
		return (
			(grip.ball().radius / Math.sin(half)) *
			Math.max(grip.fit, 1 / camera.aspect, grip.wide / getFreeAspect())
		);
	}

	/** The point under the pointer stays under the pointer. */
	function zoomAt(step: ZoomStep) {
		const grip = active();
		if (!grip) return;
		const before = grip.zoomGoal;
		grip.zoomGoal = MathUtils.clamp(
			before * step.factor,
			ZOOM_MIN,
			step.stopAtNormal ? Math.max(1, before) : ZOOM_MAX,
		);
		const full =
			Math.tan(MathUtils.degToRad(camera.fov / 2)) * distanceOf(grip);
		const reach = full * (grip.zoomGoal - before);
		const move = full * before;
		grip.panGoal.x +=
			(step.x * reach + (step.moveX ?? 0) * move) * camera.aspect;
		grip.panGoal.y += step.y * reach + (step.moveY ?? 0) * move;
		// At normal size the object is centred again.
		grip.panGoal.clampLength(
			0,
			grip.ball().radius * MathUtils.clamp((1 - grip.zoomGoal) * 2, 0, 1),
		);
	}

	function isZoomed() {
		return (active()?.zoomGoal ?? 1) < 0.995;
	}

	/** Turn smoothly to a direction, by the shortest way. */
	function turnTo(object: Object3D, angle: Direction) {
		const grip = grips.find((entry) => entry.object === object);
		if (!grip) return;
		const { yaw, pitch } = anglesOf(angle);
		const turns = Math.round((grip.yaw - yaw) / (2 * Math.PI));
		grip.turn = { yaw: yaw + turns * 2 * Math.PI, pitch };
		grip.yawSpeed = grip.pitchSpeed = 0;
		grip.zoomGoal = 1;
		grip.panGoal.set(0, 0);
	}

	function advanceOne(grip: Grip, dt: number) {
		let moving = false;
		if (grip.amount !== grip.goal) {
			grip.amount += MathUtils.clamp(
				grip.goal - grip.amount,
				-dt / LIFT_SECONDS,
				dt / LIFT_SECONDS,
			);
			moving = true;
		}
		const follow = 1 - Math.exp(-dt * 14);
		if (
			Math.abs(grip.zoomGoal - grip.zoom) > 0.0005 ||
			grip.pan.distanceTo(grip.panGoal) > 0.00005
		) {
			grip.zoom += (grip.zoomGoal - grip.zoom) * follow;
			grip.pan.lerp(grip.panGoal, follow);
			moving = true;
		}
		if (grip.turn) {
			const k = 1 - Math.exp(-dt * 6);
			grip.yaw += (grip.turn.yaw - grip.yaw) * k;
			grip.pitch += (grip.turn.pitch - grip.pitch) * k;
			if (
				Math.abs(grip.turn.yaw - grip.yaw) +
					Math.abs(grip.turn.pitch - grip.pitch) <
				0.002
			)
				grip.turn = null;
			moving = true;
		}
		if (Math.hypot(grip.yawSpeed, grip.pitchSpeed) > 0.02) {
			grip.yaw += grip.yawSpeed * dt;
			grip.pitch = MathUtils.clamp(
				grip.pitch + grip.pitchSpeed * dt,
				-Math.PI / 2,
				Math.PI / 2,
			);
			const drag = Math.exp(-dt * 2.4);
			grip.yawSpeed *= drag;
			grip.pitchSpeed *= drag;
			moving = true;
		}
		return moving;
	}

	/** Returns true while an object still moves. */
	function advance(dt: number, instant: boolean) {
		const step = instant ? 10 : dt;
		let moving = false;
		for (const grip of grips) {
			if (instant) grip.yawSpeed = grip.pitchSpeed = 0;
			if (advanceOne(grip, step)) moving = true;
		}
		// An object can go back before it ever moved, so this check does not depend on movement.
		const home = grips.filter((grip) => grip.goal === 0 && grip.amount === 0);
		if (home.length === 0) return moving;
		grips = grips.filter((grip) => !home.includes(grip));
		for (const grip of home) setLayer(grip.object, 0);
		syncLayers();
		return true;
	}

	const world = new Matrix4();
	const inverse = new Matrix4();
	const place = new Vector3();
	const turn = new Quaternion();
	const size = new Vector3();

	function poseOne(grip: Grip) {
		const { object } = grip;
		const { parent } = object;
		if (!parent) return;
		parent.updateWorldMatrix(true, false);
		object.updateMatrix();
		world
			.multiplyMatrices(parent.matrixWorld, object.matrix)
			.decompose(place, turn, size);
		const k = ease(grip.amount);
		const ball = grip.ball();
		const center = ball.center.clone().applyQuaternion(turn).add(place);
		const hand = new Vector3(
			grip.pan.x,
			grip.pan.y,
			-distanceOf(grip) * grip.zoom,
		)
			.applyQuaternion(camera.quaternion)
			.add(camera.position);
		const pose = camera.quaternion
			.clone()
			.multiply(new Quaternion().setFromAxisAngle(X_AXIS, grip.pitch))
			.multiply(new Quaternion().setFromAxisAngle(Y_AXIS, grip.yaw));
		if (grip.stand) pose.multiply(grip.stand);
		turn.slerp(pose, k);
		place
			.lerpVectors(center, hand, k)
			.sub(ball.center.clone().applyQuaternion(turn));
		world
			.compose(place, turn, size)
			.premultiply(inverse.copy(parent.matrixWorld).invert());
		world.decompose(object.position, object.quaternion, object.scale);
	}

	/** Place the held objects. Call this after every object is back at its rest pose. */
	function pose() {
		for (const grip of grips) poseOne(grip);
	}

	/** What the stage draws on top of the desk, from back to front. */
	function levels() {
		return [HELD_LAYER, PART_LAYER].flatMap((layer) => {
			const group = grips.filter((grip) => grip.layer === layer);
			const front = group.findLast((grip) => grip.goal === 1) ?? group.at(-1);
			if (!front) return [];
			front.object.updateWorldMatrix(true, false);
			const ball = front.ball().clone().applyMatrix4(front.object.matrixWorld);
			return [
				{
					layer,
					strength: Math.max(...group.map((grip) => ease(grip.amount))),
					ball,
				},
			];
		});
	}

	function amountOf(object: Object3D) {
		return grips.find((grip) => grip.object === object)?.amount ?? 0;
	}

	return {
		hold,
		spin,
		fling,
		zoomAt,
		isZoomed,
		turnTo,
		advance,
		pose,
		levels,
		amountOf,
	};
}

/** Remember where each object stands, and put it back on request. */
export function createRestPose(objects: readonly Object3D[]) {
	const rest = objects.map((object) => ({
		object,
		position: object.position.clone(),
		quaternion: object.quaternion.clone(),
		scale: object.scale.clone(),
	}));
	return () => {
		for (const entry of rest) {
			entry.object.position.copy(entry.position);
			entry.object.quaternion.copy(entry.quaternion);
			entry.object.scale.copy(entry.scale);
		}
	};
}
