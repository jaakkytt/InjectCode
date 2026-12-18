import { AppBarProps } from '@mui/material/AppBar'
import { alpha, SxProps, Theme } from '@mui/material/styles'

import { NARROW_POPUP_MEDIA } from '../../styles/popupMedia'

const iconOnlyTabsSx = {
    '& .MuiTab-root': { minWidth: 0, fontSize: 0 },
    '& .MuiTab-icon': { margin: 0 },
}

const baseHeaderSx = {
    mb: 1,
    '& .MuiButtonBase-root': { minHeight: 48 },
    [NARROW_POPUP_MEDIA]: iconOnlyTabsSx,
}

export function headerPosition(isPinned: boolean): AppBarProps['position'] {
    return isPinned ? 'sticky' : 'static'
}

export function headerSx(isPinned: boolean): SxProps<Theme> {
    return isPinned ? pinnedHeaderSx : baseHeaderSx
}

export function pageStyles(isHeaderPinned: boolean, headerHeight: number) {
    return isHeaderPinned ? pinnedHeaderPageStyles(headerHeight) : {}
}

function pinnedHeaderSx(theme: Theme) {
    return {
        ...baseHeaderSx,
        backgroundColor: alpha(headerColor(theme), 0.9),
        backgroundImage: 'none',
        backdropFilter: 'blur(3px)',
    }
}

function pinnedHeaderPageStyles(headerHeight: number) {
    return (theme: Theme) => {
        const color = headerColor(theme)

        return {
            '#root': { scrollPaddingTop: headerHeight + 8 },
            body: {
                backgroundImage: `linear-gradient(${color}, ${color})`,
                backgroundSize: `100% ${headerHeight}px`,
                backgroundRepeat: 'no-repeat',
            },
        }
    }
}

function headerColor({ palette }: Theme) {
    return palette.mode === 'dark' ? 'rgb(39, 39, 39)' : palette.primary.main
}
