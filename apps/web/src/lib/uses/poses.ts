import { MathUtils, Quaternion, Vector3 } from "three";

type Direction = readonly [number, number, number];

/** Side of each object that faces the eye first: the direction from the object toward the eye. */
export const ANGLES: Record<string, Direction> = {
	pc: [-0.95, 0.3, 1],
	// From a little above. A flatter view fills the screen with the reflection of a lamp.
	monitor: [-0.25, 0.33, 1],
	macbook: [0.25, 0.45, 1],
	keyboard: [-0.12, 1, 0.85],
	mouse: [-0.5, 0.85, 1],
	soundbar: [-0.35, 0.45, 1],
	webcam: [0.4, 0.14, 1],
	iem: [-0.12, 1, 0.75],
	ups: [-0.6, 0.35, 1],
	iphone: [-0.35, 0.06, -1],
	redmi: [-0.3, 0.08, 1],
	pc_front_fans: [-0.7, 0.2, 1],
	pc_gpu: [-0.35, 0.3, 1],
	pc_cooler: [-0.9, 0.25, 0.85],
	pc_ram: [-0.35, 0.3, 1],
	pc_cpu: [-1, 0.1, 0.35],
	pc_ssd: [-1, 0.2, 0.3],
	pc_motherboard: [-1, 0.12, 0.35],
	pc_psu: [-0.8, 0.65, 0.8],
	pc_dongles: [-0.75, 0.25, -1],
};

/** The PC faces this way when its door opens: the inside is in view and the door swings clear. */
export const OPEN_DOOR_ANGLE: Direction = [-1, 0.22, 0.62];
/** The cable side, with the open panel behind the PC. */
export const BACK_ANGLE: Direction = [1, 0.14, 0.34];
export const APART_ANGLE: Direction = [-0.8, 0.28, 1];

function around(axis: Direction, degrees: number) {
	return new Quaternion().setFromAxisAngle(
		new Vector3(...axis),
		MathUtils.degToRad(degrees),
	);
}

/** Flat objects stand up in the hand, so a swipe flips them from front to back. */
export const STANDS: Record<string, Quaternion> = {
	iphone: around([1, 0, 0], 90),
	redmi: around([1, 0, 0], 90),
	// The label reads from left to right, contacts down.
	pc_ram: around([0, 0, 1], -90),
	// Fans to the eye, the RADEON edge up, the bracket on the left.
	pc_gpu: around([0, 0, 1], -90).multiply(around([1, 0, 0], -90)),
};

/** Upright objects are not as wide as the ball around them: width while they turn, as a part of the ball. */
export const WIDTHS: Record<string, number> = {
	pc: 0.75,
	iphone: 0.5,
	redmi: 0.5,
};
