import JoinFullIcon from '@mui/icons-material/JoinFull'
import JoinLeftIcon from '@mui/icons-material/JoinLeft'
import SettingsIcon from '@mui/icons-material/Settings'
import GlobalStyles from '@mui/material/GlobalStyles'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import React from 'react'
import { AppBar, IconButton, Link } from '@mui/material'

import { TabIndex } from '../../types'
import TabPanel from './TabPanel'
import { useUrlTabsBehavior } from './UrlTabs.behavior'
import { Props } from './UrlTabs.types'
import { headerPosition, headerSx, pageStyles } from './UrlTabs.styles'

const UrlTabs = ({ curren, all, currentFooter, allFooter }: Props) => {
    const { tabIndex, isHeaderPinned, headerRef, headerHeight, headerVisibility, handlers } = useUrlTabsBehavior()

    return (
        <>
            <GlobalStyles styles={pageStyles(isHeaderPinned, headerHeight)} />
            <AppBar ref={headerRef} position={headerPosition(isHeaderPinned)} sx={headerSx(isHeaderPinned)}>
                <Tabs
                    key={headerVisibility}
                    value={tabIndex}
                    onChange={handlers.change}
                    aria-label="URL tabs"
                    indicatorColor="secondary"
                    textColor="inherit"
                    variant="fullWidth"
                >
                    <Tab
                        label="Currently Matching"
                        icon={<JoinLeftIcon />}
                        iconPosition="start"
                        id={`tab-${TabIndex.Current}`}
                        aria-controls={`tab-panel-${TabIndex.Current}`}
                    />
                    <Tab
                        label="All Scripts"
                        icon={<JoinFullIcon />}
                        iconPosition="start"
                        id={`tab-${TabIndex.All}`}
                        aria-controls={`tab-panel-${TabIndex.All}`}
                    />
                    <Link
                        href="#"
                        onClick={handlers.settingsClick}
                        target="_blank"
                        rel="noreferrer"
                        color="inherit"
                        underline="none"
                    >
                        <IconButton
                            size="large"
                            edge="start"
                            color="inherit"
                            aria-label="settings"
                            sx={{ mr: 0 }}
                        >
                            <SettingsIcon />
                        </IconButton>
                    </Link>
                </Tabs>
            </AppBar>
            <TabPanel value={tabIndex} index={TabIndex.Current}>
                {curren}
            </TabPanel>
            <TabPanel value={tabIndex} index={TabIndex.All}>
                {all}
            </TabPanel>
            {tabIndex === TabIndex.All ? allFooter : currentFooter}
        </>
    )
}

export default UrlTabs
