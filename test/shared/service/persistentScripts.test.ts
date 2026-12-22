import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { SHARED_CODE, USER_SCRIPT_ID } from '../../../src/shared/constants'
import { Script, ScriptsByPattern } from '../../../src/shared/types'
import {
    computeDesiredRegistrations,
    createSerializedPersistentScriptsSync,
    isRegistrationCurrent,
    PersistentScriptsState,
    syncPersistentScripts,
    wrapCssAsUserScript,
} from '../../../src/shared/service/persistentScripts'

describe('wrapCssAsUserScript', () => {
    it('safely escapes css content containing quotes and backslashes into a JS string literal', () => {
        const css = 'body::after { content: "it\'s \\"quoted\\""; }'
        const code = wrapCssAsUserScript(css)

        expect(code).toContain('document.createElement(\'style\')')
        expect(code).toContain(JSON.stringify(css))
        expect(() => new Function(code)).not.toThrow()
    })

    it('appends the style to <head> when the page has one', () => {
        const page = fakeDocument({ withHead: true })

        new Function('document', wrapCssAsUserScript('body{}'))(page.document)

        expect(page.head.appendChild).toHaveBeenCalledWith({ textContent: 'body{}' })
        expect(page.root.appendChild).not.toHaveBeenCalled()
    })

    it('falls back to <html> before <head> exists, as at Document start', () => {
        const page = fakeDocument({ withHead: false })

        new Function('document', wrapCssAsUserScript('body{}'))(page.document)

        expect(page.root.appendChild).toHaveBeenCalledWith({ textContent: 'body{}' })
    })
})

describe('computeDesiredRegistrations', () => {
    it('registers a container that has an always-on item of its own', () => {
        const scripts: ScriptsByPattern = {
            'https://github.com/*': [makeItem({ id: 'a', runMode: 'always', type: 'js', content: 'a();' })],
        }

        const desired = computeDesiredRegistrations(scripts)

        expect(desired).toHaveLength(1)
        expect(desired[0].matches).toEqual(['https://github.com/*'])
        expect(desired[0].runAt).toBe('document_idle')
        expect(desired[0].world).toBe('USER_SCRIPT')
        expect(desired[0].worldId).toBe(USER_SCRIPT_ID)
        expect(desired[0].js).toEqual([{ code: 'a();' }])
    })

    it('omits containers with no always-on item, even if other items are active', () => {
        const scripts: ScriptsByPattern = {
            'https://github.com/*': [makeItem({ runMode: 'active' })],
        }

        expect(computeDesiredRegistrations(scripts)).toEqual([])
    })

    it('narrow read: a shared always-on item only rides along on containers that have their own always-on item', () => {
        const scripts: ScriptsByPattern = {
            [SHARED_CODE]: [makeItem({ id: 'shared-1', runMode: 'always', content: 'shared();' })],
            'https://has-always.com/*': [makeItem({ id: 'own-1', runMode: 'always', content: 'own();' })],
            'https://no-always.com/*': [
                makeItem({ id: 'other-1', runMode: 'active', content: 'inactive-for-auto();' }),
            ],
        }

        const desired = computeDesiredRegistrations(scripts)

        expect(desired).toHaveLength(1)
        expect(desired[0].matches).toEqual(['https://has-always.com/*'])
        expect(desired[0].js).toEqual([{ code: 'shared();' }, { code: 'own();' }])
    })

    it('never includes shared items that are not always-on, even when the container qualifies', () => {
        const scripts: ScriptsByPattern = {
            [SHARED_CODE]: [makeItem({ id: 'shared-active', runMode: 'active', content: 'shared();' })],
            'https://github.com/*': [makeItem({ id: 'own-1', runMode: 'always', content: 'own();' })],
        }

        const desired = computeDesiredRegistrations(scripts)

        expect(desired[0].js).toEqual([{ code: 'own();' }])
    })

    it('wraps css items as a style-injecting js snippet', () => {
        const scripts: ScriptsByPattern = {
            'https://github.com/*': [makeItem({ type: 'css', content: 'body{color:red}' })],
        }

        const desired = computeDesiredRegistrations(scripts)

        expect(desired[0]!.js![0]!.code).toBe(wrapCssAsUserScript('body{color:red}'))
    })

    it('skips containers keyed by an invalid match pattern', () => {
        const scripts: ScriptsByPattern = {
            'not-a-pattern': [makeItem({ runMode: 'always' })],
        }

        expect(computeDesiredRegistrations(scripts)).toEqual([])
    })

    it('produces a stable id for the same pattern and different ids for different patterns', () => {
        const scripts: ScriptsByPattern = {
            'https://github.com/*': [makeItem({ id: 'a', content: 'a();' })],
            'https://example.com/*': [makeItem({ id: 'b', content: 'b();' })],
        }

        const first = computeDesiredRegistrations(scripts)
        const second = computeDesiredRegistrations(scripts)

        const idFor = (list: typeof first, pattern: string) => list.find(r => r.matches?.[0] === pattern)?.id

        expect(idFor(first, 'https://github.com/*')).toBe(idFor(second, 'https://github.com/*'))
        expect(idFor(first, 'https://github.com/*')).not.toBe(idFor(first, 'https://example.com/*'))
    })

    it('registers every container with the given Always on timing', () => {
        const scripts: ScriptsByPattern = {
            'https://github.com/*': [makeItem({ id: 'a' })],
            'https://example.com/*': [makeItem({ id: 'b' })],
        }

        const desired = computeDesiredRegistrations(scripts, 'document_start')

        expect(desired.map(r => r.runAt)).toEqual(['document_start', 'document_start'])
    })

    it('builds short ids from safe characters only, whatever the pattern', () => {
        const scripts: ScriptsByPattern = {
            'https://*.example.com/some/very/long/path/with-🙂-and-%20/*': [makeItem()],
        }

        const [registration] = computeDesiredRegistrations(scripts)

        expect(registration.id).toMatch(/^always-[0-9a-z]{1,11}$/)
    })

    it('gives distinct ids to patterns whose 32-bit string hashes collide', () => {
        const scripts: ScriptsByPattern = {
            'https://example.com/Aa': [makeItem({ id: 'a' })],
            'https://example.com/BB': [makeItem({ id: 'b' })],
        }

        const ids = computeDesiredRegistrations(scripts).map(r => r.id)

        expect(ids).toHaveLength(2)
        expect(new Set(ids).size).toBe(2)
    })
})

describe('createSerializedPersistentScriptsSync', () => {
    const olderSnapshot: ScriptsByPattern = {
        'https://github.com/*': [makeItem({ content: 'old();' })],
    }
    const newerSnapshot: ScriptsByPattern = {
        'https://github.com/*': [makeItem({ content: 'new();' })],
        'https://example.com/*': [makeItem({ content: 'added();' })],
    }

    let fake: ReturnType<typeof createFakeUserScripts>
    let consoleError: ReturnType<typeof vi.spyOn>

    beforeEach(() => {
        fake = createFakeUserScripts()
        vi.stubGlobal('chrome', { userScripts: fake })
        consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    })

    afterEach(() => {
        consoleError.mockRestore()
        vi.unstubAllGlobals()
    })

    it('ends with the latest snapshot and no error when syncs overlap', async () => {
        const readState = vi.fn()
            .mockResolvedValueOnce({ scripts: olderSnapshot, runAt: 'document_idle' })
            .mockResolvedValue({ scripts: newerSnapshot, runAt: 'document_end' })

        const requestSync = createSerializedPersistentScriptsSync(readState)

        await Promise.all([requestSync(), requestSync()])

        expect(consoleError).not.toHaveBeenCalled()
        expect([...fake.registered.values()]).toEqual(computeDesiredRegistrations(newerSnapshot, 'document_end'))
    })

    it('coalesces a burst of requests during a sync into one follow-up', async () => {
        const readState = vi.fn().mockResolvedValue({ scripts: newerSnapshot, runAt: 'document_idle' })
        const requestSync = createSerializedPersistentScriptsSync(readState)

        await Promise.all([requestSync(), requestSync(), requestSync(), requestSync()])

        expect(readState).toHaveBeenCalledTimes(2)
    })

    it('runs a fresh sync for a request made after the previous one settled', async () => {
        const readState = vi.fn()
            .mockResolvedValueOnce({ scripts: olderSnapshot, runAt: 'document_idle' })
            .mockResolvedValue({ scripts: newerSnapshot, runAt: 'document_idle' })

        const requestSync = createSerializedPersistentScriptsSync(readState)

        await requestSync()
        await requestSync()

        expect(readState).toHaveBeenCalledTimes(2)
        expect([...fake.registered.values()]).toEqual(computeDesiredRegistrations(newerSnapshot))
    })

    it('logs a failed read and keeps serving later requests', async () => {
        const readState = vi.fn()
            .mockRejectedValueOnce(new Error('storage unavailable'))
            .mockResolvedValue({ scripts: newerSnapshot, runAt: 'document_idle' })

        const requestSync = createSerializedPersistentScriptsSync(readState)

        await expect(requestSync()).resolves.toBe('failed')
        await requestSync()

        expect(consoleError).toHaveBeenCalledTimes(1)
        expect([...fake.registered.values()]).toEqual(computeDesiredRegistrations(newerSnapshot))
    })

    it('reports the scripts as restored when Chrome had none of them', async () => {
        const readState = vi.fn().mockResolvedValue({ scripts: newerSnapshot, runAt: 'document_idle' })

        await expect(createSerializedPersistentScriptsSync(readState)()).resolves.toBe('restored')
    })

    it('reports a failure and logs when Chrome refuses the registration', async () => {
        fake.register = vi.fn().mockRejectedValue(new Error('Invalid match pattern'))
        const readState = vi.fn().mockResolvedValue({ scripts: newerSnapshot, runAt: 'document_idle' })

        await expect(createSerializedPersistentScriptsSync(readState)()).resolves.toBe('failed')
        expect(consoleError).toHaveBeenCalledTimes(1)
    })
})

describe('isRegistrationCurrent', () => {
    const scripts: ScriptsByPattern = {
        [SHARED_CODE]: [makeItem({ id: 'shared', content: 'shared();' })],
        'https://github.com/*': [makeItem({ id: 'a', content: 'a();' })],
        'https://example.com/*': [makeItem({ id: 'b', type: 'css', content: 'body{}' })],
    }
    const desired = computeDesiredRegistrations(scripts)

    it('accepts what Chrome reports back for the same registrations', () => {
        const reported = desired.map(script => ({ ...script, allFrames: false })).reverse()

        expect(isRegistrationCurrent(desired, reported)).toBe(true)
    })

    it('accepts a match pattern that Chrome reports in its own spelling', () => {
        const wanted = computeDesiredRegistrations({ 'https://EXAMPLE.com/Path*': [makeItem()] })
        const reported = [{ ...wanted[0], matches: ['https://example.com/Path*'] }]

        expect(isRegistrationCurrent(wanted, reported)).toBe(true)
    })

    it('accepts no registrations when none are wanted', () => {
        expect(isRegistrationCurrent([], [])).toBe(true)
    })

    it('rejects registrations that Chrome has dropped', () => {
        expect(isRegistrationCurrent(desired, [])).toBe(false)
    })

    it('rejects a missing URL pattern', () => {
        expect(isRegistrationCurrent(desired, desired.slice(1))).toBe(false)
    })

    it('rejects a leftover registration that is no longer wanted', () => {
        expect(isRegistrationCurrent(desired.slice(1), desired)).toBe(false)
    })

    it('rejects a registration for a different URL pattern', () => {
        const other = computeDesiredRegistrations({ 'https://other.com/*': [makeItem({ content: 'a();' })] })

        expect(isRegistrationCurrent(desired.slice(0, 1), other)).toBe(false)
    })

    it('rejects changed script code', () => {
        const edited = computeDesiredRegistrations({
            ...scripts,
            'https://github.com/*': [makeItem({ id: 'a', content: 'edited();' })],
        })

        expect(isRegistrationCurrent(edited, desired)).toBe(false)
    })

    it('rejects scripts in a different order', () => {
        const reordered = desired.map(script => ({ ...script, js: [...script.js!].reverse() }))

        expect(isRegistrationCurrent(desired, reordered)).toBe(false)
    })

    it('rejects a different Always on timing', () => {
        expect(isRegistrationCurrent(computeDesiredRegistrations(scripts, 'document_start'), desired)).toBe(false)
    })
})

describe('syncPersistentScripts', () => {
    const state: PersistentScriptsState = {
        scripts: {
            'https://github.com/*': [makeItem({ content: 'a();' })],
            'https://example.com/*': [makeItem({ content: 'b();' })],
        },
        runAt: 'document_idle',
    }
    const readState = () => Promise.resolve(state)
    const desired = computeDesiredRegistrations(state.scripts, state.runAt)

    let fake: ReturnType<typeof createFakeUserScripts>
    let consoleError: ReturnType<typeof vi.spyOn>
    let consoleWarn: ReturnType<typeof vi.spyOn>

    beforeEach(() => {
        fake = createFakeUserScripts()
        vi.stubGlobal('chrome', { userScripts: fake })
        consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
        consoleWarn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    })

    afterEach(() => {
        consoleError.mockRestore()
        consoleWarn.mockRestore()
        vi.unstubAllGlobals()
    })

    it('registers the scripts that Chrome dropped, as after an extension update', async () => {
        await syncPersistentScripts({ readState })
        fake.registered.clear()

        await expect(syncPersistentScripts({ readState })).resolves.toBe('restored')
        expect([...fake.registered.values()]).toEqual(desired)
    })

    it('leaves registrations that are already current untouched', async () => {
        await syncPersistentScripts({ readState })
        const unregister = vi.spyOn(fake, 'unregister')
        const register = vi.spyOn(fake, 'register')

        await expect(syncPersistentScripts({ readState })).resolves.toBe('unchanged')
        expect(unregister).not.toHaveBeenCalled()
        expect(register).not.toHaveBeenCalled()
    })

    it('replaces registrations after the stored scripts change', async () => {
        await syncPersistentScripts({ readState })
        const edited = { 'https://github.com/*': [makeItem({ content: 'edited();' })] }

        const result = await syncPersistentScripts({ readState: async () => ({ ...state, scripts: edited }) })

        expect(result).toBe('registered')
        expect([...fake.registered.values()]).toEqual(computeDesiredRegistrations(edited))
    })

    it('removes leftover registrations once no script is Always on', async () => {
        await syncPersistentScripts({ readState })

        const result = await syncPersistentScripts({ readState: async () => ({ ...state, scripts: {} }) })

        expect(result).toBe('registered')
        expect(fake.registered.size).toBe(0)
    })

    it('reports not allowed without reading the scripts while "Allow User Scripts" is off', async () => {
        fake.getScripts = vi.fn().mockRejectedValue(new Error('The userScripts API is not available'))
        const read = vi.fn(readState)

        await expect(syncPersistentScripts({ readState: read })).resolves.toBe('notAllowed')
        expect(read).not.toHaveBeenCalled()
    })

    it('warns once, not on every sync, while "Allow User Scripts" stays off', async () => {
        await syncPersistentScripts({ readState })
        fake.getScripts = vi.fn().mockRejectedValue(new Error('The userScripts API is not available'))

        await syncPersistentScripts({ readState })
        await syncPersistentScripts({ readState })

        expect(consoleWarn).toHaveBeenCalledTimes(1)
    })

    it('reports a failure and logs when the stored scripts cannot be read', async () => {
        const failingRead = () => Promise.reject(new Error('storage unavailable'))

        const result = await syncPersistentScripts({ readState: failingRead })

        expect(result).toBe('failed')
        expect(consoleError).toHaveBeenCalledTimes(1)
    })

    it('ends with the scripts read last when two extension pages sync at once', async () => {
        vi.stubGlobal('navigator', { locks: createFakeLocks() })
        const older = { 'https://github.com/*': [makeItem({ content: 'old();' })] }
        const newer = { 'https://github.com/*': [makeItem({ content: 'new();' })] }
        const read = vi.fn()
            .mockResolvedValueOnce({ ...state, scripts: older })
            .mockResolvedValue({ ...state, scripts: newer })

        await Promise.all([syncPersistentScripts({ readState: read }), syncPersistentScripts({ readState: read })])

        expect(consoleError).not.toHaveBeenCalled()
        expect([...fake.registered.values()]).toEqual(computeDesiredRegistrations(newer))
    })

    it('fails with a duplicate id when two syncs overlap without a lock, the case the lock prevents', async () => {
        vi.stubGlobal('navigator', {})

        const results = await Promise.all([
            syncPersistentScripts({ readState }),
            syncPersistentScripts({ readState }),
        ])

        expect(results).toContain('failed')
    })
})

function makeItem(overrides: Partial<Script> = {}): Script {
    return {
        id: overrides.id ?? 'item-id',
        title: overrides.title ?? 'item-title',
        secondaryText: overrides.secondaryText ?? '',
        content: overrides.content ?? '',
        runMode: overrides.runMode ?? 'always',
        type: overrides.type ?? 'js',
    }
}

function yieldToEventLoop(): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, 0))
}

function createFakeUserScripts() {
    const registered = new Map<string, chrome.userScripts.RegisteredUserScript>()

    async function register(scripts: chrome.userScripts.RegisteredUserScript[]) {
        await yieldToEventLoop()

        const ids = scripts.map(script => script.id)
        const duplicate = ids.find((id, index) => registered.has(id) || ids.indexOf(id) !== index)
        if (duplicate) {
            throw new Error(`Duplicate script ID '${duplicate}'`)
        }

        scripts.forEach(script => registered.set(script.id, script))
    }

    async function unregister() {
        await yieldToEventLoop()
        registered.clear()
    }

    async function getScripts() {
        return [...registered.values()]
    }

    return { registered, register, unregister, getScripts }
}

function createFakeLocks() {
    let queue: Promise<unknown> = Promise.resolve()

    function request<T>(_name: string, task: () => Promise<T>): Promise<T> {
        const result = queue.then(task)
        queue = result.catch(() => undefined)

        return result
    }

    return { request }
}

function fakeDocument({ withHead }: { withHead: boolean }) {
    const head = { appendChild: vi.fn() }
    const root = { appendChild: vi.fn() }
    const document = {
        head: withHead ? head : null,
        documentElement: root,
        createElement: () => ({}),
    }

    return { document, head, root }
}
