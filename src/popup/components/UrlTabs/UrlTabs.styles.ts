import { AppBarProps } from '@mui/material/AppBar'
import { alpha, SxProps, Theme } from '@mui/material/styles'

const HEADER_HEIGHT = 48

const baseHeaderSx = {
    mb: 1,
    '& .MuiButtonBase-root': { minHeight: HEADER_HEIGHT },
}

export function headerPosition(isPinned: boolean): AppBarProps['position'] {
    return isPinned ? 'sticky' : 'static'
}

export function headerSx(isPinned: boolean): SxProps<Theme> {
    return isPinned ? pinnedHeaderSx : baseHeaderSx
}

export function pageStyles(isHeaderPinned: boolean) {
    return isHeaderPinned ? pinnedHeaderPageStyles : {}
}

function pinnedHeaderSx(theme: Theme) {
    return {
        ...baseHeaderSx,
        backgroundColor: alpha(headerColor(theme), 0.9),
        backgroundImage: 'none',
        backdropFilter: 'blur(3px)',
    }
}

function pinnedHeaderPageStyles(theme: Theme) {
    const color = headerColor(theme)

    return {
        html: { scrollPaddingTop: HEADER_HEIGHT + 8 },
        body: {
            backgroundImage: `linear-gradient(${color}, ${color})`,
            backgroundSize: `100% ${HEADER_HEIGHT}px`,
            backgroundRepeat: 'no-repeat',
        },
    }
}

function headerColor({ palette }: Theme) {
    return palette.mode === 'dark' ? 'rgb(39, 39, 39)' : palette.primary.main
}
