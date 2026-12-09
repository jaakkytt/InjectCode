import SaveIcon from '@mui/icons-material/Save'
import Fade from '@mui/material/Fade'
import { styled } from '@mui/material/styles'

import { Status } from './AccordionBody.types'
import { FloppyCheckIcon, FloppyDotsIcon } from '../../FloppyIcons'

export const STATUS_ICON_SIZE = 16

const IconStack = styled('div')({
    position: 'relative',
    width: STATUS_ICON_SIZE,
    height: STATUS_ICON_SIZE,
    '& > svg': {
        position: 'absolute',
        inset: 0,
        fontSize: STATUS_ICON_SIZE,
    },
})

const ICON_BY_STATUS: Record<Status, typeof SaveIcon> = {
    idle: FloppyCheckIcon,
    upToDate: FloppyCheckIcon,
    unsaved: FloppyDotsIcon,
    saved: SaveIcon,
}

export default function StatusIcon({ status }: { status: Status }) {
    return (
        <IconStack>
            {Object.entries(ICON_BY_STATUS).map(([iconStatus, Icon]) => (
                <Fade key={iconStatus} in={iconStatus === status} timeout={200} unmountOnExit>
                    <Icon />
                </Fade>
            ))}
        </IconStack>
    )
}
