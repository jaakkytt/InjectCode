import { Box } from '@mui/material'
import { alpha, styled } from '@mui/material/styles'

import { STATUS_ICON_SIZE } from './StatusIcon'

const STATUS_ICON_COLOR = '--status-icon-color'
const STATUS_ICON_INSET = 1
const SEARCH_BOX_GAP = 3
const SEARCH_BOX_INSET = STATUS_ICON_INSET + STATUS_ICON_SIZE + SEARCH_BOX_GAP
const EDITOR_CONTENT_MARGIN = '0.5em'

export const StatusLayer = styled(Box)({
    position: 'absolute',
    inset: 0,
    display: 'flex',
    justifyContent: 'flex-end',
    alignItems: 'flex-start',
    pointerEvents: 'none',
})

export const StatusSlot = styled(Box)({
    position: 'sticky',
    top: STATUS_ICON_INSET,
    right: STATUS_ICON_INSET,
    marginTop: `-${EDITOR_CONTENT_MARGIN}`,
    zIndex: 2,
    display: 'flex',
    color: `var(${STATUS_ICON_COLOR})`,
})

export const EditorFrame = styled(Box)(({ theme }) => [
    {
        position: 'relative',
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: theme.shape.borderRadius,
        overflow: 'hidden',
        [STATUS_ICON_COLOR]: 'rgba(0, 0, 0, 0.5)',
        '&:focus-within': {
            borderColor: theme.palette.primary.main,
            [STATUS_ICON_COLOR]: theme.palette.primary.main,
        },
        '& .prism-code-editor': {
            minHeight: '7em',
            maxHeight: '60vh',
            fontSize: '0.8125rem',
        },
        '& .prism-search': {
            right: SEARCH_BOX_INSET,
        },
    },
    theme.applyStyles('dark', { [STATUS_ICON_COLOR]: alpha(theme.palette.common.white, 0.5) }),
])
