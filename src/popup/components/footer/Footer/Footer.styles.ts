import { SxProps, Theme } from '@mui/material'

import { NARROW_POPUP_MEDIA } from '../../../styles/popupMedia'

export const leftStackSx: SxProps<Theme> = {
    flex: '1 1 0',
    flexWrap: 'wrap',
    columnGap: 2,
    rowGap: 1,
    alignItems: 'center',
}

export const scopeStackSx: SxProps<Theme> = {
    justifyContent: 'center',
    alignItems: 'center',
    [NARROW_POPUP_MEDIA]: { flexWrap: 'wrap' },
}

const OPAQUE_DISABLED_BACKGROUND = { light: 'rgb(214, 214, 214)', dark: 'rgb(46, 46, 46)' }

const rootSx = {
    pl: 1,
    pt: 0,
    pr: 1,
    pb: 1,
    flexWrap: 'wrap',
    gap: 1,
    justifyContent: 'safe flex-end',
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

export function pageScrollPadding(isFooterPinned: boolean, footerHeight: number) {
    return { '#root': { scrollPaddingBottom: isFooterPinned ? footerHeight + 8 : 0 } }
}
