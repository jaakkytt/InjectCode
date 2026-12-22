import { Status } from '../AccordionBody.types'
import { Props } from './StatusOutline.types'

const GLYPH_BY_STATUS: Record<Status, string | null> = {
    idle: null,
    upToDate: null,
    unsaved: '⋯',
    saved: '✓',
}

const GLYPHS = Object.values(GLYPH_BY_STATUS).filter(glyph => glyph !== null)

export function useStatusOutlineBehavior({ status }: Props) {
    const shownGlyph = GLYPH_BY_STATUS[status]

    return {
        isNotchOpen: shownGlyph !== null,
        glyphs: GLYPHS.map(glyph => ({ glyph, isShown: glyph === shownGlyph })),
    }
}
