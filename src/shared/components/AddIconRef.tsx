import AddCircleIcon from '@mui/icons-material/AddCircle'
import { SvgIconProps } from '@mui/material'

export default function AddIconRef({ color }: { color: SvgIconProps['color'] }) {
    return <AddCircleIcon color={color} sx={{ verticalAlign: 'middle' }} />
}
