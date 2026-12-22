import type { Locator } from '@playwright/test'

import type { PopupPage } from '../pages/PopupPage'
import { expect, test } from '../fixtures/extension'
import { SCRIPTS, SITE_B, TAB_A } from '../fixtures/scripts'

const CODE_BLOCK = 'Delta'
const TYPED = 'X'

test.describe('title edit', () => {
    test('code block title stays in edit after a drag out of its field', async ({ extension }) => {
        await extension.seedScripts(SCRIPTS)

        const popup = await extension.openPopup(TAB_A)
        await popup.selectView('All Scripts')
        await popup.openCodeBlock(CODE_BLOCK)

        const header = popup.codeBlockHeader(CODE_BLOCK)
        await startEditing(popup, header)
        await popup.pressAndReleaseOver(popup.titleField(header), popup.saveTitleButton(header))

        await expectStillEditing(popup, header, `${CODE_BLOCK}${TYPED}`)
    })

    test('URL block title stays in edit after a drag out of its field', async ({ extension }) => {
        await extension.seedScripts(SCRIPTS)

        const popup = await extension.openPopup(TAB_A)
        await popup.selectView('All Scripts')

        const header = popup.urlBlockHeader(SITE_B)
        await startEditing(popup, header)
        await popup.pressAndReleaseOver(popup.titleField(header), popup.saveTitleButton(header))

        await expectStillEditing(popup, header, `${SITE_B}${TYPED}`)
    })

    test('code block title stays in edit after sliding off Save', async ({ extension }) => {
        await extension.seedScripts(SCRIPTS)

        const popup = await extension.openPopup(TAB_A)
        await popup.selectView('All Scripts')
        await popup.openCodeBlock(CODE_BLOCK)

        const header = popup.codeBlockHeader(CODE_BLOCK)
        await startEditing(popup, header)
        await popup.pressAndReleaseOver(popup.saveTitleButton(header), popup.titleField(header))

        await expectStillEditing(popup, header, `${CODE_BLOCK}${TYPED}`)
    })
})

async function startEditing(popup: PopupPage, header: Locator): Promise<void> {
    await popup.startTitleEdit(header)
    await popup.appendToTitle(header, TYPED)
}

async function expectStillEditing(popup: PopupPage, header: Locator, value: string): Promise<void> {
    await expect(header).toHaveAttribute('aria-expanded', 'true')
    await expect(popup.titleField(header)).toBeFocused()
    await expect(popup.titleField(header)).toHaveValue(value)
}
