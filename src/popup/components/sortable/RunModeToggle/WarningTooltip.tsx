import { TooltipProps } from '@mui/material/Tooltip'
import React, { useEffect, useState } from 'react'

import TutorialTooltip from '../../TutorialTooltip'

const AUTO_HIDE_MS = 5000

interface Props extends Omit<TooltipProps, 'open' | 'title'> {
    warning?: boolean
}

export default function WarningTooltip({ warning = false, ...props }: Props) {
    const [timedOut, setTimedOut] = useState(false)

    useEffect(() => {
        if (!warning) {
            return
        }

        const timer = setTimeout(() => setTimedOut(true), AUTO_HIDE_MS)

        return () => {
            clearTimeout(timer)
            setTimedOut(false)
        }
    }, [warning])

    return (
        <TutorialTooltip
            {...props}
            title="Edit will downgrade to Active"
            open={warning && !timedOut}
            slotProps={{ popper: { disablePortal: true } }}
            disableHoverListener
            disableFocusListener
            disableTouchListener
            describeChild
        />
    )
}
