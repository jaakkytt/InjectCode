import React, { useRef } from 'react'

import { useElementHeight } from '../../../hooks/useElementHeight'
import { useIsBarPinned } from '../../../hooks/useIsBarPinned'
import { usePlayControls } from '../../../hooks/usePlayControls'
import { useRunScope } from '../../../providers/RunScopeProvider'
import { useUrls } from '../../../providers/urlsContext'
import { RunScope } from '../../../types'

export function useFooterBehavior() {
    const { scope, setScope } = useRunScope()
    const urls = useUrls()
    const play = usePlayControls(urls)
    const isPinned = useIsBarPinned('footer')
    const footerRef = useRef<HTMLDivElement>(null)
    const footerHeight = useElementHeight(footerRef)

    function selectScope(scopeValue: RunScope) {
        if (scope !== scopeValue) {
            setScope(scopeValue)
        }
    }

    return {
        scope,
        play,
        isPinned,
        footerRef,
        footerHeight,
        handlers: {
            selectCurrentScope: () => selectScope('current'),
            selectGlobalScope: () => selectScope('global'),
            change: (event: React.ChangeEvent<HTMLInputElement>) => {
                setScope(event.target.checked ? 'global' : 'current')
            },
        },
    }
}
