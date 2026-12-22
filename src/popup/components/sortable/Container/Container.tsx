import React from 'react'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'

import ScriptAccordion from '../ScriptAccordion'
import { useContainerBehavior } from './Container.behavior'
import { DropArea } from './Container.styles'
import { Props } from './Container.types'
import EmptyHint from './EmptyHint'

export default function Container({ id, expandedPanel, onAccordionChange }: Props) {
    const { isOver, setNodeRef, items, itemIds } = useContainerBehavior(id)

    return (
        <SortableContext id={id} items={itemIds} strategy={verticalListSortingStrategy}>
            <DropArea ref={setNodeRef} isOver={isOver}>
                {items.length > 0 ? (
                    items.map(item => (
                        <ScriptAccordion
                            key={item.id}
                            item={item}
                            parentId={id}
                            expandedPanel={expandedPanel}
                            onAccordionChange={onAccordionChange}
                        />
                    ))
                ) : (
                    <EmptyHint />
                )}
            </DropArea>
        </SortableContext>
    )
}
