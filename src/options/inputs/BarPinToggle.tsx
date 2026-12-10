import { Switch } from '@mui/material'
import React, { useState } from 'react'

import { isBarPinned, PopupBar, setBarPinned } from '../../shared/service/settings/pinnedBars'

const BarPinToggle = ({ bar }: { bar: PopupBar }) => {
    const [isPinned, setIsPinned] = useState(() => isBarPinned(bar))

    function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
        setBarPinned(bar, event.target.checked)
        setIsPinned(event.target.checked)
    }

    return <Switch checked={isPinned} onChange={handleChange} />
}

export default BarPinToggle
