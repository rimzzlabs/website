import type { UsesText } from "./types";

export const USES_ID: UsesText = {
	pc: {
		name: "PC rakitan",
		kind: "Desktop",
		specs: [
			{ label: "CPU", value: "AMD Ryzen 5 5600" },
			{ label: "GPU", value: "Sapphire Pulse RX 6600" },
			{ label: "Memori", value: "32GB DDR4 3200MHz" },
			{ label: "Sistem operasi", value: "Windows 10 dan Ubuntu, dual boot" },
		],
	},
	monitor: {
		name: "Xiaomi A27Qi",
		kind: "Monitor",
		specs: [
			{ label: "Ukuran", value: "27 inci" },
			{ label: "Resolusi", value: "2560 x 1440 (2K)" },
			{ label: "Refresh rate", value: "Hingga 100 Hz" },
		],
	},
	macbook: {
		name: "MacBook Air M1",
		kind: "Laptop",
		specs: [
			{ label: "Chip", value: "Apple M1" },
			{ label: "Penyimpanan", value: "256GB" },
		],
	},
	keyboard: {
		name: "Vortexseries GT65",
		kind: "Keyboard",
		specs: [
			{ label: "Layout", value: "65%, dengan kenop putar" },
			{ label: "Warna", value: "Putih" },
			{ label: "Koneksi", value: "Dongle 2.4 GHz di PC" },
		],
	},
	mouse: {
		name: "Mouse Logitech silent",
		kind: "Mouse",
		specs: [
			{ label: "Koneksi", value: "Receiver 2.4 GHz di PC" },
			{ label: "Klik", value: "Tidak berisik" },
		],
	},
	soundbar: {
		name: "Soundbar Soundtech",
		kind: "Speaker",
		specs: [{ label: "Warna", value: "Hitam" }],
	},
	iem: {
		name: "Kefine Loric",
		kind: "Earphone",
		specs: [
			{ label: "Warna", value: "Hitam" },
			{ label: "Driver", value: "10 mm dynamic, PU dan titanium" },
			{ label: "Kabel", value: "Dipilin, 2-pin, bisa dilepas" },
			{ label: "Colokan", value: "3.5 mm" },
		],
	},
	ups: {
		name: "Prolink PRO700SFC",
		kind: "UPS",
		specs: [
			{ label: "Kapasitas", value: "650 VA / 360 W" },
			{ label: "Tipe", value: "Line-interactive, dengan AVR" },
			{ label: "Stopkontak", value: "2 soket universal" },
			{ label: "Menjaga tetap nyala", value: "PC dan monitor" },
		],
	},
	iphone: {
		name: "iPhone 13",
		kind: "Ponsel",
		specs: [{ label: "Penyimpanan", value: "128GB" }],
	},
	redmi: {
		name: "Redmi Note 11 Pro 5G",
		kind: "Ponsel uji Android",
		specs: [
			{ label: "Memori", value: "8GB, penyimpanan 128GB" },
			{ label: "ROM", value: "Evolution X, bootloader terbuka" },
			{ label: "Dipakai untuk", value: "Debugging aplikasi Android lewat USB" },
		],
	},
	pc_chassis: {
		name: "Tecware Flatline TG MK2",
		kind: "Casing",
		specs: [
			{ label: "Warna", value: "Putih" },
			{ label: "Ukuran", value: "380 x 210 x 403 mm" },
			{ label: "Pintu", value: "Kaca tempered berengsel" },
		],
	},
	pc_dongles: {
		name: "Adaptor USB nirkabel",
		kind: "Adaptor USB",
		specs: [
			{ label: "Wi-Fi", value: "TP-Link Archer T2U Plus, 5 GHz" },
			{ label: "Bluetooth", value: "TP-Link UB500" },
			{ label: "Keyboard", value: "Dongle Vortexseries 2.4 GHz" },
			{ label: "Mouse", value: "Receiver Logitech 2.4 GHz" },
		],
	},
	pc_front_fans: {
		name: "ID-Cooling ARGB, putih",
		kind: "Kipas casing",
		specs: [
			{ label: "Jumlah", value: "6 x 120 mm" },
			{ label: "Udara masuk", value: "3 di depan" },
			{ label: "Udara keluar", value: "2 di atas, 1 di belakang" },
		],
	},
	pc_gpu: {
		name: "Sapphire Pulse RX 6600",
		kind: "Kartu grafis",
		specs: [
			{ label: "Chip", value: "AMD Radeon RX 6600" },
			{ label: "Memori", value: "8GB GDDR6" },
			{ label: "Panjang", value: "193 mm" },
		],
	},
	pc_cooler: {
		name: "DeepCool AK400 Digital",
		kind: "Pendingin CPU",
		specs: [
			{ label: "Layar", value: "Suhu dan pemakaian CPU secara langsung" },
			{ label: "Kipas", value: "120 mm" },
			{ label: "Ukuran", value: "126 x 97 x 156 mm" },
		],
	},
	pc_ram: {
		name: "Corsair Vengeance LPX",
		kind: "Memori",
		specs: [
			{ label: "Kapasitas", value: "32GB (2 x 16GB)" },
			{ label: "Kecepatan", value: "DDR4 3200MHz" },
		],
	},
	pc_cpu: {
		name: "AMD Ryzen 5 5600",
		kind: "Prosesor",
		specs: [
			{ label: "Inti", value: "6 core, 12 thread" },
			{ label: "Boost", value: "Hingga 4.4 GHz" },
			{ label: "Soket", value: "AM4" },
		],
	},
	pc_ssd: {
		name: "XPG Gammix S70 Blade",
		kind: "Penyimpanan",
		specs: [
			{ label: "Pembuat", value: "ADATA" },
			{ label: "Antarmuka", value: "PCIe Gen 4 x4 NVMe" },
			{ label: "Format", value: "M.2 2280" },
		],
	},
	pc_motherboard: {
		name: "ASRock B450M Steel Legend",
		kind: "Motherboard",
		specs: [
			{ label: "Chipset", value: "AMD B450" },
			{ label: "Format", value: "Micro ATX" },
		],
	},
	pc_psu: {
		name: "Antec VP Series 550W",
		kind: "Catu daya",
		specs: [{ label: "Daya", value: "550 W" }],
	},
	pc_cables: {
		name: "Manajemen kabel",
		kind: "Kabel",
		specs: [
			{ label: "Motherboard", value: "24-pin" },
			{ label: "Prosesor", value: "8-pin" },
			{ label: "Kartu grafis", value: "8-pin PCIe" },
			{ label: "Port depan", value: "USB, USB-C, audio, dan tombol daya" },
		],
	},
};
