import type { APIRoute } from "astro";
import { buildLlmsTxt } from "@/lib/agent/llms";
import { getNotes } from "@/lib/notes";

export const prerender = true;

export const GET: APIRoute = async () => {
	const notes = await getNotes("en");
	return new Response(buildLlmsTxt(notes), {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
};
