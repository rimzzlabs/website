import type { UsesId } from "./ids";

export interface UsesSpec {
	label: string;
	value: string;
}

export interface UsesEntry {
	id: UsesId;
	name: string;
	kind: string;
	specs: ReadonlyArray<UsesSpec>;
}

export interface Uses {
	desk: ReadonlyArray<UsesEntry>;
	pcParts: ReadonlyArray<UsesEntry>;
}

export type UsesText = Record<UsesId, Omit<UsesEntry, "id">>;
