import { type BrowserContext, type Page, test as base, type Worker } from '@playwright/test'

import type { ViewRestoreMode } from '../../src/shared/service/settings/viewRestoreMode'
import type { ScriptsByPattern } from '../../src/shared/types'
import { OptionsPage } from '../pages/OptionsPage'
import { PopupPage } from '../pages/PopupPage'
import { LOCK_ALWAYS_ON_SYNC, STORAGE_SCRIPTS, STORAGE_VIEW_RESTORE_MODE } from '../../src/shared/constants'
import { cloneProfileTemplate, launchWithExtension, removeProfile, templateExtensionId } from './profile'

export interface BrowserTab {
    id: number
    url: string
}

interface ExtensionFixtures {
    showScrollbars: boolean
    extension: Extension
}

export class Extension {
    private userDataDir: string
    private context: BrowserContext
    private extensionId: string
    private showScrollbars: boolean

    private constructor(userDataDir: string, context: BrowserContext, extensionId: string, showScrollbars: boolean) {
        this.userDataDir = userDataDir
        this.context = context
        this.extensionId = extensionId
        this.showScrollbars = showScrollbars
    }

    static async launch(showScrollbars: boolean): Promise<Extension> {
        const userDataDir = cloneProfileTemplate()
        const context = await launchWithExtension(userDataDir, showScrollbars)
        return new Extension(userDataDir, context, templateExtensionId(), showScrollbars)
    }

    async dispose(): Promise<void> {
        await this.context.close()
        removeProfile(this.userDataDir)
    }

    async restartBrowser(): Promise<void> {
        await this.context.close()
        this.context = await launchWithExtension(this.userDataDir, this.showScrollbars)
    }

    async seedScripts(scripts: ScriptsByPattern): Promise<void> {
        await this.setStorage(STORAGE_SCRIPTS, scripts)
    }

    async setRestoreMode(mode: ViewRestoreMode): Promise<void> {
        await this.setStorage(STORAGE_VIEW_RESTORE_MODE, mode)
    }

    async openPopup(browserTab: BrowserTab): Promise<PopupPage> {
        const page = await this.context.newPage()
        await page.addInitScript(stubActiveTab, browserTab)
        await page.goto(`chrome-extension://${this.extensionId}/popup.html`)

        const popup = new PopupPage(page)
        await popup.waitForLists()

        return popup
    }

    async openOptions(): Promise<OptionsPage> {
        const page = await this.context.newPage()
        await page.goto(`chrome-extension://${this.extensionId}/options.html`)

        const options = new OptionsPage(page)
        await options.waitForSettings()

        return options
    }

    async alwaysOnRegistrationCount(): Promise<number> {
        const serviceWorker = await this.serviceWorker()

        return serviceWorker.evaluate(async () => (await chrome.userScripts.getScripts()).length)
    }

    async closeSetupPage(): Promise<void> {
        const isSetupPage = (page: Page) => page.url() === `chrome-extension://${this.extensionId}/options.html`

        await expect.poll(() => this.context.pages().some(isSetupPage)).toBe(true)

        for (const page of this.context.pages().filter(isSetupPage)) {
            await page.close()
        }
    }

    async settleAlwaysOnSync(): Promise<void> {
        const serviceWorker = await this.serviceWorker()

        await serviceWorker.evaluate(async (lock) => {
            await navigator.locks.request(lock, () => undefined)
            await navigator.locks.request(lock, () => undefined)
        }, LOCK_ALWAYS_ON_SYNC)
    }

    async alwaysOnRegisteredCode(): Promise<string[]> {
        const serviceWorker = await this.serviceWorker()

        return serviceWorker.evaluate(async () => {
            const scripts = await chrome.userScripts.getScripts()
            return scripts.flatMap(script => script.js ?? []).map(source => source.code ?? '')
        })
    }

    async tagAlwaysOnRegistrations(): Promise<void> {
        const serviceWorker = await this.serviceWorker()

        await serviceWorker.evaluate(async () => {
            const scripts = await chrome.userScripts.getScripts()
            await chrome.userScripts.update(scripts.map(script => ({ id: script.id, allFrames: true })))
        })
    }

    async taggedAlwaysOnRegistrationCount(): Promise<number> {
        const serviceWorker = await this.serviceWorker()

        return serviceWorker.evaluate(async () => {
            const scripts = await chrome.userScripts.getScripts()
            return scripts.filter(script => script.allFrames).length
        })
    }

    async dropAlwaysOnRegistrations(): Promise<void> {
        const serviceWorker = await this.serviceWorker()
        await serviceWorker.evaluate(() => chrome.userScripts.unregister())
    }

    private async setStorage(key: string, value: unknown): Promise<void> {
        const serviceWorker = await this.serviceWorker()
        await serviceWorker.evaluate(([k, v]) => chrome.storage.local.set({ [k]: v }), [key, value] as const)
    }

    private async serviceWorker(): Promise<Worker> {
        const [existing] = this.context.serviceWorkers()

        return existing ?? await this.context.waitForEvent('serviceworker')
    }
}

export const test = base.extend<ExtensionFixtures>({
    showScrollbars: [false, { option: true }],
    extension: async ({ showScrollbars }, use) => {
        const extension = await Extension.launch(showScrollbars)
        await use(extension)
        await extension.dispose()
    },
})

export const expect = test.expect

function stubActiveTab(browserTab: BrowserTab) {
    const activeTab = { id: browserTab.id, url: browserTab.url, active: true } as chrome.tabs.Tab
    chrome.tabs.query = async () => [activeTab]
}
