import type { Locator } from '@playwright/test'

import type { PinSetting } from '../pages/OptionsPage'
import type { PopupPage } from '../pages/PopupPage'
import { SCRIPTS, TAB_A } from '../fixtures/scripts'
import { expect, type Extension, test } from '../fixtures/extension'

const SORTED_FIRST_SITE = '*://0.example/*'
const SORTED_LAST_SITE = '*://z.example/*'
const FAR_DOWN = 500
const SHORT_POPUP = { width: 620, height: 250 }

test.describe('Pinned bars', () => {
    test('pinned header stays in view after scrolling down', async ({ extension }) => {
        const popup = await openWithPin(extension, 'Pin header')
        await popup.scrollPage(FAR_DOWN)

        await expect(popup.headerBar()).toBeInViewport({ ratio: 1 })
    })

    test('pinned footer is in view before scrolling down', async ({ extension }) => {
        const popup = await openWithPin(extension, 'Pin footer')

        await expect(popup.runAllButton()).toBeInViewport({ ratio: 1 })
        expect(await popup.pageScrollY()).toBe(0)
    })

    test('URL block added below the view lands above the pinned footer', async ({ extension }) => {
        const popup = await openWithPin(extension, 'Pin footer')
        await popup.createUrlBlock(SORTED_LAST_SITE)

        await expect.poll(() => gapBetween(popup, popup.urlBlockHeader(SORTED_LAST_SITE), popup.footerBar()))
            .toBeGreaterThanOrEqual(0)
    })

    test('URL block added above the view lands below the pinned header', async ({ extension }) => {
        const popup = await openWithPin(extension, 'Pin header')
        await popup.scrollPage(FAR_DOWN)
        await popup.createUrlBlock(SORTED_FIRST_SITE)

        await expect.poll(() => gapBetween(popup, popup.headerBar(), popup.urlBlockHeader(SORTED_FIRST_SITE)))
            .toBeGreaterThanOrEqual(0)
    })

    test('short popup unpins both bars along with their band and scroll room', async ({ extension }) => {
        const popup = await openWithPin(extension, 'Pin header', 'Pin footer')
        await popup.page.setViewportSize(SHORT_POPUP)
        await popup.scrollPage(FAR_DOWN)

        await expect(popup.headerBar()).not.toBeInViewport()
        expect(await popup.pageBackgroundImage()).toBe('none')
        expect(await popup.pageScrollPadding()).toEqual({ top: 0, bottom: 0 })
    })
})

async function openWithPin(extension: Extension, ...settings: PinSetting[]): Promise<PopupPage> {
    await extension.seedScripts(SCRIPTS)

    const options = await extension.openOptions()
    for (const setting of settings) {
        await options.turnOn(setting)
    }
    await options.close()

    const popup = await extension.openPopup(TAB_A)
    await popup.selectView('All Scripts')

    return popup
}

async function gapBetween(popup: PopupPage, upper: Locator, lower: Locator): Promise<number> {
    const [upperSpan, lowerSpan] = await Promise.all([popup.verticalSpan(upper), popup.verticalSpan(lower)])

    return lowerSpan.top - upperSpan.bottom
}
