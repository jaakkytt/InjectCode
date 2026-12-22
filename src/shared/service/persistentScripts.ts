import { cyrb53 } from '../lib/hash/cyrb53'
import { storage } from './storageApi'
import { urlPatternMatcher } from './urlPatternMatcher'
import { isUserScriptsEnabled } from './userScripts'
import { Script, ScriptsByPattern } from '../types'
import { AlwaysOnTiming, DEFAULT_ALWAYS_ON_TIMING, readAlwaysOnTiming } from './settings/alwaysOnTiming'
import {
    LOCK_ALWAYS_ON_SYNC,
    SHARED_CODE,
    STORAGE_ALWAYS_ON_TIMING,
    STORAGE_SCRIPTS,
    USER_SCRIPT_ID,
} from '../constants'

let skipWarned = false

export interface PersistentScriptsState {
    scripts: ScriptsByPattern
    runAt: AlwaysOnTiming
}

export type PersistentScriptsSyncResult = 'unchanged' | 'registered' | 'restored' | 'notAllowed' | 'failed'

export interface PersistentScriptsSyncOptions {
    readState?: () => Promise<PersistentScriptsState>
}

export function wrapCssAsUserScript(css: string): string {
    return `(() => {
        const s = document.createElement('style');
        s.textContent = ${JSON.stringify(css)};
        (document.head ?? document.documentElement).appendChild(s);
    })();`
}

export function computeDesiredRegistrations(
    scripts: ScriptsByPattern,
    runAt: AlwaysOnTiming = DEFAULT_ALWAYS_ON_TIMING,
): chrome.userScripts.RegisteredUserScript[] {
    const sharedAlways = (scripts[SHARED_CODE] ?? []).filter(item => item.runMode === 'always')

    return Object.entries(scripts)
        .filter(([containerId]) => containerId !== SHARED_CODE)
        .flatMap(([pattern, items]): chrome.userScripts.RegisteredUserScript[] => {
            const ownAlways = items.filter(item => item.runMode === 'always')
            if (ownAlways.length === 0) {
                return []
            }

            const matcher = urlPatternMatcher(pattern)
            if (!matcher.valid) {
                return []
            }

            return [{
                id: idForPattern(pattern),
                matches: [pattern],
                runAt,
                world: 'USER_SCRIPT',
                worldId: USER_SCRIPT_ID,
                js: toScriptSources([...sharedAlways, ...ownAlways]),
            }]
        })
}

export function isRegistrationCurrent(
    desired: chrome.userScripts.RegisteredUserScript[],
    registered: chrome.userScripts.RegisteredUserScript[],
): boolean {
    if (desired.length !== registered.length) {
        return false
    }

    const registeredById = new Map(registered.map(script => [script.id, script]))

    return desired.every((wanted) => {
        const existing = registeredById.get(wanted.id)

        return existing !== undefined
            && existing.runAt === wanted.runAt
            && sameCode(existing.js ?? [], wanted.js ?? [])
    })
}

export function hasMissingRegistration(
    desired: chrome.userScripts.RegisteredUserScript[],
    registered: chrome.userScripts.RegisteredUserScript[],
): boolean {
    const registeredIds = new Set(registered.map(script => script.id))

    return desired.some(wanted => !registeredIds.has(wanted.id))
}

export async function readPersistentScriptsState(): Promise<PersistentScriptsState> {
    return {
        scripts: await storage.get(STORAGE_SCRIPTS, { [SHARED_CODE]: [] }),
        runAt: await readAlwaysOnTiming(),
    }
}

export function onPersistentScriptsStateChange(listener: () => void): () => void {
    function handleChange(changes: Record<string, chrome.storage.StorageChange>, areaName: string) {
        if (areaName === 'local' && (STORAGE_SCRIPTS in changes || STORAGE_ALWAYS_ON_TIMING in changes)) {
            listener()
        }
    }

    chrome.storage.onChanged.addListener(handleChange)

    return () => chrome.storage.onChanged.removeListener(handleChange)
}

export function syncPersistentScripts(
    { readState = readPersistentScriptsState }: PersistentScriptsSyncOptions = {},
): Promise<PersistentScriptsSyncResult> {
    return withSyncLock(async () => {
        if (!await isUserScriptsEnabled()) {
            if (!skipWarned) {
                console.warn('Skipped syncing Always on scripts: "Allow User Scripts" is turned off.')
                skipWarned = true
            }

            return 'notAllowed'
        }

        skipWarned = false

        try {
            const { scripts, runAt } = await readState()
            const desired = computeDesiredRegistrations(scripts, runAt)
            const registered = await chrome.userScripts.getScripts()

            if (isRegistrationCurrent(desired, registered)) {
                return 'unchanged'
            }

            await chrome.userScripts.unregister()
            if (desired.length > 0) {
                await chrome.userScripts.register(desired)
            }

            return hasMissingRegistration(desired, registered) ? 'restored' : 'registered'
        } catch (err) {
            console.error('Failed to sync persistent (always on) scripts:', err)

            return 'failed'
        }
    })
}

export function createSerializedPersistentScriptsSync(
    readState: () => Promise<PersistentScriptsState> = readPersistentScriptsState,
): () => Promise<PersistentScriptsSyncResult> {
    let running: Promise<PersistentScriptsSyncResult> | null = null
    let rerunRequested = false

    async function drain(): Promise<PersistentScriptsSyncResult> {
        let result: PersistentScriptsSyncResult
        do {
            rerunRequested = false
            result = await syncPersistentScripts({ readState })
        } while (rerunRequested)

        running = null

        return result
    }

    return function requestSync() {
        if (running) {
            rerunRequested = true
            return running
        }

        running = drain()
        return running
    }
}

function withSyncLock<T>(task: () => Promise<T>): Promise<T> {
    if (typeof navigator === 'undefined' || !navigator.locks) {
        return task()
    }

    return navigator.locks.request(LOCK_ALWAYS_ON_SYNC, task)
}

function sameCode(existing: chrome.userScripts.ScriptSource[], wanted: chrome.userScripts.ScriptSource[]): boolean {
    return existing.length === wanted.length && existing.every((source, index) => source.code === wanted[index].code)
}

function toScriptSources(items: Script[]): chrome.userScripts.ScriptSource[] {
    return items.map(item => ({
        code: item.type === 'css' ? wrapCssAsUserScript(item.content) : item.content,
    }))
}

function idForPattern(pattern: string): string {
    return `always-${cyrb53(pattern).toString(36)}`
}
