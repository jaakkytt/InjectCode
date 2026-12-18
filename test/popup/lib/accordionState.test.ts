import { describe, expect, it } from 'vitest'

import {
    AccordionState,
    maximizedCodeBlockOf,
    withCodeBlockMaximized,
    withCodeBlockOpen,
    withUrlBlockOpen,
} from '../../../src/popup/lib/accordionState'

const LIST: AccordionState = { openCodeBlock: 'js-1', closedUrlBlocks: ['Shared'] }
const MAXIMIZED = withCodeBlockMaximized(LIST, 'js-1', true)

describe('withCodeBlockMaximized', () => {
    it('maximizes the open code block and restores it', () => {
        expect(maximizedCodeBlockOf(MAXIMIZED)).toBe('js-1')
        expect(withCodeBlockMaximized(MAXIMIZED, 'js-1', false)).toEqual(LIST)
    })

    it('opens the code block it maximizes', () => {
        expect(withCodeBlockMaximized(LIST, 'js-2', true).openCodeBlock).toBe('js-2')
    })
})

describe('the maximized state', () => {
    it('ends when the code block closes', () => {
        expect(withCodeBlockOpen(MAXIMIZED, 'js-1', false)).toEqual({ ...LIST, openCodeBlock: null })
    })

    it('ends when another code block opens', () => {
        expect(maximizedCodeBlockOf(withCodeBlockOpen(MAXIMIZED, 'js-2', true))).toBeNull()
    })

    it('survives a URL block toggle', () => {
        expect(maximizedCodeBlockOf(withUrlBlockOpen(MAXIMIZED, 'Shared', true))).toBe('js-1')
    })
})
