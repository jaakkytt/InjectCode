import type { PrismEditor } from 'prism-react-editor'
import { defaultKeymap } from 'prism-react-editor/commands'
import { describe, expect, it, vi } from 'vitest'

import { buildKeymap } from '../../../../src/popup/lib/editor/keymap'
import { DEFAULT_EDITOR_HOTKEYS } from '../../../../src/shared/service/settings/editorSettings'

const CUSTOM_COMMENT = { ...DEFAULT_EDITOR_HOTKEYS, toggleComment: '3+k' }

describe('buildKeymap', () => {
    it('moves toggle comment from its default key to the chosen one', () => {
        const keymap = buildKeymap(CUSTOM_COMMENT, vi.fn())

        expect(keymap['Mod+/']).toBeUndefined()
        expect(keymap['3+k']).toBeTypeOf('function')
    })

    it('keeps the other default commands', () => {
        const keymap = buildKeymap(CUSTOM_COMMENT, vi.fn())

        expect(keymap['Mod+]']).toBe(defaultKeymap['Mod+]'])
        expect(Object.keys(keymap)).toHaveLength(Object.keys(defaultKeymap).length)
    })

    it('keeps toggle comment on its default key when unchanged', () => {
        expect(buildKeymap(DEFAULT_EDITOR_HOTKEYS, vi.fn())['Mod+/']).toBeTypeOf('function')
    })

    it('gives maximize no key until one is chosen', () => {
        const keymap = buildKeymap(DEFAULT_EDITOR_HOTKEYS, vi.fn())

        expect(Object.keys(keymap).sort()).toEqual(Object.keys(defaultKeymap).sort())
    })

    it('runs the maximize toggle on its chosen key and marks the key handled', () => {
        const toggleMaximize = vi.fn()
        const keymap = buildKeymap({ ...DEFAULT_EDITOR_HOTKEYS, toggleMaximize: '2+m' }, toggleMaximize)

        expect(keymap['2+m']({} as PrismEditor, {} as KeyboardEvent, '2+m')).toBe(true)
        expect(toggleMaximize).toHaveBeenCalledOnce()
    })
})
