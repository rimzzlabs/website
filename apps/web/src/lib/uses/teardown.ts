import { MathUtils, type Object3D } from "three";

interface Move {
	node: string;
	/** Offset from the assembled place, in metres. x right, y up, z toward the viewer. */
	to: readonly [number, number, number];
	/** Extra rotation in degrees around x, y, z. */
	turn?: readonly [number, number, number];
	/** Part of the 0..1 teardown in which this node moves. */
	from: number;
	until: number;
}

/** Teardown order: door and panels, then card and cooler, then the small parts. */
const MOVES: readonly Move[] = [
	{ node: "pc_dongles", to: [0, 0, -0.17], from: 0, until: 0.25 },
	{ node: "pc_glass", to: [0, 0, 0], turn: [0, -108, 0], from: 0, until: 0.28 },
	{ node: "pc_side_panel", to: [0.2, 0, 0], from: 0.05, until: 0.35 },
	{ node: "pc_top_filter", to: [0, 0.24, 0], from: 0.08, until: 0.36 },
	{ node: "pc_top_fans", to: [0, 0.15, 0], from: 0.16, until: 0.46 },
	{ node: "pc_front_panel", to: [0, 0, 0.3], from: 0.1, until: 0.42 },
	{ node: "pc_front_fans", to: [0, 0, 0.15], from: 0.18, until: 0.5 },
	{ node: "pc_rear_fan", to: [0, 0, -0.12], from: 0.2, until: 0.5 },
	{ node: "pc_shroud", to: [-0.24, -0.17, 0.02], from: 0.28, until: 0.62 },
	{
		node: "pc_gpu",
		to: [-0.4, -0.04, 0.05],
		turn: [0, 0, -62],
		from: 0.3,
		until: 0.7,
	},
	{ node: "pc_cooler", to: [-0.46, 0.1, 0.04], from: 0.34, until: 0.76 },
	{ node: "pc_psu", to: [-0.55, -0.17, 0.02], from: 0.42, until: 0.82 },
	{ node: "pc_ram", to: [-0.2, 0.12, 0.05], from: 0.5, until: 0.86 },
	{ node: "pc_cpu", to: [-0.27, 0.08, -0.02], from: 0.56, until: 0.92 },
	{ node: "pc_ssd", to: [-0.25, -0.04, -0.03], from: 0.58, until: 0.94 },
	{ node: "pc_motherboard", to: [-0.1, 0, 0], from: 0.62, until: 1 },
];

export interface PcPose {
	/** 0 is assembled, 1 is fully apart. */
	amount: number;
	/** 0 is closed, 1 is open. */
	door: number;
	/** Steel panel on the cable side. 0 is closed, 1 is off. */
	back: number;
	/** Leads are in the way of the part in the hand. */
	hideCables: boolean;
}

/** The steel panel slides to the rear, comes off, and stops behind the PC. */
const PANEL_PATH = [
	{ at: 0, offset: [0, 0, 0] },
	{ at: 0.25, offset: [0, 0, -0.02] },
	{ at: 0.5, offset: [0.09, 0, -0.03] },
	{ at: 1, offset: [0.09, 0, -0.4] },
] as const;

function panelOffset(back: number): readonly [number, number, number] {
	const next = PANEL_PATH.findIndex((step) => step.at >= back);
	const to = PANEL_PATH[next];
	const from = PANEL_PATH[next - 1];
	if (!to || !from) return [0, 0, 0];
	const k = ease((back - from.at) / (to.at - from.at));
	const [ax, ay, az] = from.offset;
	const [bx, by, bz] = to.offset;
	return [ax + (bx - ax) * k, ay + (by - ay) * k, az + (bz - az) * k];
}

function ease(t: number) {
	return t * t * (3 - 2 * t);
}

export function createTeardown(pc: Object3D) {
	const cables = pc.getObjectByName("pc_cables");
	const parts = MOVES.flatMap((move) => {
		const object = pc.getObjectByName(move.node);
		if (!object) return [];
		return [
			{
				move,
				object,
				position: object.position.clone(),
				rotation: object.rotation.clone(),
			},
		];
	});

	function apply(pose: PcPose) {
		const { amount, door, back, hideCables } = pose;
		const panel = panelOffset(back);
		if (cables) cables.visible = amount < 0.3 && !hideCables;
		for (const part of parts) {
			const { move, object, position, rotation } = part;
			const taken = ease(
				MathUtils.clamp((amount - move.from) / (move.until - move.from), 0, 1),
			);
			const k = move.node === "pc_glass" ? Math.max(taken, ease(door)) : taken;
			const [x, y, z] = move.to;
			const [px, py, pz] = move.node === "pc_side_panel" ? panel : [0, 0, 0];
			object.position.set(
				position.x + x * k + px,
				position.y + y * k + py,
				position.z + z * k + pz,
			);
			const [rx, ry, rz] = move.turn ?? [0, 0, 0];
			object.rotation.set(
				rotation.x + MathUtils.degToRad(rx) * k,
				rotation.y + MathUtils.degToRad(ry) * k,
				rotation.z + MathUtils.degToRad(rz) * k,
			);
		}
	}

	return { apply };
}
