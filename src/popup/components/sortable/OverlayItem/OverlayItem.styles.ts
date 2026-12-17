import React from 'react'

export { titleValueSx } from '../AccordionTitle/AccordionTitle.styles'
export {
    AccordionSummary,
    TypeIconOverlay,
    headerRowSx,
    dragHandleButtonStyle,
} from '../ScriptAccordion/ScriptAccordion.styles'

export function rootStyle(isDragging: boolean | undefined): React.CSSProperties {
    return { opacity: isDragging ? 0.5 : 1 }
}

export function dragHandleWrapperStyle(isDragging: boolean | undefined): React.CSSProperties {
    return { cursor: isDragging ? 'grabbing' : 'grab', marginRight: 8 }
}
