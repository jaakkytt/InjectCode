import EditIcon from '@mui/icons-material/Edit'
import SaveIcon from '@mui/icons-material/Save'
import React from 'react'
import { IconButton, TextField, Typography } from '@mui/material'

import { useAccordionTitleBehavior } from './AccordionTitle.behavior'
import { Props } from './AccordionTitle.types'
import { actionIconWrapperSx, captionSx, titleValueSx } from './AccordionTitle.styles'

export default function AccordionTitle({
    value,
    caption,
    allowEditing,
    onChange,
    inputValidator = (input: string) => input.trim() === '' ? 'This field cannot be empty' : undefined,
    inputTransformer,
    children,
}: Props) {
    const { isEditing, error, inputValue, textFieldRef, handlers } = useAccordionTitleBehavior({
        value,
        onChange,
        inputValidator,
        inputTransformer,
    })

    const readOnlyTitle = (
        <Typography component="span" sx={titleValueSx}>
            {inputValue}
            {caption && (
                <Typography component="span" variant="body2" sx={captionSx}>
                    {' '}{caption}
                </Typography>
            )}
        </Typography>
    )

    if (!allowEditing) {
        return (
            <>
                {children}
                {readOnlyTitle}
            </>
        )
    }

    if (!isEditing) {
        return (
            <>
                <Typography component="span" sx={actionIconWrapperSx}>
                    <IconButton
                        color="primary"
                        component="span"
                        aria-label="Edit"
                        size="medium"
                        onClick={handlers.editClick}
                    >
                        <EditIcon />
                    </IconButton>
                </Typography>
                {readOnlyTitle}
            </>
        )
    }

    return (
        <>
            <Typography component="span" sx={actionIconWrapperSx}>
                <IconButton
                    color="primary"
                    component="span"
                    aria-label="Save"
                    size="medium"
                    onMouseDown={handlers.preventFocusLoss}
                    onClick={handlers.saveClick}
                >
                    <SaveIcon />
                </IconButton>
            </Typography>
            <Typography component="span" sx={titleValueSx}>
                <TextField
                    fullWidth
                    error={!!error}
                    label={error}
                    variant="standard"
                    size="medium"
                    value={inputValue}
                    onClick={handlers.stopClickPropagation}
                    onChange={handlers.change}
                    onBlur={handlers.blur}
                    inputRef={textFieldRef}
                    onKeyDown={handlers.keyDown}
                />
            </Typography>
        </>
    )
}
