import { test } from 'node:test'
import assert from 'node:assert/strict'
import { header } from './build-header.mjs'

const VARIANTS = [
	{ theme: 'dark', mobile: false },
	{ theme: 'light', mobile: false },
	{ theme: 'dark', mobile: true },
	{ theme: 'light', mobile: true },
]

for (const v of VARIANTS) {
	const name = `${v.theme}${v.mobile ? ' mobile' : ''}`
	const svg = header(v)

	test(`${name}: under 300 KB`, () => {
		assert.ok(Buffer.byteLength(svg) <= 300 * 1024)
	})

	test(`${name}: no scripts or external fetches`, () => {
		assert.ok(!svg.includes('<script'))
		assert.ok(!svg.includes('foreignObject'))
		for (const m of svg.matchAll(/https?:\/\/[^\s"')]+/g)) {
			assert.equal(m[0], 'http://www.w3.org/2000/svg')
		}
		for (const m of svg.matchAll(/(?:href="|url\()([^"')]*)/g)) {
			assert.ok(/^(data:|#)/.test(m[1]), m[1].slice(0, 40))
		}
	})

	test(`${name}: honours reduced motion`, () => {
		assert.ok(svg.includes('prefers-reduced-motion:reduce'))
	})

	test(`${name}: accessible`, () => {
		assert.ok(svg.includes('<title id="title">Mridul Kumar — senior full-stack engineer</title>'))
		assert.ok(svg.includes('<desc'))
	})

	test(`${name}: approved copy`, () => {
		for (const s of ['agentic systems', 'ex-founding engineer', 'Mridul Kumar', 'TRANSMISSION · PORTLAND, OR']) {
			assert.ok(svg.includes(s), s)
		}
	})

	test(`${name}: fonts and art embedded`, () => {
		assert.equal(svg.split('data:font/woff2;base64,').length - 1, 2)
		assert.equal(svg.split('data:image/webp;base64,').length - 1, 2)
	})

	test(`${name}: deterministic`, () => {
		assert.equal(header(v), svg)
	})
}
