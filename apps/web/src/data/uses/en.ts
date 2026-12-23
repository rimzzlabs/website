import type { UsesText } from "./types";

export const USES_EN: UsesText = {
	pc: {
		name: "Custom PC",
		kind: "Desktop",
		specs: [
			{ label: "CPU", value: "AMD Ryzen 5 5600" },
			{ label: "GPU", value: "Sapphire Pulse RX 6600" },
			{ label: "Memory", value: "32GB DDR4 3200MHz" },
			{ label: "Systems", value: "Windows 10 and Ubuntu, dual boot" },
		],
	},
	monitor: {
		name: "Xiaomi A27Qi",
		kind: "Monitor",
		specs: [
			{ label: "Size", value: "27 inches" },
			{ label: "Resolution", value: "2560 x 1440 (2K)" },
			{ label: "Refresh rate", value: "Up to 100 Hz" },
		],
	},
	macbook: {
		name: "MacBook Air M1",
		kind: "Laptop",
		specs: [
			{ label: "Chip", value: "Apple M1" },
			{ label: "Storage", value: "256GB" },
		],
	},
	keyboard: {
		name: "Vortexseries GT65",
		kind: "Keyboard",
		specs: [
			{ label: "Layout", value: "65%, with a rotary knob" },
			{ label: "Color", value: "White" },
			{ label: "Connection", value: "2.4 GHz dongle in the PC" },
		],
	},
	mouse: {
		name: "Logitech silent mouse",
		kind: "Mouse",
		specs: [
			{ label: "Connection", value: "2.4 GHz receiver in the PC" },
			{ label: "Clicks", value: "Silent switches" },
		],
	},
	soundbar: {
		name: "Soundtech soundbar",
		kind: "Speaker",
		specs: [{ label: "Color", value: "Black" }],
	},
	iem: {
		name: "Kefine Loric",
		kind: "Earphones",
		specs: [
			{ label: "Color", value: "Black" },
			{ label: "Driver", value: "10 mm dynamic, PU and titanium" },
			{ label: "Cable", value: "Twisted, detachable 2-pin" },
			{ label: "Plug", value: "3.5 mm" },
		],
	},
	ups: {
		name: "Prolink PRO700SFC",
		kind: "UPS",
		specs: [
			{ label: "Capacity", value: "650 VA / 360 W" },
			{ label: "Type", value: "Line-interactive, with AVR" },
			{ label: "Outlets", value: "2 universal sockets" },
			{ label: "Keeps running", value: "PC and monitor" },
		],
	},
	iphone: {
		name: "iPhone 13",
		kind: "Phone",
		specs: [{ label: "Storage", value: "128GB" }],
	},
	redmi: {
		name: "Redmi Note 11 Pro 5G",
		kind: "Android test phone",
		specs: [
			{ label: "Memory", value: "8GB, 128GB storage" },
			{ label: "ROM", value: "Evolution X, unlocked bootloader" },
			{ label: "Used for", value: "Debugging Android apps over USB" },
		],
	},
	pc_chassis: {
		name: "Tecware Flatline TG MK2",
		kind: "Case",
		specs: [
			{ label: "Color", value: "White" },
			{ label: "Size", value: "380 x 210 x 403 mm" },
			{ label: "Door", value: "Hinged tempered glass" },
		],
	},
	pc_dongles: {
		name: "Wireless USB adapters",
		kind: "USB adapters",
		specs: [
			{ label: "Wi-Fi", value: "TP-Link Archer T2U Plus, 5 GHz" },
			{ label: "Bluetooth", value: "TP-Link UB500" },
			{ label: "Keyboard", value: "Vortexseries 2.4 GHz dongle" },
			{ label: "Mouse", value: "Logitech 2.4 GHz receiver" },
		],
	},
	pc_front_fans: {
		name: "ID-Cooling ARGB, white",
		kind: "Case fans",
		specs: [
			{ label: "Count", value: "6 x 120 mm" },
			{ label: "Intake", value: "3 at the front" },
			{ label: "Exhaust", value: "2 on top, 1 at the rear" },
		],
	},
	pc_gpu: {
		name: "Sapphire Pulse RX 6600",
		kind: "Graphics card",
		specs: [
			{ label: "Chip", value: "AMD Radeon RX 6600" },
			{ label: "Memory", value: "8GB GDDR6" },
			{ label: "Length", value: "193 mm" },
		],
	},
	pc_cooler: {
		name: "DeepCool AK400 Digital",
		kind: "CPU cooler",
		specs: [
			{ label: "Display", value: "Live CPU temperature and usage" },
			{ label: "Fan", value: "120 mm" },
			{ label: "Size", value: "126 x 97 x 156 mm" },
		],
	},
	pc_ram: {
		name: "Corsair Vengeance LPX",
		kind: "Memory",
		specs: [
			{ label: "Capacity", value: "32GB (2 x 16GB)" },
			{ label: "Speed", value: "DDR4 3200MHz" },
		],
	},
	pc_cpu: {
		name: "AMD Ryzen 5 5600",
		kind: "Processor",
		specs: [
			{ label: "Cores", value: "6 cores, 12 threads" },
			{ label: "Boost", value: "Up to 4.4 GHz" },
			{ label: "Socket", value: "AM4" },
		],
	},
	pc_ssd: {
		name: "XPG Gammix S70 Blade",
		kind: "Storage",
		specs: [
			{ label: "Maker", value: "ADATA" },
			{ label: "Interface", value: "PCIe Gen 4 x4 NVMe" },
			{ label: "Form", value: "M.2 2280" },
		],
	},
	pc_motherboard: {
		name: "ASRock B450M Steel Legend",
		kind: "Motherboard",
		specs: [
			{ label: "Chipset", value: "AMD B450" },
			{ label: "Form", value: "Micro ATX" },
		],
	},
	pc_psu: {
		name: "Antec VP Series 550W",
		kind: "Power supply",
		specs: [{ label: "Output", value: "550 W" }],
	},
	pc_cables: {
		name: "Cable management",
		kind: "Cables",
		specs: [
			{ label: "Motherboard", value: "24-pin" },
			{ label: "Processor", value: "8-pin" },
			{ label: "Graphics card", value: "8-pin PCIe" },
			{ label: "Front ports", value: "USB, USB-C, audio, and power button" },
		],
	},
};
