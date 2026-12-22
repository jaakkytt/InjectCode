import SettingsIcon from '@mui/icons-material/Settings'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardActions from '@mui/material/CardActions'
import CardContent from '@mui/material/CardContent'
import { styled } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import React from 'react'

const CenteringFrame = styled('div')({
    display: 'flex',
    boxSizing: 'border-box',
    minHeight: '100%',
    padding: 10,
})

const ExtensionDisabledWarning = () => {
    return (
        <CenteringFrame>
            <Card sx={{ margin: 'auto' }}>
                <CardContent>
                    <Typography variant="h5" component="div">
                        Please finish the extension setup
                    </Typography>
                    <Typography variant="body2">
                        InjectCode needs "Allow User Scripts" turned on in order to work.
                    </Typography>
                </CardContent>
                <CardActions>
                    <Button onClick={() => chrome.runtime.openOptionsPage()} startIcon={<SettingsIcon />}>
                        Open settings
                    </Button>
                </CardActions>
            </Card>
        </CenteringFrame>
    )
}

export default ExtensionDisabledWarning
