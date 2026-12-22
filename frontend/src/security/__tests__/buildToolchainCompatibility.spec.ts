import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = resolve(process.cwd(), '..')
const read = (path: string) => readFileSync(resolve(root, path), 'utf8')
const packageJson = JSON.parse(read('frontend/package.json'))

describe('build toolchain compatibility', () => {
  it('uses a Go release with the GO-2026-6859 net/http fix', () => {
    const version = /^go (\d+)\.(\d+)\.(\d+)$/m.exec(read('backend/go.mod'))
    expect(version).not.toBeNull()
    const [major, minor, patch] = version!.slice(1).map(Number)
    expect(major).toBe(1)
    expect(minor).toBeGreaterThanOrEqual(27)
    if (minor === 27) expect(patch).toBeGreaterThanOrEqual(4)
  })

  it('declares the Node minimum for Vue I18n and jsdom loading ESM-only parse5', () => {
    expect(packageJson.dependencies['vue-i18n']).toBe('^11.4.25')
    expect(packageJson.devDependencies['@intlify/message-compiler']).toBe('11.4.25')
    expect(packageJson.pnpm.overrides['parse5@>=7.0.0 <8.1.1']).toBe('8.1.1')
    expect(packageJson.engines?.node).toBe('>=22.12.0')
  })

  it.each(['backend-ci.yml', 'security-scan.yml', 'release.yml'])(
    '%s selects a supported Node runtime for every install/build/audit job',
    (workflow) => {
      const versions = [...read(`.github/workflows/${workflow}`).matchAll(/node-version:\s*['"]?(\d+)(?:\.(\d+))?/g)]
      expect(versions.length).toBeGreaterThan(0)
      for (const [, major, minor] of versions) {
        expect(Number(major)).toBeGreaterThanOrEqual(22)
        // A major-only selector resolves to the latest patch on the runner.
        if (major === '22' && minor !== undefined) expect(Number(minor)).toBeGreaterThanOrEqual(12)
      }
    },
  )

  it.each(['Dockerfile', 'deploy/Dockerfile'])(
    '%s defaults to the declared Go toolchain and a supported Node runtime',
    (dockerfile) => {
      const source = read(dockerfile)
      const goVersion = /^go (\d+\.\d+\.\d+)$/m.exec(read('backend/go.mod'))?.[1]
      expect(goVersion).toBeDefined()
      expect(source).toContain(`ARG GOLANG_IMAGE=golang:${goVersion}-alpine`)
      const nodeVersion = /ARG NODE_IMAGE=node:(\d+)/.exec(source)?.[1]
      expect(Number(nodeVersion)).toBeGreaterThanOrEqual(22)
    },
  )
})
