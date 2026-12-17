import 'prism-react-editor/prism/languages/javascript'
import 'prism-react-editor/prism/languages/css'
import 'prism-react-editor/languages/clike'
import 'prism-react-editor/languages/css'
import 'prism-react-editor/layout.css'
import 'prism-react-editor/search.css'
import 'prism-react-editor/invisibles.css'
import { Editor } from 'prism-react-editor'
import React from 'react'

import { useAccordionBodyBehavior } from './AccordionBody.behavior'
import { Props } from './AccordionBody.types'
import EditorSetup from './EditorSetup'
import MaximizeButton from './MaximizeButton'
import StatusOutline from './StatusOutline'
import { CornerLayer, CornerSlot, EditorFrame, EditorRoot } from './AccordionBody.styles'

export default function AccordionBody({
    scriptId,
    urlBlockId,
    value,
    language,
    isMaximized,
    onChange,
    onFocusChange,
    onToggleMaximized,
}: Props) {
    const { editorSource, status, editorSettings, editorRef, handlers } = useAccordionBodyBehavior({
        scriptId,
        urlBlockId,
        value,
        onChange,
        onFocusChange,
    })

    return (
        <EditorRoot onClick={handlers.stopClickPropagation}>
            <StatusOutline status={status} />
            <EditorFrame>
                <Editor
                    key={editorSource.revision}
                    ref={editorRef}
                    language={language}
                    value={editorSource.value}
                    tabSize={editorSettings.tabSize}
                    insertSpaces={editorSettings.insertSpaces}
                    onUpdate={handlers.update}
                    textareaProps={{
                        onFocus: handlers.focus,
                        onBlur: handlers.blur,
                        'aria-label': language === 'css' ? 'CSS code' : 'JavaScript code',
                    }}
                >
                    <EditorSetup hotkeys={editorSettings.hotkeys} onToggleMaximized={onToggleMaximized} />
                    <CornerLayer>
                        <CornerSlot>
                            <MaximizeButton
                                isMaximized={isMaximized}
                                hotkey={editorSettings.hotkeys.toggleMaximize}
                                onToggle={onToggleMaximized}
                            />
                        </CornerSlot>
                    </CornerLayer>
                </Editor>
            </EditorFrame>
        </EditorRoot>
    )
}
