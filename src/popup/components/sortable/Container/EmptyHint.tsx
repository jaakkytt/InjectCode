import AddIcon from '@mui/icons-material/Add'
import DragHandleIcon from '@mui/icons-material/DragHandle'
import { styled } from '@mui/material/styles'

const Hint = styled('div')(({ theme }) => ({
    ...theme.typography.body1,
    color: theme.palette.text.secondary,
    margin: 'auto',
    display: 'flex',
    alignItems: 'center',
}))

const IconSlot = styled('span')(({ theme }) => ({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 24,
    height: 24,
    borderRadius: '50%',
    margin: '0 5px',
    color: theme.palette.action.disabled,
    '& > svg': { fontSize: 20 },
}))

const PlusCircle = styled(IconSlot)(({ theme }) => ({
    backgroundColor: theme.palette.action.disabledBackground,
    '& > svg': { fontSize: 18 },
}))

export default function EmptyHint() {
    return (
        <Hint>
            <IconSlot><DragHandleIcon /></IconSlot> Drag or <PlusCircle><AddIcon /></PlusCircle> add a script here
        </Hint>
    )
}
