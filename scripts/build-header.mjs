// Builds the animated "Mission Control" header for the GitHub profile README.
// Four variants (dark/light x desktop/mobile) are written to assets/ and picked
// by <picture> in README.md. Everything is inlined (fonts, art) because GitHub
// shows SVGs as <img>, where external resources never load.
//
// Usage: node scripts/build-header.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const b64 = (p) => fs.readFileSync(path.join(HERE, p)).toString('base64');
const astro = `data:image/webp;base64,${b64('art/confetti-astronaut.webp')}`;
const planet = `data:image/webp;base64,${b64('art/planet-with-ring.webp')}`;
const font400 = b64('fonts/space-mono-400-latin.woff2');
const font700 = b64('fonts/space-mono-700-latin.woff2');

// deterministic PRNG so stars don't reshuffle between builds
function rng(seed) {
	return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

const THEMES = {
	dark: {
		bg: `<radialGradient id="bg" cx="24%" cy="30%" r="95%"><stop offset="0" stop-color="#2a2170"/><stop offset=".5" stop-color="#0b0b1e"/><stop offset="1" stop-color="#03030a"/></radialGradient>`,
		nebula: '#7c6cff', nebulaOp: 0.28, star: '#ffffff', border: 'rgba(185,180,255,.35)',
		label: '#b9b4ff', name: '#ffffff', tag: '#cfcfe6', dot: '#b9b4ff', orbit: 'rgba(185,180,255,.28)', moon: '#e9e6ff',
	},
	light: {
		bg: `<radialGradient id="bg" cx="24%" cy="30%" r="95%"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f1efff"/><stop offset="1" stop-color="#dcd7ff"/></radialGradient>`,
		nebula: '#b9b4ff', nebulaOp: 0.45, star: '#6E56CF', border: 'rgba(110,86,207,.28)',
		label: '#6E56CF', name: '#17133a', tag: '#4a4670', dot: '#6E56CF', orbit: 'rgba(110,86,207,.3)', moon: '#6E56CF',
	},
};

function stars(W, H, seed, count, rMin, rMax, cls) {
	const r = rng(seed);
	let s = '';
	for (let i = 0; i < count; i++) {
		const x = (r() * W).toFixed(1), y = (r() * H).toFixed(1), rad = (rMin + r() * (rMax - rMin)).toFixed(2);
		const tw = r() < 0.35 ? ` class="tw" style="animation-delay:-${(r() * 6).toFixed(2)}s;animation-duration:${(3 + r() * 4).toFixed(2)}s"` : '';
		// draw twice (x and x+W) so the drifting layer loops seamlessly
		s += `<circle cx="${x}" cy="${y}" r="${rad}"${tw}/><circle cx="${(+x + W).toFixed(1)}" cy="${y}" r="${rad}"${tw}/>`;
	}
	return `<g class="${cls}">${s}</g>`;
}

export function header({ theme, mobile }) {
	const t = THEMES[theme];
	const W = mobile ? 600 : 1200, H = mobile ? 440 : 340;
	const L = mobile
		? { astro: [330, 18, 230], planet: [420, -50, 210], orbit: [455, 135, 190, 48], tx: 32, label: 256, name: 318, nameSize: 52, t1: 364, t2: 396, tagSize: 21 }
		: { astro: [700, 36, 270], planet: [935, -46, 290], orbit: [905, 175, 330, 74], tx: 64, label: 112, name: 190, nameSize: 66, t1: 240, t2: 274, tagSize: 22 };
	const [ox, oy, orx, ory] = L.orbit;
	const orbitPath = `M ${ox - orx} ${oy} a ${orx} ${ory} 0 1 0 ${2 * orx} 0 a ${orx} ${ory} 0 1 0 ${-2 * orx} 0`;
	const t2 = 'agentic systems \u00b7 ex-founding engineer';
	const cursorX = L.tx + t2.length * L.tagSize * 0.613 + 10;

	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="title desc">
<title id="title">Mridul Kumar — senior full-stack engineer</title>
<desc id="desc">An astronaut drifts past a ringed planet in a starfield. Mridul Kumar, senior full-stack engineer: agentic systems, ex-founding engineer.</desc>
<defs>
${t.bg}
<radialGradient id="neb" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${t.nebula}" stop-opacity="${t.nebulaOp}"/><stop offset="1" stop-color="${t.nebula}" stop-opacity="0"/></radialGradient>
<linearGradient id="shoot" x1="0" x2="1"><stop offset="0" stop-color="${t.star}" stop-opacity="0"/><stop offset="1" stop-color="${t.star}" stop-opacity=".9"/></linearGradient>
<clipPath id="frame"><rect width="${W}" height="${H}" rx="18"/></clipPath>
<style>
@font-face{font-family:SM;font-weight:400;src:url(data:font/woff2;base64,${font400}) format('woff2')}
@font-face{font-family:SM;font-weight:700;src:url(data:font/woff2;base64,${font700}) format('woff2')}
text{font-family:SM,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.far{fill:${t.star};opacity:.45;animation:drift 220s linear infinite}
.mid{fill:${t.star};opacity:.7;animation:drift 130s linear infinite}
.near{fill:${t.star};opacity:.95;animation:drift 70s linear infinite}
@keyframes drift{to{transform:translateX(-${W}px)}}
.tw{animation:twinkle 4s ease-in-out infinite}
@keyframes twinkle{0%,100%{opacity:1}50%{opacity:.15}}
.astro{transform-box:fill-box;transform-origin:center;animation:float 8s ease-in-out infinite}
@keyframes float{0%,100%{transform:translate(0,0) rotate(-4deg)}50%{transform:translate(-6px,-12px) rotate(3deg)}}
.planet{transform-box:fill-box;transform-origin:center;animation:bob 14s ease-in-out infinite}
@keyframes bob{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(8px) rotate(-4deg)}}
.moon{offset-path:path('${orbitPath}');animation:orbit 18s linear infinite}
@keyframes orbit{to{offset-distance:100%}}
.shoot{animation:shoot 11s ease-in infinite;opacity:0}
@keyframes shoot{0%{transform:translate(-200px,0);opacity:0}2%{opacity:1}9%{transform:translate(${W + 200}px,0);opacity:0}100%{opacity:0;transform:translate(${W + 200}px,0)}}
.pulse{animation:pulse 2.4s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.25}}
.cursor{animation:blink 1.1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.moon{offset-distance:30%}.shoot{opacity:0}}
</style>
</defs>
<g clip-path="url(#frame)">
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<ellipse cx="${mobile ? 460 : 880}" cy="${mobile ? 130 : 170}" rx="${mobile ? 260 : 420}" ry="${mobile ? 180 : 220}" fill="url(#neb)"/>
${stars(W, H, 7, mobile ? 70 : 140, 0.4, 0.9, 'far')}
${stars(W, H, 21, mobile ? 30 : 60, 0.8, 1.4, 'mid')}
${stars(W, H, 99, mobile ? 8 : 16, 1.3, 2, 'near')}
<g transform="translate(0 ${mobile ? 60 : 70}) rotate(14)"><rect class="shoot" width="140" height="1.6" rx=".8" fill="url(#shoot)"/></g>
<image class="planet" href="${planet}" x="${L.planet[0]}" y="${L.planet[1]}" width="${L.planet[2]}" height="${L.planet[2]}" opacity="${theme === 'dark' ? 0.92 : 1}"/>
<path d="${orbitPath}" fill="none" stroke="${t.orbit}" stroke-width="1" stroke-dasharray="3 7" transform="rotate(-8 ${ox} ${oy})"/>
<image class="astro" href="${astro}" x="${L.astro[0]}" y="${L.astro[1]}" width="${L.astro[2]}" height="${L.astro[2]}"/>
<g transform="rotate(-8 ${ox} ${oy})"><circle class="moon" r="4.5" fill="${t.moon}"/></g>
<g>
<circle class="pulse" cx="${L.tx + 6}" cy="${L.label - 5}" r="5" fill="${t.dot}"/>
<text x="${L.tx + 20}" y="${L.label}" font-size="${mobile ? 15 : 15}" letter-spacing="3" fill="${t.label}">TRANSMISSION · PORTLAND, OR</text>
<text x="${L.tx}" y="${L.name}" font-size="${L.nameSize}" font-weight="700" fill="${t.name}">Mridul Kumar</text>
<text x="${L.tx}" y="${L.t1}" font-size="${L.tagSize}" fill="${t.tag}">senior full-stack engineer</text>
<text x="${L.tx}" y="${L.t2}" font-size="${L.tagSize}" fill="${t.tag}">agentic systems <tspan fill="${t.label}">·</tspan> ex-founding engineer</text>
<rect class="cursor" x="${cursorX}" y="${L.t2 - L.tagSize * 0.8}" width="${L.tagSize * 0.55}" height="${L.tagSize}" fill="${t.label}"/>
</g>
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="18" fill="none" stroke="${t.border}"/>
</svg>`;
}

export const VARIANTS = [
	{ theme: 'dark', mobile: false, file: 'header-dark.svg' },
	{ theme: 'light', mobile: false, file: 'header-light.svg' },
	{ theme: 'dark', mobile: true, file: 'header-mobile-dark.svg' },
	{ theme: 'light', mobile: true, file: 'header-mobile-light.svg' },
];

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
	const out = path.join(HERE, '..', 'assets');
	fs.mkdirSync(out, { recursive: true });
	for (const v of VARIANTS) {
		const svg = header(v);
		fs.writeFileSync(path.join(out, v.file), svg);
		console.log(`${v.file} ${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
	}
}
