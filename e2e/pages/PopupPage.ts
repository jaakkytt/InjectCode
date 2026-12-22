import { expect, type Locator, type Page } from '@playwright/test'

import { LOCK_ALWAYS_ON_SYNC } from '../../src/shared/constants'

const DRAG_STEPS = 12

export type ViewName = 'Currently Matching' | 'All Scripts'

export interface EditorState {
    selectionStart: number
    selectionEnd: number
    scrollTop: number
    scrollLeft: number
}

export interface HorizontalSpan {
    left: number
    right: number
}

export interface VerticalSpan {
    top: number
    bottom: number
}

export class PopupPage {
    readonly page: Page

    constructor(page: Page) {
        this.page = page
    }

    headerBar(): Locator {
        return this.page.getByRole('tablist')
    }

    footerBar(): Locator {
        return this.runAllButton().locator('../../..')
    }

    runAllButton(): Locator {
        return this.page.getByRole('button', { name: 'Run all' })
    }

    viewTab(name: ViewName): Locator {
        return this.page.getByRole('tab', { name })
    }

    urlBlockHeader(pattern: string): Locator {
        return this.page.getByRole('button', { name: pattern })
    }

    codeBlockHeader(title: string): Locator {
        return this.page.getByRole('button', { name: title })
    }

    codeBlockBody(title: string): Locator {
        return this.page.getByRole('region', { name: title })
    }

    codeBlockEditor(title: string): Locator {
        return this.codeBlockBody(title).getByRole('textbox')
    }

    statusOutline(title: string): Locator {
        return this.codeBlockBody(title).locator('fieldset')
    }

    statusNotch(title: string): Locator {
        return this.statusOutline(title).locator('legend')
    }

    maximizeButton(title: string): Locator {
        return this.codeBlockBody(title).getByRole('button', { name: 'Maximize' })
    }

    restoreButton(title: string): Locator {
        return this.codeBlockBody(title).getByRole('button', { name: 'Restore' })
    }

    searchBox(title: string): Locator {
        return this.codeBlockBody(title).locator('.prism-search')
    }

    firstEditorLine(title: string): Locator {
        return this.codeBlockBody(title).locator('.pce-line').first()
    }

    editorFrame(title: string): Locator {
        return this.codeBlockBody(title).locator('.prism-code-editor').locator('..')
    }

    newScriptUrlSelect(): Locator {
        return this.page.getByRole('dialog').getByRole('combobox')
    }

    titleField(header: Locator): Locator {
        return header.getByRole('textbox')
    }

    saveTitleButton(header: Locator): Locator {
        return header.getByRole('button', { name: 'Save' })
    }

    feedback(): Locator {
        return this.page.getByRole('alert')
    }

    async waitForAlwaysOnSync(): Promise<void> {
        await this.page.evaluate(lock => navigator.locks.request(lock, () => undefined), LOCK_ALWAYS_ON_SYNC)
    }

    async waitForLists(): Promise<void> {
        const maximizedCodeBlock = this.page.getByRole('button', { name: 'Restore' })

        await expect(this.viewTab('Currently Matching').or(maximizedCodeBlock)).toBeVisible()
    }

    async selectView(name: ViewName): Promise<void> {
        await this.viewTab(name).click()
        await expect(this.viewTab(name)).toHaveAttribute('aria-selected', 'true')
    }

    async openCodeBlock(title: string): Promise<void> {
        await this.codeBlockHeader(title).click()
        await expect(this.codeBlockEditor(title)).toBeVisible()
        await this.settleLayout()
    }

    async closeCodeBlock(title: string): Promise<void> {
        await this.codeBlockHeader(title).click()
        await expect(this.codeBlockEditor(title)).toBeHidden()
        await this.settleLayout()
    }

    async maximize(title: string): Promise<void> {
        await this.maximizeButton(title).click()
        await expect(this.restoreButton(title)).toBeVisible()
    }

    async restoreList(title: string): Promise<void> {
        await this.clickWithoutScrolling(this.restoreButton(title))
        await expect(this.maximizeButton(title)).toBeVisible()
    }

    async toggleUrlBlock(pattern: string, expanded: boolean): Promise<void> {
        await this.urlBlockHeader(pattern).click()
        await expect(this.urlBlockHeader(pattern)).toHaveAttribute('aria-expanded', String(expanded))
        await this.settleLayout()
    }

    async focusEditorEnd(title: string): Promise<void> {
        await this.codeBlockEditor(title).click()
        await this.page.keyboard.press('Control+End')
        await expect(this.codeBlockEditor(title)).toBeFocused()
    }

    async openSearchBox(title: string): Promise<void> {
        await this.codeBlockEditor(title).click()
        await this.page.keyboard.press('Control+f')
        await expect(this.searchBox(title)).toBeVisible()
    }

    async createUrlBlock(pattern: string): Promise<void> {
        await this.openActionMenu()
        await this.actionMenuItem('URL').click()
        const dialog = this.page.getByRole('dialog')
        await dialog.getByRole('textbox').fill(pattern)
        await dialog.getByRole('button', { name: 'Add' }).click()
        await expect(this.urlBlockHeader(pattern)).toBeInViewport({ ratio: 1 })
    }

    async openNewScriptDialog(): Promise<void> {
        await this.openActionMenu()
        await this.actionMenuItem('Script').click()
        await expect(this.page.getByRole('dialog')).toBeVisible()
    }

    async createCodeBlock(title: string, pattern: string): Promise<void> {
        await this.openNewScriptDialog()
        const dialog = this.page.getByRole('dialog')
        await dialog.getByRole('textbox').fill(title)
        await this.newScriptUrlSelect().click()
        await this.page.getByRole('option', { name: pattern }).click()
        await dialog.getByRole('button', { name: 'Add' }).click()
        await expect(this.codeBlockHeader(title)).toBeVisible()
    }

    async dragCodeBlockBelow(title: string, belowTitle: string): Promise<void> {
        const handle = this.codeBlockHeader(title).getByRole('button', { name: 'drag' }).first()
        await handle.hover()
        const from = await centerOf(handle)
        const to = await centerOf(this.codeBlockHeader(belowTitle))

        await this.page.mouse.down()
        await this.page.mouse.move(from.x, from.y + 10, { steps: 2 })
        await this.page.mouse.move(to.x, to.y + 20, { steps: DRAG_STEPS })
        await this.page.mouse.up()
        await expect(this.codeBlockHeader(title)).toHaveCount(1)
    }

    async deleteCodeBlock(title: string): Promise<void> {
        const header = this.codeBlockHeader(title)
        await header.getByRole('button', { name: 'Delete' }).click()
        await header.getByRole('button', { name: 'Confirm' }).click()
        await expect(this.codeBlockHeader(title)).toBeHidden()
    }

    async renameUrlBlock(pattern: string, newPattern: string): Promise<void> {
        const header = this.urlBlockHeader(pattern)
        await header.getByRole('button', { name: 'Edit' }).click()
        await header.getByRole('textbox').fill(newPattern)
        await this.page.keyboard.press('Enter')
        await expect(this.urlBlockHeader(newPattern)).toBeVisible()
    }

    async startTitleEdit(header: Locator): Promise<void> {
        await header.getByRole('button', { name: 'Edit' }).click()
        await expect(this.titleField(header)).toBeFocused()
    }

    async appendToTitle(header: Locator, text: string): Promise<void> {
        await this.titleField(header).press('End')
        await this.titleField(header).pressSequentially(text)
    }

    async pressAndReleaseOver(from: Locator, to: Locator): Promise<void> {
        const start = await centerOf(from)
        const end = await centerOf(to)

        await this.page.mouse.move(start.x, start.y)
        await this.page.mouse.down()
        await this.page.mouse.move(end.x, end.y, { steps: DRAG_STEPS })
        await this.page.mouse.up()
        await this.settleLayout()
    }

    async headerTop(header: Locator): Promise<number> {
        return header.evaluate(element => Math.round(element.getBoundingClientRect().top))
    }

    async editorState(title: string): Promise<EditorState> {
        return this.codeBlockBody(title).evaluate(body => {
            const textarea = body.querySelector('textarea')
            const container = body.querySelector('.prism-code-editor')
            if (!textarea || !container) {
                throw new Error('No editor rendered in the code block')
            }
            return {
                selectionStart: textarea.selectionStart,
                selectionEnd: textarea.selectionEnd,
                scrollTop: container.scrollTop,
                scrollLeft: container.scrollLeft,
            }
        })
    }

    async editorScrollbarSpan(title: string): Promise<HorizontalSpan> {
        return this.codeBlockBody(title).locator('.prism-code-editor').evaluate((container: HTMLElement) => {
            const right = container.getBoundingClientRect().right

            return { left: right - (container.offsetWidth - container.clientWidth), right }
        })
    }

    async editorSidewaysOverflow(title: string): Promise<number> {
        return this.codeBlockBody(title)
            .locator('.prism-code-editor')
            .evaluate((container: HTMLElement) => container.scrollWidth - container.clientWidth)
    }

    async pageSidewaysOverflow(): Promise<number> {
        return this.page.evaluate(() => {
            const root = document.getElementById('root')!

            return root.scrollWidth - root.clientWidth
        })
    }

    async editorBorderColor(title: string): Promise<string> {
        return this.statusOutline(title).evaluate(outline => getComputedStyle(outline).borderTopColor)
    }

    async statusNotchWidth(title: string): Promise<number> {
        return (await boxOf(this.statusNotch(title))).width
    }

    async horizontalSpan(locator: Locator): Promise<HorizontalSpan> {
        const box = await boxOf(locator)

        return { left: box.x, right: box.x + box.width }
    }

    async verticalSpan(locator: Locator): Promise<VerticalSpan> {
        const box = await boxOf(locator)

        return { top: box.y, bottom: box.y + box.height }
    }

    async scrollEditor(title: string, scrollTop: number): Promise<void> {
        await this.codeBlockBody(title)
            .locator('.prism-code-editor')
            .evaluate((container, top) => new Promise<void>(resolve => {
                container.addEventListener('scroll', () => resolve(), { once: true })
                container.scrollTop = top
            }), scrollTop)
    }

    async scrollEditorSideways(title: string, scrollLeft: number): Promise<void> {
        await this.codeBlockBody(title)
            .locator('.prism-code-editor')
            .evaluate((container, left) => new Promise<void>(resolve => {
                container.addEventListener('scroll', () => resolve(), { once: true })
                container.scrollLeft = left
            }), scrollLeft)
    }

    async scrollToMiddle(header: Locator): Promise<void> {
        await header.evaluate(element => element.scrollIntoView({ block: 'center' }))
        await expect.poll(() => this.pageScrollY()).toBeGreaterThan(0)
    }

    async scrollPage(scrollY: number): Promise<void> {
        await this.page.evaluate(top => document.getElementById('root')!.scrollTo(0, top), scrollY)
        await expect.poll(() => this.pageScrollY()).toBeGreaterThan(0)
    }

    async scrollPageSideways(scrollX: number): Promise<void> {
        await this.page.evaluate(left => document.getElementById('root')!.scrollTo({ left }), scrollX)
        await expect.poll(() => this.pageScrollX()).toBe(scrollX)
    }

    async pageScrollX(): Promise<number> {
        return this.page.evaluate(() => document.getElementById('root')!.scrollLeft)
    }

    async pageScrollY(): Promise<number> {
        return this.page.evaluate(() => document.getElementById('root')!.scrollTop)
    }

    async pageScrollPadding(): Promise<{ top: number, bottom: number }> {
        return this.page.evaluate(() => {
            const style = getComputedStyle(document.getElementById('root')!)

            return { top: parseFloat(style.scrollPaddingTop) || 0, bottom: parseFloat(style.scrollPaddingBottom) || 0 }
        })
    }

    async pageBackgroundImage(): Promise<string> {
        return this.page.evaluate(() => getComputedStyle(document.body).backgroundImage)
    }

    async viewportHeight(): Promise<number> {
        return this.page.evaluate(() => window.innerHeight)
    }

    async close(): Promise<void> {
        await this.page.close()
    }

    private async settleLayout(): Promise<void> {
        await this.page.waitForFunction(() => new Promise(resolve => {
            const height = document.getElementById('root')!.scrollHeight
            setTimeout(() => resolve(document.getElementById('root')!.scrollHeight === height), 100)
        }))
    }

    private async clickWithoutScrolling(locator: Locator): Promise<void> {
        const { x, y } = await centerOf(locator)

        await this.page.mouse.click(x, y)
    }

    private async openActionMenu(): Promise<void> {
        await this.page.locator('.MuiFab-root').first().click()
        await expect(this.actionMenuItem('URL')).toBeVisible()
    }

    private actionMenuItem(label: 'URL' | 'Script'): Locator {
        return this.page.locator('.MuiFab-root').filter({ hasText: label })
    }
}

async function centerOf(locator: Locator): Promise<{ x: number, y: number }> {
    const box = await boxOf(locator)

    return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

async function boxOf(locator: Locator): Promise<{ x: number, y: number, width: number, height: number }> {
    const box = await locator.boundingBox()
    if (!box) {
        throw new Error('Element has no bounding box')
    }

    return box
}
