import React, { useState } from 'react'

import { isBarPinned } from '../../../../shared/service/settings/pinnedBars'
import { usePlayControls } from '../../../hooks/usePlayControls'
import { useRunScope } from '../../../providers/RunScopeProvider'
import { useUrls } from '../../../providers/urlsContext'
import { RunScope } from '../../../types'

export function useFooterBehavior() {
    const { scope, setScope } = useRunScope()
    const urls = useUrls()
    const play = usePlayControls(urls)
    const [isPinned] = useState(() => isBarPinned('footer'))

    function selectScope(scopeValue: RunScope) {
        if (scope !== scopeValue) {
            setScope(scopeValue)
        }
    }

    return {
        scope,
        play,
        isPinned,
        handlers: {
            selectCurrentScope: () => selectScope('current'),
            selectGlobalScope: () => selectScope('global'),
            change: (event: React.ChangeEvent<HTMLInputElement>) => {
                setScope(event.target.checked ? 'global' : 'current')
            },
        },
    }
}
