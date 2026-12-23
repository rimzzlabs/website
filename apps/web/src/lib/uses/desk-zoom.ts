import { MathUtils, type PerspectiveCamera, Vector2, Vector3 } from "three";
import type { ZoomStep } from "./grip";

/** Closest distance to the desk, as a part of the normal distance. */
const CLOSEST = 0.3;
/** How far the view can move from the middle of the desk, in metres. */
const ROAM = 0.9;

/** Moves the camera toward the pointer, and back to the full desk. `target` is the point that the camera orbits. */
export function createDeskZoom(camera: PerspectiveCamera, target: Vector3) {
	const home = target.clone();
	let homeDistance = 1;
	/** Natural logarithm of the zoom that is still to do. Each frame does a part of it. */
	let rest = 0;
	const pointer = new Vector2();

	function distance() {
		return camera.position.distanceTo(target);
	}

	/** Call this when the camera is at its normal place. */
	function setHome() {
		home.copy(target);
		homeDistance = distance();
		rest = 0;
	}

	function zoomAt(step: ZoomStep) {
		const goal = MathUtils.clamp(
			distance() * Math.exp(rest) * step.factor,
			homeDistance * CLOSEST,
			homeDistance,
		);
		rest = Math.log(goal / distance());
		pointer.set(step.x, step.y);
	}

	function isZoomed() {
		return distance() * Math.exp(rest) < homeDistance * 0.995;
	}

	function advance(dt: number) {
		if (Math.abs(rest) < 0.0005) return false;
		const part = rest * (1 - Math.exp(-dt * 14));
		rest -= part;
		const reach = Math.tan(MathUtils.degToRad(camera.fov / 2)) * distance();
		const pivot = new Vector3(
			pointer.x * camera.aspect * reach,
			pointer.y * reach,
			0,
		)
			.applyQuaternion(camera.quaternion)
			.add(target);
		for (const point of [camera.position, target])
			point.sub(pivot).multiplyScalar(Math.exp(part)).add(pivot);
		// The way out ends at the full desk, wherever the pointer is.
		const offset = target.clone().sub(home);
		const back = offset
			.clone()
			.clampLength(0, Math.max(0, 1 - distance() / homeDistance) * ROAM)
			.sub(offset);
		target.add(back);
		camera.position.add(back);
		return true;
	}

	/** Back to the full desk. */
	function reset() {
		rest = Math.log(homeDistance / distance());
	}

	return { setHome, zoomAt, isZoomed, reset, advance };
}
