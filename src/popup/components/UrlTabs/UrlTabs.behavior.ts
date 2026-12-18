import React, { useRef } from 'react'

import { useElementHeight } from '../../hooks/useElementHeight'
import { useIsBarPinned } from '../../hooks/useIsBarPinned'
import { TabIndex } from '../../types'
import { useView, useViewDispatch } from '../../providers/ViewProvider'

export function useUrlTabsBehavior() {
    const view = useView()
    const { selectView } = useViewDispatch()
    const isHeaderPinned = useIsBarPinned('header')
    const headerRef = useRef<HTMLElement>(null)
    const headerHeight = useElementHeight(headerRef)

    return {
        tabIndex: view,
        isHeaderPinned,
        headerRef,
        headerHeight,
        headerVisibility: headerHeight > 0 ? 'shown' : 'hidden',
        handlers: {
            change: (_event: React.SyntheticEvent, newValue: TabIndex) => selectView(newValue),
            settingsClick: (e: React.MouseEvent) => {
                e.preventDefault()
                chrome.runtime.openOptionsPage()
            },
        },
    }
}
