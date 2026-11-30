import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { header, VARIANTS } from './build-header.mjs'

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

	// The README shows the committed files, so they must match the generator.
	test(`${name}: committed assets/${v.file} is up to date (run npm run build:header)`, () => {
		assert.equal(fs.readFileSync(new URL(`../assets/${v.file}`, import.meta.url), 'utf8'), svg)
	})
}
