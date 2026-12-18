import { useSortable } from '@dnd-kit/sortable'
import React, { useRef, useState } from 'react'

import { ScriptRunMode } from '../../../../shared/types'
import { useCodeBlockMaximize } from '../../../hooks/useCodeBlockMaximize'
import { usePlayControls } from '../../../hooks/usePlayControls'
import { useRestoreAnchor } from '../../../hooks/useRestoreAnchor'
import { useScriptsDispatch } from '../../../providers/scriptsContext'
import { Props } from './ScriptAccordion.types'

type BehaviorProps = Pick<Props, 'item' | 'parentId' | 'onAccordionChange'>

export function useScriptAccordionBehavior({ item, parentId, onAccordionChange }: BehaviorProps) {
    const {
        attributes,
        listeners,
        node,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: item.id })

    const dispatch = useScriptsDispatch()
    const play = usePlayControls({ [parentId]: [item] })
    const [contentFocused, setContentFocused] = useState(false)
    const restoreAnchorRef = useRestoreAnchor('codeBlock', item.id)
    const headerRef = useRef<HTMLDivElement>(null)
    const maximize = useCodeBlockMaximize(item.id, node, headerRef)

    return {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
        play,
        contentFocused,
        restoreAnchorRef,
        headerRef,
        isMaximized: maximize.isMaximized,
        isLeavingMaximized: maximize.isLeavingMaximized,
        handlers: {
            expandedChange: maximize.isMaximized ? undefined : onAccordionChange(item.id),
            setContentFocused,
            toggleMaximized: maximize.toggle,
            contentChange: (newContent: string) => dispatch.update(item.id, { content: newContent }),
            remove: () => maximize.leaveThen(() => dispatch.remove(item.id)),
            runModeChange: (runMode: ScriptRunMode) => dispatch.update(item.id, { runMode }),
            stopClickPropagation: (e: React.MouseEvent) => e.stopPropagation(),
            titleChange: (newTitle: string) => dispatch.update(item.id, { title: newTitle }),
        },
    }
}
