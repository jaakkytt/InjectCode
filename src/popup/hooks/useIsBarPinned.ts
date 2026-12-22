import useMediaQuery from '@mui/material/useMediaQuery'
import { useState } from 'react'

import { SHORT_POPUP_MEDIA } from '../styles/popupMedia'
import { isBarPinned, PopupBar } from '../../shared/service/settings/pinnedBars'

export function useIsBarPinned(bar: PopupBar): boolean {
    const [isPinnedInSettings] = useState(() => isBarPinned(bar))
    const isShortPopup = useMediaQuery(SHORT_POPUP_MEDIA, { noSsr: true })

    return isPinnedInSettings && !isShortPopup
}
