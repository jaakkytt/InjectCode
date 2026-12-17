import { expect, test } from '../fixtures/extension'
import { SCRIPTS, TAB_A } from '../fixtures/scripts'

test.describe('autosave status', () => {
    test('opens a notch in the border while unsaved and closes it after saving', async ({ extension }) => {
        await extension.seedScripts(SCRIPTS)

        const popup = await extension.openPopup(TAB_A)
        await popup.selectView('All Scripts')
        await popup.openCodeBlock('Alpha')
        await popup.focusEditorEnd('Alpha')
        expect(await popup.statusNotchWidth('Alpha')).toBeLessThan(1)

        await popup.page.keyboard.type('x')
        await expect.poll(() => popup.statusNotchWidth('Alpha')).toBeGreaterThan(1)

        await popup.codeBlockEditor('Alpha').blur()
        await expect.poll(() => popup.statusNotchWidth('Alpha')).toBeLessThan(1)
    })

    test('shows the status in the border colour while the cursor is in the editor', async ({ extension }) => {
        await extension.seedScripts(SCRIPTS)

        const popup = await extension.openPopup(TAB_A)
        await popup.selectView('All Scripts')
        await popup.openCodeBlock('Alpha')
        await popup.focusEditorEnd('Alpha')

        const borderColor = await popup.editorBorderColor('Alpha')

        await expect(popup.statusNotch('Alpha')).toHaveCSS('color', borderColor)
    })
})
