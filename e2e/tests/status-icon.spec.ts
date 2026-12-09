import { expect, test } from '../fixtures/extension'
import { SCRIPTS, TAB_A } from '../fixtures/scripts'

const SHORT_CODE_BLOCK = 'Alpha'
const LONG_CODE_BLOCK = 'Beta'

test.use({ showScrollbars: true })

test.describe('autosave status icon', () => {
    test('sits beside the scrollbar of a long script', async ({ extension }) => {
        await extension.seedScripts(SCRIPTS)

        const popup = await extension.openPopup(TAB_A)
        await popup.selectView('All Scripts')
        await popup.openCodeBlock(LONG_CODE_BLOCK)

        const scrollbar = await popup.editorScrollbarSpan(LONG_CODE_BLOCK)
        const icon = await popup.horizontalSpan(popup.statusIcon(LONG_CODE_BLOCK))

        expect(scrollbar.right - scrollbar.left).toBeGreaterThan(0)
        expect(icon.right).toBeLessThanOrEqual(scrollbar.left)
    })

    test('stays clear of the open search box', async ({ extension }) => {
        await extension.seedScripts(SCRIPTS)

        const popup = await extension.openPopup(TAB_A)
        await popup.selectView('All Scripts')
        await popup.openCodeBlock(SHORT_CODE_BLOCK)
        await popup.openSearchBox(SHORT_CODE_BLOCK)
        await popup.waitForStatusIconFade(SHORT_CODE_BLOCK)

        const searchBox = await popup.horizontalSpan(popup.searchBox(SHORT_CODE_BLOCK))
        const icon = await popup.horizontalSpan(popup.statusIcon(SHORT_CODE_BLOCK))

        expect(searchBox.right).toBeLessThanOrEqual(icon.left)
    })

    test('takes the editor border colour while the cursor is in the editor', async ({ extension }) => {
        await extension.seedScripts(SCRIPTS)

        const popup = await extension.openPopup(TAB_A)
        await popup.selectView('All Scripts')
        await popup.openCodeBlock(SHORT_CODE_BLOCK)
        await popup.focusEditorEnd(SHORT_CODE_BLOCK)
        await popup.waitForStatusIconFade(SHORT_CODE_BLOCK)

        const borderColor = await popup.editorBorderColor(SHORT_CODE_BLOCK)

        await expect(popup.statusIcon(SHORT_CODE_BLOCK)).toHaveCSS('color', borderColor)
    })
})
