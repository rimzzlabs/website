import { z } from "zod";

import type { NowPlayingTrack } from "../../src/lib/now-playing";

export interface ListenbrainzEnv {
	LISTENBRAINZ_USERNAME?: string;
	LISTENBRAINZ_TOKEN?: string;
}

const API_URL = "https://api.listenbrainz.org/1";
const COVER_URL = "https://coverartarchive.org/release";
const COVER_SIZE = "250";

const mappingSchema = z.object({
	recording_mbid: z.string().optional(),
	caa_id: z.number().nullish(),
	caa_release_mbid: z.string().nullish(),
});

const listenSchema = z.object({
	track_metadata: z.object({
		artist_name: z.string(),
		track_name: z.string(),
		additional_info: z
			.object({
				origin_url: z.url().optional(),
				spotify_id: z.url().optional(),
			})
			.optional(),
		mbid_mapping: mappingSchema.optional(),
	}),
});

const listensSchema = z.object({
	payload: z.object({ listens: z.array(listenSchema) }),
});

const lookupSchema = z.object({ release_mbid: z.string() });

type Listen = z.infer<typeof listenSchema>;

function headersFor(env: ListenbrainzEnv): HeadersInit {
	if (!env.LISTENBRAINZ_TOKEN) return {};
	return { Authorization: `Token ${env.LISTENBRAINZ_TOKEN}` };
}

async function readJson(url: URL, env: ListenbrainzEnv) {
	const response = await fetch(url, { headers: headersFor(env) });
	if (!response.ok) throw new Error(`ListenBrainz: ${response.status}`);
	return response.json();
}

async function readFirstListen(path: string, env: ListenbrainzEnv) {
	const user = encodeURIComponent(env.LISTENBRAINZ_USERNAME ?? "");
	const url = new URL(`${API_URL}/user/${user}/${path}`);
	url.searchParams.set("count", "1");
	const body = listensSchema.parse(await readJson(url, env));
	return body.payload.listens[0] ?? null;
}

function mappedCover(listen: Listen) {
	const mapping = listen.track_metadata.mbid_mapping;
	if (!mapping?.caa_id || !mapping.caa_release_mbid) return null;
	return `${COVER_URL}/${mapping.caa_release_mbid}/${mapping.caa_id}-${COVER_SIZE}.jpg`;
}

async function lookupCover(listen: Listen, env: ListenbrainzEnv) {
	if (!env.LISTENBRAINZ_TOKEN) return null;

	const url = new URL(`${API_URL}/metadata/lookup/`);
	url.search = new URLSearchParams({
		artist_name: listen.track_metadata.artist_name,
		recording_name: listen.track_metadata.track_name,
	}).toString();

	const result = lookupSchema.safeParse(await readJson(url, env));
	if (!result.success) return null;
	return `${COVER_URL}/${result.data.release_mbid}/front-${COVER_SIZE}`;
}

async function pickCover(listen: Listen, env: ListenbrainzEnv) {
	const cover = mappedCover(listen);
	if (cover) return cover;
	return lookupCover(listen, env).catch(() => null);
}

function pickUrl(listen: Listen, env: ListenbrainzEnv) {
	const metadata = listen.track_metadata;
	const recording = metadata.mbid_mapping?.recording_mbid;
	if (metadata.additional_info?.origin_url) {
		return metadata.additional_info.origin_url;
	}
	if (metadata.additional_info?.spotify_id) {
		return metadata.additional_info.spotify_id;
	}
	if (recording) return `https://musicbrainz.org/recording/${recording}`;
	const user = encodeURIComponent(env.LISTENBRAINZ_USERNAME ?? "");
	return `https://listenbrainz.org/user/${user}/`;
}

async function toTrack(
	listen: Listen,
	isPlaying: boolean,
	env: ListenbrainzEnv,
): Promise<NowPlayingTrack> {
	return {
		title: listen.track_metadata.track_name,
		artist: listen.track_metadata.artist_name,
		url: pickUrl(listen, env),
		cover: await pickCover(listen, env),
		isPlaying,
	};
}

function hasUsername(
	env: ListenbrainzEnv,
): env is ListenbrainzEnv & { LISTENBRAINZ_USERNAME: string } {
	return Boolean(env.LISTENBRAINZ_USERNAME);
}

export async function readNowPlaying(env: ListenbrainzEnv) {
	if (!hasUsername(env)) return null;

	const playing = await readFirstListen("playing-now", env);
	if (playing) return toTrack(playing, true, env);

	const last = await readFirstListen("listens", env);
	if (!last) return null;
	return toTrack(last, false, env);
}
