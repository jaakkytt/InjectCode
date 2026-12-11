import Fade from '@mui/material/Fade'
import Tooltip, { TooltipProps } from '@mui/material/Tooltip'
import React, { SyntheticEvent, useState } from 'react'

import {
    areTooltipsEnabled,
    countTooltipShown,
    isTooltipExhausted,
} from '../../shared/service/settings/tooltipPreferences'

interface Props extends TooltipProps { disabledTitle?: string, isChildDisabled?: boolean }

const TutorialTooltip: React.FC<Props> = ({ children, title, disabledTitle, isChildDisabled, onOpen, ...props }) => {

    const [tooltipsOff] = useState<boolean>(() => !areTooltipsEnabled())
    const [exhausted] = useState<boolean>(() => isTooltipExhausted(String(title)))
    const [disabledTitleExhausted] = useState<boolean>(() => isTooltipExhausted(disabledTitle ?? ''))
    const shownTitle = isChildDisabled ? disabledTitle : title
    const silent = tooltipsOff || !shownTitle || (isChildDisabled ? disabledTitleExhausted : exhausted)

    const handleOpen = (event: SyntheticEvent<Element, Event>) => {
        countTooltipShown(String(shownTitle))

        if (onOpen) {
            onOpen(event)
        }
    }

    const tooltipProps = { slots: { transition: Fade }, arrow: true, ...props, onOpen: handleOpen }

    if (disabledTitle === undefined) {
        return silent ? <>{children}</> : <Tooltip title={title} {...tooltipProps}>{children}</Tooltip>
    }

    return (
        <Tooltip
            title={shownTitle}
            {...tooltipProps}
            disableHoverListener={silent}
            disableFocusListener={silent}
            disableTouchListener={silent}
            describeChild
        >
            <span style={{ display: 'inline-flex' }}>{children}</span>
        </Tooltip>
    )
}

export default TutorialTooltip
