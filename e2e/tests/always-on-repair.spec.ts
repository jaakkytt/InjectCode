import type { Script } from '../../src/shared/types'
import { expect, type Extension, test } from '../fixtures/extension'
import { ALWAYS_ON_SCRIPTS, SITE_A, TAB_A } from '../fixtures/scripts'

const REGISTERED_URL_PATTERNS = 2
const EDITED_SCRIPT: Script = {
    id: 'js-alpha',
    title: 'Alpha',
    secondaryText: '',
    content: 'console.log("alpha, edited")',
    runMode: 'always',
    type: 'js',
}
const RESTORED_TEXT = 'have been registered again'

test.describe('Always on repair', () => {
    test('popup registers Always on scripts again after Chrome dropped them', async ({ extension }) => {
        await seedAndDropRegistrations(extension)

        const popup = await extension.openPopup(TAB_A)

        await expect(popup.feedback()).toContainText(RESTORED_TEXT)
        expect(await extension.alwaysOnRegistrationCount()).toBe(REGISTERED_URL_PATTERNS)
    })

    test('options page registers Always on scripts again after Chrome dropped them', async ({ extension }) => {
        await seedAndDropRegistrations(extension)

        const options = await extension.openOptions()

        await expect(options.alwaysOnRestoredNotice()).toBeVisible()
        expect(await extension.alwaysOnRegistrationCount()).toBe(REGISTERED_URL_PATTERNS)
    })

    test('popup leaves current registrations alone and shows no notice', async ({ extension }) => {
        await seedRegistrations(extension)
        await extension.tagAlwaysOnRegistrations()

        const popup = await extension.openPopup(TAB_A)
        await popup.waitForAlwaysOnSync()

        expect(await extension.taggedAlwaysOnRegistrationCount()).toBe(REGISTERED_URL_PATTERNS)
        await expect(popup.feedback()).toBeHidden()
    })

    test('registrations follow a script change made while the popup is open', async ({ extension }) => {
        await seedRegistrations(extension)
        await extension.openPopup(TAB_A)

        await extension.seedScripts({ ...ALWAYS_ON_SCRIPTS, [SITE_A]: [EDITED_SCRIPT] })

        await expect.poll(() => extension.alwaysOnRegisteredCode()).toContain(EDITED_SCRIPT.content)
        expect(await extension.alwaysOnRegistrationCount()).toBe(REGISTERED_URL_PATTERNS)
    })
})

async function seedRegistrations(extension: Extension): Promise<void> {
    await extension.closeSetupPage()
    await extension.seedScripts(ALWAYS_ON_SCRIPTS)

    await expect.poll(() => extension.alwaysOnRegistrationCount()).toBe(REGISTERED_URL_PATTERNS)
    await extension.settleAlwaysOnSync()
}

async function seedAndDropRegistrations(extension: Extension): Promise<void> {
    await seedRegistrations(extension)
    await extension.dropAlwaysOnRegistrations()

    expect(await extension.alwaysOnRegistrationCount()).toBe(0)
}
