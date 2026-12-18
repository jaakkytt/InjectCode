import { styled } from '@mui/material/styles'

import {
    EDITOR_BORDER_COLOR,
    EDITOR_SYMBOL_COLOR,
    MAXIMIZED_BORDER_TOP,
    NOTCH_ABOVE_BORDER,
    NOTCH_HEIGHT,
} from '../AccordionBody.styles'

const GLYPH_FADE_MS = 200

export const Outline = styled('fieldset')({
    position: 'absolute',
    inset: `${-NOTCH_ABOVE_BORDER}px 0 0`,
    zIndex: 1,
    boxSizing: 'border-box',
    margin: 0,
    padding: '0 8px',
    minWidth: 0,
    border: `1px solid var(${EDITOR_BORDER_COLOR})`,
    borderRadius: 'inherit',
    color: `var(${EDITOR_SYMBOL_COLOR})`,
    pointerEvents: 'none',
    '[data-maximized] &': {
        position: 'sticky',
        inset: `calc(${MAXIMIZED_BORDER_TOP} - ${NOTCH_ABOVE_BORDER}px) auto auto 0`,
        zIndex: 2,
        width: '100cqw',
        margin: `${-NOTCH_ABOVE_BORDER}px 0 ${NOTCH_ABOVE_BORDER - NOTCH_HEIGHT}px`,
        borderWidth: '1px 0 0',
        borderRadius: 0,
    },
})

export const Notch = styled('legend', { shouldForwardProp: (prop) => prop !== 'isOpen' })<{ isOpen: boolean }>(
    ({ theme }) => ({
        display: 'grid',
        justifyItems: 'center',
        maxWidth: 0.01,
        height: NOTCH_HEIGHT,
        padding: 0,
        overflowX: 'clip',
        fontSize: 16,
        lineHeight: `${NOTCH_HEIGHT}px`,
        transition: theme.transitions.create('max-width', { duration: 0, delay: GLYPH_FADE_MS }),
        variants: [{ props: { isOpen: true }, style: { maxWidth: '100%', transition: 'none' } }],
    }),
)

export const Glyph = styled('span', { shouldForwardProp: (prop) => prop !== 'isShown' })<{ isShown: boolean }>(
    ({ theme }) => ({
        gridArea: '1 / 1',
        padding: '0 4px',
        opacity: 0,
        transition: theme.transitions.create('opacity', { duration: GLYPH_FADE_MS }),
        variants: [{ props: { isShown: true }, style: { opacity: 1 } }],
    }),
)
