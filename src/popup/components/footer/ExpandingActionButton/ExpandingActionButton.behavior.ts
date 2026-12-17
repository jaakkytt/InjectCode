import { PopperPlacementType } from '@mui/material/Popper'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useEffect, useRef, useState } from 'react'

import { NARROW_POPUP_MEDIA } from '../../../styles/popupMedia'

const CLOSE_DELAY_MS = 500

export function useExpandingActionButtonBehavior() {
    const [open, setOpen] = useState(false)
    const [isUrlOpen, setUrlOpen] = useState(false)
    const [isJsOpen, setJsOpen] = useState(false)
    const [isCssOpen, setCssOpen] = useState(false)

    const isNarrowPopup = useMediaQuery(NARROW_POPUP_MEDIA)
    const actionsPlacement: PopperPlacementType = isNarrowPopup ? 'top-end' : 'left'

    const anchorRef = useRef<HTMLDivElement>(null)
    const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    function cancelScheduledClose() {
        if (closeTimerRef.current) {
            clearTimeout(closeTimerRef.current)
            closeTimerRef.current = null
        }
    }

    function scheduleClose() {
        cancelScheduledClose()
        closeTimerRef.current = setTimeout(() => {
            closeTimerRef.current = null
            setOpen(false)
        }, CLOSE_DELAY_MS)
    }

    function closeNow() {
        cancelScheduledClose()
        setOpen(false)
    }

    function toggle() {
        cancelScheduledClose()
        setOpen((prevOpen) => !prevOpen)
    }

    function clickAway(event: Event) {
        if (anchorRef.current && anchorRef.current.contains(event.target as HTMLElement)) {
            return
        }
        closeNow()
    }

    useEffect(() => cancelScheduledClose, [])

    return {
        open,
        isUrlOpen,
        isJsOpen,
        isCssOpen,
        actionsPlacement,
        anchorRef,
        handlers: {
            clickAway,
            mouseEnter: cancelScheduledClose,
            mouseLeave: scheduleClose,
            toggle,
            closeCssDialog: () => setCssOpen(false),
            closeJsDialog: () => setJsOpen(false),
            closeUrlDialog: () => setUrlOpen(false),
            openCssDialog: () => setCssOpen(true),
            openJsDialog: () => setJsOpen(true),
            openUrlDialog: () => setUrlOpen(true),
        },
    }
}
