import { Box } from '@mui/material'
import { alpha, styled } from '@mui/material/styles'

import { MAXIMIZE_ICON_SIZE } from './MaximizeButton'

export const EDITOR_BORDER_COLOR = '--editor-border-color'
export const EDITOR_SYMBOL_COLOR = '--editor-symbol-color'
export const NOTCH_HEIGHT = 11
export const NOTCH_ABOVE_BORDER = (NOTCH_HEIGHT - 1) / 2
export const MAXIMIZED_BORDER_TOP = `max(var(--maximized-header-height), ${NOTCH_ABOVE_BORDER}px)`

const CORNER_INSET = 2
const SEARCH_BOX_INSET = CORNER_INSET + MAXIMIZE_ICON_SIZE + 3

export const EditorRoot = styled(Box)(({ theme }) => [
    {
        position: 'relative',
        borderRadius: theme.shape.borderRadius,
        [EDITOR_BORDER_COLOR]: theme.palette.divider,
        [EDITOR_SYMBOL_COLOR]: 'rgba(0, 0, 0, 0.5)',
        '&:focus-within': {
            [EDITOR_BORDER_COLOR]: theme.palette.primary.main,
            [EDITOR_SYMBOL_COLOR]: theme.palette.primary.main,
        },
    },
    theme.applyStyles('dark', { [EDITOR_SYMBOL_COLOR]: alpha(theme.palette.common.white, 0.5) }),
])

export const EditorFrame = styled(Box)({
    border: '1px solid transparent',
    borderRadius: 'inherit',
    overflow: 'hidden',
    '& .prism-code-editor': {
        minHeight: '7em',
        maxHeight: '60vh',
        fontSize: '0.8125rem',
    },
    '& .prism-search': {
        right: SEARCH_BOX_INSET,
    },
    '[data-maximized] &': {
        overflow: 'visible',
        borderWidth: '1px 0 0',
        '& .prism-code-editor': {
            flex: '1 0 auto',
            maxHeight: 'none',
            overflow: 'visible',
        },
        '& .prism-search': {
            translate: `0 ${MAXIMIZED_BORDER_TOP}`,
        },
    },
})

export const CornerLayer = styled(Box)({
    display: 'flex',
    justifyContent: 'flex-end',
    alignItems: 'flex-start',
    paddingRight: CORNER_INSET,
})

export const CornerSlot = styled(Box)({
    position: 'sticky',
    top: CORNER_INSET,
    right: CORNER_INSET,
    marginTop: '-0.5em',
    zIndex: 2,
    display: 'flex',
    color: `var(${EDITOR_SYMBOL_COLOR})`,
    '[data-maximized] &': {
        top: `calc(${MAXIMIZED_BORDER_TOP} + ${CORNER_INSET}px)`,
    },
})
