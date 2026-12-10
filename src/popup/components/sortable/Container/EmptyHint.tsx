import AddCircleIcon from '@mui/icons-material/AddCircle'
import DragHandleIcon from '@mui/icons-material/DragHandle'
import { styled } from '@mui/material/styles'

const Hint = styled('div')(({ theme }) => ({
    ...theme.typography.body1,
    color: theme.palette.text.secondary,
    margin: 'auto',
    display: 'flex',
    alignItems: 'center',
    gap: 5,
    '& > svg': { color: theme.palette.action.disabled },
}))

export default function EmptyHint() {
    return (
        <Hint>
            <DragHandleIcon /> Drag or <AddCircleIcon /> add a script here
        </Hint>
    )
}
