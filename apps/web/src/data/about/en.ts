import * as photo from "./photos";
import type { About } from "./types";

export const ABOUT_EN: About = {
	experience: [
		{
			start: "2025-11",
			role: "Full-Stack Engineer",
			org: "Kolosal AI",
			href: "https://kolosal.ai",
			summary:
				"I build the product end to end, from the database to the UI. Most of my work is real-time collaboration: live cursors, presence, and shared editing on a diagramming canvas.",
		},
		{
			start: "2026-08",
			role: "Co-Founder",
			org: "Mayarin",
			href: "https://mayarin.xyz",
			summary:
				"I own the UX and the app merchants use. Mayarin lets businesses accept crypto payments from anywhere and settle in stablecoins. It won the Builder Recognition Award at NTU InnovateX 2026.",
		},
		{
			start: "2024-02",
			end: "2025-11",
			role: "Frontend Engineer",
			org: "Bitwyre",
			href: "https://bitwyre.com",
			summary:
				"I built the frontend of a crypto exchange with real-time price feeds, an institutional OTC trading platform, and mobile features for a crypto card app. The team worked across many time zones.",
		},
		{
			start: "2022-04",
			end: "2024-02",
			role: "Frontend Developer",
			org: "Skyshi Digital Indonesia",
			href: "https://skyshi.com",
			summary:
				"I shipped client products with Next.js and React, from fintech sites to internal tools. One highlight was moladinfinance.com for Moladin, built in about five weeks.",
		},
		{
			start: "2022-01",
			end: "2022-03",
			role: "Frontend Developer Intern",
			org: "Skyshi Digital Indonesia",
			href: "https://skyshi.com",
			summary:
				"I built features for gethired.id, an internal platform for practicing job-ready skills. After three months, Skyshi hired me full-time.",
		},
	],
	education: [
		{
			start: "2021-12",
			end: "2024-12",
			role: "Associate Degree, Informatics Management",
			org: "AMIK Serang",
			summary:
				"I studied while I worked full-time, and I ran weekend meetups where students shared what they learned about programming and web development.",
		},
		{
			start: "2018",
			end: "2021",
			role: "Software Engineering",
			org: "SMKN 8 Pandeglang",
			summary:
				"A vocational high school where I first learned to build software. The curriculum was behind the industry, so I taught myself the rest.",
		},
	],
	photos: [
		{
			src: photo.bitwyreTeam,
			alt: "Me with the Bitwyre team at Coinfest Asia in Bali",
		},
		{
			src: photo.ntuProfWen,
			alt: "From left to right: me, Prof. Wen Yonggang of NTU, and Rizky at the InnovateX 2026 finals",
		},
	],
};
