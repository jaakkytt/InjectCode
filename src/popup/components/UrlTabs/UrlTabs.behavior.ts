import React, { useState } from 'react'

import { isBarPinned } from '../../../shared/service/settings/pinnedBars'
import { TabIndex } from '../../types'
import { useView, useViewDispatch } from '../../providers/ViewProvider'

export function useUrlTabsBehavior() {
    const view = useView()
    const { selectView } = useViewDispatch()
    const [isHeaderPinned] = useState(() => isBarPinned('header'))

    return {
        tabIndex: view,
        isHeaderPinned,
        handlers: {
            change: (_event: React.SyntheticEvent, newValue: TabIndex) => selectView(newValue),
            settingsClick: (e: React.MouseEvent) => {
                e.preventDefault()
                chrome.runtime.openOptionsPage()
            },
        },
    }
}
