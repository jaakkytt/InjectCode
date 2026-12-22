import { SxProps, Theme } from '@mui/material'

import { NARROW_POPUP_MEDIA, SHORT_POPUP_MEDIA } from './popupMedia'

export const popupDialogSx: SxProps<Theme> = {
    '.MuiDialogActions-spacing': { pt: 0, pl: 3, pr: 3, pb: 3 },
    [NARROW_POPUP_MEDIA]: {
        '.MuiDialog-paper': { mx: 1, width: 'calc(100% - 16px)' },
        '.MuiDialogTitle-root, .MuiDialogContent-root': { px: 2 },
        '.MuiDialogActions-spacing': { px: 2, pb: 2, flexWrap: 'wrap', rowGap: 1 },
    },
    [SHORT_POPUP_MEDIA]: {
        '.MuiDialog-paper': { my: 1, maxHeight: 'calc(100% - 16px)' },
        '.MuiDialogContent-root': { flex: 'none', overflowY: 'visible' },
    },
}
