import { RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import { popupScroller } from '../service/popupSize'
import { useAccordionState, useAccordionStateDispatch } from '../providers/AccordionStateProvider'

const CODE_BLOCK_HEADER_HEIGHT = '--code-block-header-height'
const EDITOR_SCROLL_PADDING_LEFT = '--editor-scroll-padding-left'

interface ScrollPosition {
    top: number
    left: number
}

export function useCodeBlockMaximize(
    scriptId: string,
    codeBlockRef: RefObject<HTMLElement | null>,
    headerRef: RefObject<HTMLElement | null>,
) {
    const { maximizedCodeBlock } = useAccordionState()
    const { setCodeBlockMaximized } = useAccordionStateDispatch()
    const isMaximized = maximizedCodeBlock === scriptId

    const [previousIsMaximized, setPreviousIsMaximized] = useState(isMaximized)
    const [isLeavingMaximized, setIsLeavingMaximized] = useState(false)

    if (previousIsMaximized !== isMaximized) {
        setPreviousIsMaximized(isMaximized)
        setIsLeavingMaximized(!isMaximized)
    }

    const wasMaximizedRef = useRef(isMaximized)
    const listScrollTopRef = useRef<number | null>(null)
    const scriptScrollRef = useRef<ScrollPosition>({ top: 0, left: 0 })
    const afterLeavingRef = useRef<(() => void) | null>(null)

    useLayoutEffect(() => {
        if (wasMaximizedRef.current === isMaximized) {
            return
        }

        wasMaximizedRef.current = isMaximized
        const scriptScroll = scriptScrollRef.current

        if (isMaximized) {
            popupScroller()?.scrollTo({ ...scriptScroll, behavior: 'instant' })

            return
        }

        editorOf(codeBlockRef.current)?.scrollTo({ ...scriptScroll, behavior: 'instant' })

        if (listScrollTopRef.current === null) {
            codeBlockRef.current?.scrollIntoView({ block: 'nearest' })
        } else {
            popupScroller()?.scrollTo({ top: listScrollTopRef.current, left: 0, behavior: 'instant' })
        }

        const afterLeaving = afterLeavingRef.current
        afterLeavingRef.current = null
        afterLeaving?.()
    }, [isMaximized, codeBlockRef])

    useLayoutEffect(() => {
        const editor = editorOf(codeBlockRef.current)
        const scroller = popupScroller()
        if (!isMaximized || !editor || !scroller) {
            return
        }

        const takeOverEditorScrollPadding = () => {
            scroller.style.setProperty(EDITOR_SCROLL_PADDING_LEFT, getComputedStyle(editor).scrollPaddingLeft)
        }
        takeOverEditorScrollPadding()

        const observer = new MutationObserver(takeOverEditorScrollPadding)
        observer.observe(editor, { attributeFilter: ['class', 'style'] })

        return () => {
            observer.disconnect()
            scroller.style.removeProperty(EDITOR_SCROLL_PADDING_LEFT)
        }
    }, [isMaximized, codeBlockRef])

    useLayoutEffect(() => {
        const header = headerRef.current
        const scroller = popupScroller()
        if (!isMaximized || !header || !scroller) {
            return
        }

        const observer = new ResizeObserver(([entry]) => {
            scroller.style.setProperty(CODE_BLOCK_HEADER_HEIGHT, `${entry.borderBoxSize[0].blockSize}px`)
        })
        observer.observe(header)

        return () => {
            observer.disconnect()
            scroller.style.removeProperty(CODE_BLOCK_HEADER_HEIGHT)
        }
    }, [isMaximized, headerRef])

    useEffect(() => {
        if (!isLeavingMaximized) {
            return
        }

        let frame = requestAnimationFrame(() => {
            frame = requestAnimationFrame(() => setIsLeavingMaximized(false))
        })

        return () => cancelAnimationFrame(frame)
    }, [isLeavingMaximized])

    const toggle = useCallback(() => {
        const scriptScroller = isMaximized ? popupScroller() : editorOf(codeBlockRef.current)

        if (!isMaximized) {
            listScrollTopRef.current = popupScroller()?.scrollTop ?? 0
        }

        scriptScrollRef.current = { top: scriptScroller?.scrollTop ?? 0, left: scriptScroller?.scrollLeft ?? 0 }

        setCodeBlockMaximized(scriptId, !isMaximized)
    }, [isMaximized, scriptId, setCodeBlockMaximized, codeBlockRef])

    const leaveThen = useCallback((action: () => void) => {
        if (!isMaximized) {
            action()

            return
        }

        afterLeavingRef.current = action
        toggle()
    }, [isMaximized, toggle])

    return { isMaximized, isLeavingMaximized, toggle, leaveThen }
}

function editorOf(codeBlock: HTMLElement | null): HTMLElement | null {
    return codeBlock?.querySelector<HTMLElement>('.prism-code-editor') ?? null
}
