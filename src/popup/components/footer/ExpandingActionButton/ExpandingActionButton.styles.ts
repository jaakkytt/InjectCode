import { SxProps, Theme } from '@mui/material'

import { NARROW_POPUP_MEDIA } from '../../../styles/popupMedia'

export const popperSx: SxProps<Theme> = { zIndex: 1 }

export const stackSx: SxProps<Theme> = {
    mr: 2,
    gap: 2,
    alignItems: 'flex-end',
    [NARROW_POPUP_MEDIA]: { mr: 0, mb: 1, gap: 1 },
}
