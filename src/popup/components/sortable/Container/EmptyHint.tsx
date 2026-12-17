import DragHandleIcon from '@mui/icons-material/DragHandle'
import { styled } from '@mui/material/styles'

import AddIconRef from '../../../../shared/components/AddIconRef'

const Hint = styled('div')(({ theme }) => ({
    ...theme.typography.body1,
    color: theme.palette.text.secondary,
    margin: 'auto',
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
}))

export default function EmptyHint() {
    return (
        <Hint>
            <DragHandleIcon color="disabled" /> Drag or <AddIconRef color="disabled" /> add a script here
        </Hint>
    )
}
