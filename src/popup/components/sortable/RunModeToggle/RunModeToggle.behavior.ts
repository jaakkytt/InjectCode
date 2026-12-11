import AdsClickIcon from '@mui/icons-material/AdsClick'
import BoltIcon from '@mui/icons-material/Bolt'
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew'
import React, { useState } from 'react'

import { ScriptRunMode } from '../../../../shared/types'
import { Props } from './RunModeToggle.types'

export const MODES: ScriptRunMode[] = ['disabled', 'active', 'always']

const LABEL: Record<ScriptRunMode, string> = {
    disabled: 'Disabled',
    active: 'Active - runs when played',
    always: 'Always on - runs automatically on matching pages',
}

const SHARED_LABEL: Record<ScriptRunMode, string> = {
    disabled: 'Disabled',
    active: 'Active - runs with a URL\'s scripts when played',
    always: 'Always on - also runs with a URL\'s Always on scripts',
}

const EDIT_DOWNGRADE_WARNING = 'Edit will downgrade to Active'

export function useRunModeToggleBehavior({ mode, onModeChange, warning, isInShared }: Props) {
    const [hoverOpen, setHoverOpen] = useState(false)
    const label = isInShared ? SHARED_LABEL : LABEL

    function nextMode(): ScriptRunMode {
        return MODES[(MODES.indexOf(mode) + 1) % MODES.length]
    }

    return {
        Icon: ICON[mode],
        tooltipTitle: warning ? EDIT_DOWNGRADE_WARNING : label[mode],
        tooltipOpen: warning || hoverOpen,
        handlers: {
            closeTooltip: () => setHoverOpen(false),
            openTooltip: () => setHoverOpen(true),
            click: (e: React.MouseEvent) => {
                e.stopPropagation()
                onModeChange(nextMode())
            },
        },
    }
}

const ICON: Record<ScriptRunMode, typeof PowerSettingsNewIcon> = {
    disabled: PowerSettingsNewIcon,
    active: AdsClickIcon,
    always: BoltIcon,
}
