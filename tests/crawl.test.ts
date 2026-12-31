import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { runCrawl } from '@server/crawl'

describe('runCrawl', () => {
	let server: Server

	afterEach(() => {
		server?.close()
		vi.unstubAllEnvs()
	})

	it('reports a missing title when only an inline SVG has one', async () => {
		vi.stubEnv('OPENSEO_ALLOW_PRIVATE', 'true')
		server = createServer((req, res) => {
			if (req.url !== '/') {
				res.writeHead(404).end()

				return
			}
			res.writeHead(200, { 'content-type': 'text/html' })
			res.end('<html><head></head><body><svg><title>Phone</title></svg></body></html>')
		})
		await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
		const { port } = server.address() as AddressInfo
		const report = await runCrawl(`http://127.0.0.1:${port}/`, { maxPages: 1 })

		expect(report.pages[0].title).toBe('')
		expect(report.pages[0].issues).toContain('missing-title')
	})
})
