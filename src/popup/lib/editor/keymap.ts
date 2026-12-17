import { defaultKeymap, EditorHotkey, toggleComment } from 'prism-react-editor/commands'

import {
    DEFAULT_EDITOR_HOTKEYS,
    EDITOR_COMMANDS,
    EditorCommand,
    EditorHotkeys,
    NO_HOTKEY,
} from '../../../shared/service/settings/editorSettings'

export function buildKeymap(hotkeys: EditorHotkeys, toggleMaximized: () => void): Record<string, EditorHotkey> {
    const keymap = { ...defaultKeymap }

    const commands: Record<EditorCommand, EditorHotkey> = {
        toggleComment: editor => toggleComment(editor),
        toggleMaximize: () => {
            toggleMaximized()

            return true
        },
    }

    const assigned = EDITOR_COMMANDS.filter(command => hotkeys[command] !== NO_HOTKEY)

    EDITOR_COMMANDS.forEach(command => delete keymap[DEFAULT_EDITOR_HOTKEYS[command]])
    assigned.forEach(command => keymap[hotkeys[command]] = commands[command])

    return keymap
}
