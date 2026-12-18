import React from 'react'
import { DndContext, DragOverlay, rectIntersection } from '@dnd-kit/core'

import { SHARED_CODE } from '../../../../shared/constants'
import AccordionItem from '../AccordionItem'
import { OverlayItem } from '../OverlayItem'
import NoUrlBlockHint from './NoUrlBlockHint'
import { useUrlAccordionBehavior } from './UrlAccordion.behavior'

export default function UrlAccordion() {
    const {
        items,
        activeItem,
        expanded,
        closedUrlBlocks,
        sensors,
        dropAnimation,
        handlers,
    } = useUrlAccordionBehavior()

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={rectIntersection}
            onDragStart={handlers.dragStart}
            onDragOver={handlers.dragOver}
            onDragEnd={handlers.dragEnd}
            onDragCancel={handlers.dragCancel}
        >
            <div>
                {Object.keys(items).map((containerId) => (
                    <AccordionItem
                        key={`container-${containerId}`}
                        containerId={containerId}
                        items={items[containerId]}
                        isExpanded={!closedUrlBlocks.has(containerId)}
                        onParentChange={handlers.parentAccordionChange(containerId)}
                        allowEditing={!closedUrlBlocks.has(containerId) && containerId !== SHARED_CODE}
                        onRename={(newKey) => handlers.renameParentAccordionKey(containerId, newKey)}
                        onRemove={() => handlers.removeContainer(containerId)}
                        expandedPanel={expanded}
                        onAccordionChange={handlers.accordionChange}
                    />
                ))}
            </div>

            {Object.keys(items).length < 2 && <NoUrlBlockHint />}

            <DragOverlay dropAnimation={dropAnimation}>
                {activeItem ? (
                    <OverlayItem item={activeItem} isExpanded={expanded === activeItem.id} isDragging />
                ) : null}
            </DragOverlay>
        </DndContext>
    )
}
