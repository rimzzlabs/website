/** Things on the desk. Each id is a root node name in the 3D model. */
export const DESK_IDS = [
	"pc",
	"monitor",
	"macbook",
	"keyboard",
	"mouse",
	"soundbar",
	"iem",
	"ups",
	"iphone",
	"redmi",
] as const;

/** Parts inside the PC, in the order you take them out. */
export const PC_PART_IDS = [
	"pc_chassis",
	"pc_dongles",
	"pc_front_fans",
	"pc_gpu",
	"pc_cooler",
	"pc_ram",
	"pc_cpu",
	"pc_ssd",
	"pc_motherboard",
	"pc_psu",
	"pc_cables",
] as const;

export type UsesId = (typeof DESK_IDS)[number] | (typeof PC_PART_IDS)[number];
