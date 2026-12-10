import { SxProps, Theme } from '@mui/material'

export const leftStackSx: SxProps<Theme> = { justifyContent: 'flex-end', alignItems: 'center' }

export const scopeStackSx: SxProps<Theme> = { justifyContent: 'flex-end', alignItems: 'center' }

const OPAQUE_DISABLED_BACKGROUND = { light: 'rgb(214, 214, 214)', dark: 'rgb(46, 46, 46)' }

const rootSx = {
    pl: 1,
    pt: 0,
    pr: 1,
    pb: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
}

const pinnedRootSx: SxProps<Theme> = {
    ...rootSx,
    position: 'sticky',
    bottom: 0,
    zIndex: 1,
    pt: 1,
    backdropFilter: 'blur(3px)',
    borderTop: 1,
    borderColor: 'background.default',
}

export const runAllButtonSx: SxProps<Theme> = theme => ({
    '&.Mui-disabled': { backgroundColor: OPAQUE_DISABLED_BACKGROUND[theme.palette.mode] },
})

export function rootStackSx(isPinned: boolean): SxProps<Theme> {
    return isPinned ? pinnedRootSx : rootSx
}

export function pageScrollPadding(isFooterPinned: boolean) {
    return { html: { scrollPaddingBottom: isFooterPinned ? 57 + 8 : 0 } }
}
