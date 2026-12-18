import type { ScriptsByPattern } from '../../src/shared/types'
import { expect, test } from '../fixtures/extension'
import { SCRIPTS, SHARED, SITE_A, TAB_A } from '../fixtures/scripts'

const LONG_TITLE = 'A script title long enough to wrap over several lines'
const WIDE_SCRIPTS: ScriptsByPattern = {
    [SHARED]: [],
    [SITE_A]: [
        { id: 'js-wide', title: 'Wide', secondaryText: '', content: wideLines(), runMode: 'active', type: 'js' },
    ],
}
const LONG_TITLE_SCRIPTS: ScriptsByPattern = {
    [SHARED]: [],
    [SITE_A]: [
        { id: 'js-titled', title: LONG_TITLE, secondaryText: '', content: wideLines(), runMode: 'active', type: 'js' },
    ],
}

test.describe('maximized code block', () => {
    test('fills the popup and restores the list where it was', async ({ extension }) => {
        await extension.seedScripts(SCRIPTS)

        const popup = await extension.openPopup(TAB_A)
        await popup.openCodeBlock('Filler 5')
        await popup.scrollToMiddle(popup.codeBlockHeader('Filler 5'))
        const listTop = await popup.headerTop(popup.codeBlockHeader('Filler 5'))

        await popup.maximize('Filler 5')
        await expect(popup.headerBar()).toBeHidden()
        await expect(popup.footerBar()).toBeHidden()
        await expect(popup.urlBlockHeader(SITE_A)).toBeHidden()
        await expect(popup.codeBlockHeader('Filler 4')).toBeHidden()
        const editorBottom = (await popup.verticalSpan(popup.editorFrame('Filler 5'))).bottom
        expect(editorBottom).toBeGreaterThan(await popup.viewportHeight() - 20)

        await popup.restoreList('Filler 5')
        await expect(popup.codeBlockHeader('Filler 4')).toBeVisible()
        expect(await popup.headerTop(popup.codeBlockHeader('Filler 5'))).toBe(listTop)
    })

    test('grows with a long script under its pinned header', async ({ extension }) => {
        await extension.seedScripts(SCRIPTS)

        const popup = await extension.openPopup(TAB_A)
        await popup.openCodeBlock('Beta')
        await popup.maximize('Beta')
        await popup.scrollPage(2000)

        const editorBottom = (await popup.verticalSpan(popup.editorFrame('Beta'))).bottom
        expect(await popup.headerTop(popup.codeBlockHeader('Beta'))).toBe(0)
        expect(editorBottom).toBeGreaterThan(await popup.viewportHeight())
    })

    test('keeps Restore clear of a header that wraps its title', async ({ extension }) => {
        await extension.seedScripts(LONG_TITLE_SCRIPTS)

        const popup = await extension.openPopup(TAB_A)
        await popup.page.setViewportSize({ width: 400, height: 500 })
        await popup.openCodeBlock(LONG_TITLE)
        await popup.maximize(LONG_TITLE)
        await popup.scrollPage(500)

        const header = await popup.verticalSpan(popup.codeBlockHeader(LONG_TITLE))
        const button = await popup.verticalSpan(popup.restoreButton(LONG_TITLE))
        expect(header.bottom - header.top).toBeGreaterThan(48)
        expect(button.top).toBeGreaterThanOrEqual(header.bottom)
    })

    test('stays open and maximized when its header is clicked', async ({ extension }) => {
        await extension.seedScripts(SCRIPTS)

        const popup = await extension.openPopup(TAB_A)
        await popup.openCodeBlock('Alpha')
        await popup.maximize('Alpha')

        await popup.codeBlockHeader('Alpha').click()
        await expect(popup.codeBlockHeader('Alpha')).toHaveAttribute('aria-expanded', 'true')
        await expect(popup.restoreButton('Alpha')).toBeVisible()
    })

    test('keeps showing the same lines when maximized and restored', async ({ extension }) => {
        await extension.seedScripts(SCRIPTS)

        const popup = await extension.openPopup(TAB_A)
        await popup.openCodeBlock('Beta')
        await popup.scrollEditor('Beta', 1000)
        await popup.maximize('Beta')
        expect(await popup.pageScrollY()).toBe(1000)

        await popup.scrollPage(1500)
        await popup.restoreList('Beta')
        expect((await popup.editorState('Beta')).scrollTop).toBe(1500)
    })

    test('keeps the sideways position when maximized and restored', async ({ extension }) => {
        await extension.seedScripts(WIDE_SCRIPTS)

        const popup = await extension.openPopup(TAB_A)
        await popup.openCodeBlock('Wide')
        await popup.scrollEditorSideways('Wide', 200)
        await popup.maximize('Wide')
        expect(await popup.pageScrollX()).toBe(200)

        await popup.scrollPageSideways(300)
        await popup.restoreList('Wide')
        expect((await popup.editorState('Wide')).scrollLeft).toBe(300)
    })

    test('keeps the start of a line clear of the line numbers', async ({ extension }) => {
        await extension.seedScripts(WIDE_SCRIPTS)

        const popup = await extension.openPopup(TAB_A)
        await popup.openCodeBlock('Wide')
        await popup.maximize('Wide')
        await popup.focusEditorEnd('Wide')
        await expect.poll(() => popup.pageScrollX()).toBeGreaterThan(0)

        await popup.page.keyboard.press('Home')
        await expect.poll(() => popup.pageScrollX()).toBe(0)
    })

    test('starts the first line right below the open search box', async ({ extension }) => {
        await extension.seedScripts(SCRIPTS)

        const popup = await extension.openPopup(TAB_A)
        await popup.openCodeBlock('Alpha')
        await popup.maximize('Alpha')
        await popup.openSearchBox('Alpha')

        const searchBox = await popup.verticalSpan(popup.searchBox('Alpha'))
        const firstLine = await popup.verticalSpan(popup.firstEditorLine('Alpha'))
        expect(firstLine.top - searchBox.bottom).toBeLessThan(10)
    })

    test('keeps the undo history of the editor', async ({ extension }) => {
        await extension.seedScripts(SCRIPTS)

        const popup = await extension.openPopup(TAB_A)
        await popup.openCodeBlock('Alpha')
        await popup.focusEditorEnd('Alpha')
        await popup.page.keyboard.type(' typed')
        await popup.maximize('Alpha')

        await expect(popup.codeBlockEditor('Alpha')).toBeFocused()
        await popup.page.keyboard.press('Control+z')
        await expect(popup.codeBlockEditor('Alpha')).toHaveValue('console.log("alpha")')
    })

    test('puts the list back where it was when deleted', async ({ extension }) => {
        await extension.seedScripts(SCRIPTS)

        const popup = await extension.openPopup(TAB_A)
        await popup.openCodeBlock('Filler 3')
        await popup.scrollToMiddle(popup.codeBlockHeader('Filler 3'))
        const listTop = await popup.headerTop(popup.codeBlockHeader('Filler 2'))

        await popup.maximize('Filler 3')
        await popup.deleteCodeBlock('Filler 3')

        await expect(popup.codeBlockHeader('Filler 2')).toBeVisible()
        expect(await popup.headerTop(popup.codeBlockHeader('Filler 2'))).toBe(listTop)
    })

    test('comes back after reopening the popup', async ({ extension }) => {
        await extension.seedScripts(SCRIPTS)
        await extension.setRestoreMode('sameHost')

        const popup = await extension.openPopup(TAB_A)
        await popup.openCodeBlock('Alpha')
        await popup.maximize('Alpha')
        await popup.close()

        const reopened = await extension.openPopup(TAB_A)
        await expect(reopened.restoreButton('Alpha')).toBeVisible()
        await expect(reopened.footerBar()).toBeHidden()
    })

    test('toggles with the keybinding set on the options page', async ({ extension }) => {
        await extension.seedScripts(SCRIPTS)

        const options = await extension.openOptions()
        await options.pressInKeybindingField('Maximize keybinding', 'Control+m')
        await expect(options.keybindingField('Maximize keybinding')).toHaveValue('Ctrl+M')
        await options.close()

        const popup = await extension.openPopup(TAB_A)
        await popup.openCodeBlock('Alpha')
        await popup.focusEditorEnd('Alpha')
        await popup.page.keyboard.press('Control+m')
        await expect(popup.restoreButton('Alpha')).toBeVisible()
        await popup.page.keyboard.press('Control+m')
        await expect(popup.maximizeButton('Alpha')).toBeVisible()
    })

    test('Backspace clears the maximize keybinding again', async ({ extension }) => {
        const options = await extension.openOptions()
        await options.pressInKeybindingField('Maximize keybinding', 'Control+m')
        await options.pressInKeybindingField('Maximize keybinding', 'Backspace')

        await expect(options.keybindingField('Maximize keybinding')).toHaveValue('')
    })
})

test.describe('maximize button', () => {
    test.use({ showScrollbars: true })

    test('sits beside the scrollbar of a long script', async ({ extension }) => {
        await extension.seedScripts(SCRIPTS)

        const popup = await extension.openPopup(TAB_A)
        await popup.selectView('All Scripts')
        await popup.openCodeBlock('Beta')

        const scrollbar = await popup.editorScrollbarSpan('Beta')
        const button = await popup.horizontalSpan(popup.maximizeButton('Beta'))

        expect(scrollbar.right - scrollbar.left).toBeGreaterThan(0)
        expect(button.right).toBeLessThanOrEqual(scrollbar.left)
    })

    test('stays clear of the open search box', async ({ extension }) => {
        await extension.seedScripts(SCRIPTS)

        const popup = await extension.openPopup(TAB_A)
        await popup.selectView('All Scripts')
        await popup.openCodeBlock('Alpha')
        await popup.openSearchBox('Alpha')

        const searchBox = await popup.horizontalSpan(popup.searchBox('Alpha'))
        const button = await popup.horizontalSpan(popup.maximizeButton('Alpha'))

        expect(searchBox.right).toBeLessThanOrEqual(button.left)
    })

    test('keeps a short script from scrolling sideways', async ({ extension }) => {
        await extension.seedScripts(SCRIPTS)

        const popup = await extension.openPopup(TAB_A)
        await popup.selectView('All Scripts')
        await popup.openCodeBlock('Alpha')
        expect(await popup.editorSidewaysOverflow('Alpha')).toBe(0)

        await popup.maximize('Alpha')
        expect(await popup.pageSidewaysOverflow()).toBe(0)
    })
})

function wideLines(): string {
    return Array.from({ length: 40 }, (_, index) => `console.log('line ${index + 1} ${'wide '.repeat(40)}')`).join('\n')
}
