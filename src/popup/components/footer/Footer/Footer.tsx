import GlobalStyles from '@mui/material/GlobalStyles'
import React from 'react'
import { Button, Stack } from '@mui/material'

import { PlayBadgeIcon } from '../../PlayBadgeIcon'
import TutorialTooltip from '../../TutorialTooltip'
import ExpandingActionButton from '../ExpandingActionButton'
import { IconSwitch } from '../IconSwitch'
import { useFooterBehavior } from './Footer.behavior'
import TintedScopeButton from './TintedScopeButton'
import { leftStackSx, pageScrollPadding, rootStackSx, runAllButtonSx, scopeStackSx } from './Footer.styles'

const Footer = () => {
    const { scope, play, isPinned, footerRef, footerHeight, handlers } = useFooterBehavior()

    return (
        <>
            <GlobalStyles styles={pageScrollPadding(isPinned, footerHeight)} />
            <Stack direction="row" ref={footerRef} sx={rootStackSx(isPinned)}>
                <Stack direction="row" sx={leftStackSx}>
                    <TutorialTooltip
                        title=""
                        disabledTitle="No enabled scripts under any URL"
                        isChildDisabled={play.disabled}
                        placement="top"
                    >
                        <Button
                            startIcon={<PlayBadgeIcon count={play.activeCount} />}
                            variant="contained"
                            sx={runAllButtonSx}
                            {...play.buttonProps}
                        >Run all</Button>
                    </TutorialTooltip>
                    <Stack direction="row" spacing={0} sx={scopeStackSx}>
                        <TintedScopeButton
                            color="success"
                            label="current tab"
                            active={scope === 'current'}
                            onClick={handlers.selectCurrentScope}
                        />
                        <IconSwitch checked={scope === 'global'} onChange={handlers.change} />
                        <TintedScopeButton
                            color="warning"
                            label="all tabs"
                            active={scope === 'global'}
                            onClick={handlers.selectGlobalScope}
                        />
                    </Stack>
                </Stack>
                <ExpandingActionButton/>
            </Stack>
        </>
    )
}

export default Footer
