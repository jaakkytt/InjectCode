export interface AccordionState {
    openCodeBlock: string | null
    closedUrlBlocks: string[]
    isOpenCodeBlockMaximized?: true
}

export function withUrlBlockOpen(state: AccordionState, urlBlockId: string, isOpen: boolean): AccordionState {
    const closed = new Set(state.closedUrlBlocks)
    if (isOpen) {
        closed.delete(urlBlockId)
    } else {
        closed.add(urlBlockId)
    }
    return { ...state, closedUrlBlocks: [...closed] }
}

export function withCodeBlockOpen(state: AccordionState, scriptId: string, isOpen: boolean): AccordionState {
    return { ...state, openCodeBlock: isOpen ? scriptId : null, isOpenCodeBlockMaximized: undefined }
}

export function withCodeBlockMaximized(state: AccordionState, scriptId: string, isMaximized: boolean): AccordionState {
    const opened = withCodeBlockOpen(state, scriptId, true)

    return isMaximized ? { ...opened, isOpenCodeBlockMaximized: true } : opened
}

export function maximizedCodeBlockOf(state: AccordionState): string | null {
    return state.isOpenCodeBlockMaximized ? state.openCodeBlock : null
}

export function withUrlBlockRenamed(state: AccordionState, oldId: string, newId: string): AccordionState {
    return { ...state, closedUrlBlocks: state.closedUrlBlocks.map(id => id === oldId ? newId : id) }
}
