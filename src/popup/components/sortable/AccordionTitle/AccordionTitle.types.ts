import React from 'react'

export interface Props {
    value: string
    caption?: string
    allowEditing: boolean
    onChange: (newValue: string) => void
    inputValidator?: (input: string) => string | undefined
    inputTransformer?: (input: string) => string
    children?: React.ReactNode
}

export type AccordionTitleBehaviorProps =
    Pick<Props, 'value' | 'onChange' | 'inputTransformer'>
    & { inputValidator: NonNullable<Props['inputValidator']> }
