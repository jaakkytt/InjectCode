import { createSvgIcon } from '@mui/material/utils'

const DISK = 'M17 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V7z'
const LABEL = 'M5 5h10v4H5z'
const CHECK = 'M10.1 16.83l-2.5-2.5-1.32 1.32 3.82 3.82 7.67-7.67-1.32-1.32z'
const DOT = 'a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0z'
const THREE_DOTS = `M6 15.5${DOT}m4.4 0${DOT}m4.4 0${DOT}`

export const FloppyCheckIcon = createFloppyIcon(CHECK, 'FloppyCheck')

export const FloppyDotsIcon = createFloppyIcon(THREE_DOTS, 'FloppyDots')

function createFloppyIcon(symbol: string, displayName: string) {
    return createSvgIcon(<path fillRule="evenodd" d={`${DISK}${LABEL}${symbol}`} />, displayName)
}
