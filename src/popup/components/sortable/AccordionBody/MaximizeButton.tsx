import CloseFullscreenIcon from '@mui/icons-material/CloseFullscreen'
import OpenInFullIcon from '@mui/icons-material/OpenInFull'
import IconButton from '@mui/material/IconButton'
import { styled } from '@mui/material/styles'
import { formatHotkey } from 'prism-react-editor/commands'
import React from 'react'

import { NO_HOTKEY } from '../../../../shared/service/settings/editorSettings'
import TutorialTooltip from '../../TutorialTooltip'

export const MAXIMIZE_ICON_SIZE = 16

interface Props {
    isMaximized: boolean
    hotkey: string
    onToggle: () => void
}

const CornerButton = styled(IconButton)({
    pointerEvents: 'auto',
    padding: 1,
    margin: -1,
    fontSize: MAXIMIZE_ICON_SIZE,
}) as typeof IconButton

export default function MaximizeButton({ isMaximized, hotkey, onToggle }: Props) {
    const action = isMaximized ? 'Restore' : 'Maximize'
    const title = hotkey === NO_HOTKEY ? action : `${action} (${formatHotkey(hotkey)})`

    return (
        <TutorialTooltip key={title} title={title} placement="left">
            <CornerButton
                component="span"
                color="inherit"
                aria-label={action}
                onMouseDown={event => event.preventDefault()}
                onClick={onToggle}
            >
                {isMaximized ? <CloseFullscreenIcon fontSize="inherit" /> : <OpenInFullIcon fontSize="inherit" />}
            </CornerButton>
        </TutorialTooltip>
    )
}
