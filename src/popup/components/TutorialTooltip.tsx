import Fade from '@mui/material/Fade'
import Tooltip, { TooltipProps } from '@mui/material/Tooltip'
import React, { SyntheticEvent, useEffect, useState } from 'react'

import {
    areTooltipsEnabled,
    countTooltipShown,
    isTooltipExhausted,
} from '../../shared/service/settings/tooltipPreferences'

interface Props extends Omit<TooltipProps, 'title'> { title: string, disabledTitle?: string, isChildDisabled?: boolean }

const TutorialTooltip: React.FC<Props> = ({ children, title, disabledTitle, isChildDisabled, onOpen, ...props }) => {

    const [tooltipsOff] = useState<boolean>(() => !areTooltipsEnabled())
    const [exhausted] = useState<boolean>(() => isTooltipExhausted(title))
    const [disabledTitleExhausted] = useState<boolean>(() => isTooltipExhausted(disabledTitle ?? ''))
    const shownTitle = isChildDisabled ? disabledTitle ?? '' : title
    const silent = tooltipsOff || !shownTitle || (isChildDisabled ? disabledTitleExhausted : exhausted)

    useEffect(() => {
        if (props.open && !silent) {
            countTooltipShown(shownTitle)
        }
    }, [props.open, silent, shownTitle])

    const handleOpen = (event: SyntheticEvent<Element, Event>) => {
        if (!silent) {
            countTooltipShown(shownTitle)
        }

        if (onOpen) {
            onOpen(event)
        }
    }

    const tooltipProps = { slots: { transition: Fade }, arrow: true, ...props, onOpen: handleOpen }

    if (disabledTitle === undefined) {
        return <Tooltip title={silent ? null : title} {...tooltipProps}>{children}</Tooltip>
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
