import React from 'react'

import { useStatusOutlineBehavior } from './StatusOutline.behavior'
import { Props } from './StatusOutline.types'
import { Glyph, Notch, Outline } from './StatusOutline.styles'

export default function StatusOutline({ status }: Props) {
    const { isNotchOpen, glyphs } = useStatusOutlineBehavior({ status })

    return (
        <Outline aria-hidden>
            <Notch isOpen={isNotchOpen}>
                {glyphs.map(({ glyph, isShown }) => (
                    <Glyph key={glyph} isShown={isShown}>{glyph}</Glyph>
                ))}
            </Notch>
        </Outline>
    )
}
