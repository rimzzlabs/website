import * as photo from "./photos";
import type { About } from "./types";

export const ABOUT_ID: About = {
	experience: [
		{
			start: "2025-11",
			role: "Full-Stack Engineer",
			org: "Kolosal AI",
			href: "https://kolosal.ai",
			summary:
				'Saya membangun produknya dari hulu ke hilir, dari <em lang="en">database</em> sampai UI. Sebagian besar pekerjaan saya soal kolaborasi <em lang="en">real-time</em>: kursor langsung, status kehadiran, dan pengeditan bersama di kanvas diagram.',
		},
		{
			start: "2026-08",
			role: "Co-Founder",
			org: "Mayarin",
			href: "https://mayarin.xyz",
			summary:
				'Saya pegang UX dan aplikasi yang dipakai <em lang="en">merchant</em>. Lewat Mayarin, bisnis bisa menerima pembayaran kripto dari mana saja, dan dananya cair dalam bentuk <em lang="en">stablecoin</em>. Mayarin memenangkan Builder Recognition Award di NTU InnovateX 2026.',
		},
		{
			start: "2024-02",
			end: "2025-11",
			role: "Frontend Engineer",
			org: "Bitwyre",
			href: "https://bitwyre.com",
			summary:
				'Saya membangun <em lang="en">frontend</em> bursa kripto dengan harga <em lang="en">real-time</em>, platform <em lang="en">trading</em> OTC untuk institusi, dan fitur <em lang="en">mobile</em> untuk aplikasi kartu kripto. Timnya tersebar di banyak zona waktu.',
		},
		{
			start: "2022-04",
			end: "2024-02",
			role: "Frontend Developer",
			org: "Skyshi Digital Indonesia",
			href: "https://skyshi.com",
			summary:
				'Saya menggarap produk klien dengan Next.js dan React, dari situs <em lang="en">fintech</em> sampai <em lang="en">internal tools</em>. Salah satu yang paling berkesan: moladinfinance.com untuk Moladin, selesai dalam sekitar lima minggu.',
		},
		{
			start: "2022-01",
			end: "2022-03",
			role: "Frontend Developer Intern",
			org: "Skyshi Digital Indonesia",
			href: "https://skyshi.com",
			summary:
				"Saya membangun fitur untuk gethired.id, platform internal untuk melatih keterampilan siap kerja. Tiga bulan kemudian, Skyshi mengangkat saya jadi karyawan tetap.",
		},
	],
	education: [
		{
			start: "2021-12",
			end: "2024-12",
			role: "D3 Manajemen Informatika",
			org: "AMIK Serang",
			summary:
				'Saya kuliah sambil kerja <em lang="en">full-time</em>, dan mengadakan <em lang="en">meetup</em> akhir pekan tempat mahasiswa berbagi ilmu soal pemrograman dan pengembangan web.',
		},
		{
			start: "2018",
			end: "2021",
			role: "Rekayasa Perangkat Lunak",
			org: "SMKN 8 Pandeglang",
			summary:
				"Sekolah kejuruan tempat saya pertama kali belajar membangun software. Kurikulumnya tertinggal dari industri, jadi sisanya saya pelajari sendiri.",
		},
	],
	photos: [
		{
			src: photo.bitwyreTeam,
			alt: "Saya bersama tim Bitwyre di Coinfest Asia, Bali",
		},
		{
			src: photo.ntuProfWen,
			alt: "Dari kiri ke kanan: saya, Prof. Wen Yonggang dari NTU, dan Rizky di final InnovateX 2026",
		},
	],
};
