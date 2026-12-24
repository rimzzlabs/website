import {
	type Group,
	Mesh,
	MeshStandardMaterial,
	NeutralToneMapping,
	type Object3D,
	PCFShadowMap,
	SRGBColorSpace,
	WebGLRenderer,
} from "three";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export type Result<T> = { ok: true; value: T } | { ok: false; error: Error };

export function prepareMaterials(root: Object3D, anisotropy: number) {
	root.traverse((object) => {
		if (!(object instanceof Mesh)) return;
		const material = object.material;
		if (!(material instanceof MeshStandardMaterial)) return;
		object.castShadow = material.name !== "Glass";
		object.receiveShadow = material.name !== "Glass";
		if (material.map) material.map.anisotropy = anisotropy;
		if (material.emissiveMap) material.emissiveMap.anisotropy = anisotropy;
		// The key light is one strong lamp. On smooth glass it turns the full screen white
		// at some angles. Real screens have a coating against this.
		if (material.emissiveMap || material.name === "Bezel")
			material.roughness = 1;
		// A screen picture always wins from the glass directly behind it.
		if (material.emissiveMap) {
			material.polygonOffset = true;
			material.polygonOffsetFactor = -2;
			material.polygonOffsetUnits = -2;
		}
		if (!material.transparent) return;
		// Perforated steel writes depth, so parts behind it still sort correctly. Labels sit on surfaces and must not.
		const isMesh = material.name === "CaseMesh";
		material.depthWrite = isMesh;
		if (isMesh) material.alphaTest = 0.05;
		if (isMesh) object.castShadow = false;
		if (!isMesh && material.name !== "Glass") {
			material.polygonOffset = true;
			material.polygonOffsetFactor = -2;
			object.castShadow = false;
		}
		if (material.name === "Glass") object.renderOrder = 5;
	});
}

export async function loadModel(
	url: string,
	onProgress?: (percent: number | null) => void,
): Promise<Result<Group>> {
	try {
		const gltf = await new GLTFLoader()
			.setMeshoptDecoder(MeshoptDecoder)
			.loadAsync(url, (event) => {
				onProgress?.(
					event.lengthComputable
						? Math.round((event.loaded / event.total) * 100)
						: null,
				);
			});
		return { ok: true, value: gltf.scene };
	} catch (cause) {
		return {
			ok: false,
			error: cause instanceof Error ? cause : new Error(String(cause)),
		};
	}
}

export function createRenderer(): Result<WebGLRenderer> {
	try {
		const renderer = new WebGLRenderer({
			antialias: true,
			alpha: true,
			powerPreference: "high-performance",
		});
		renderer.outputColorSpace = SRGBColorSpace;
		renderer.toneMapping = NeutralToneMapping;
		renderer.toneMappingExposure = 1;
		renderer.shadowMap.enabled = true;
		renderer.shadowMap.type = PCFShadowMap;
		return { ok: true, value: renderer };
	} catch (cause) {
		return {
			ok: false,
			error: cause instanceof Error ? cause : new Error(String(cause)),
		};
	}
}
