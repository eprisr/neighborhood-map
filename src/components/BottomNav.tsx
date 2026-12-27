import {
	LocalDrinkOutlined,
	MoreHoriz,
	Place,
	ShoppingBagOutlined,
} from '@mui/icons-material'
import { useSearch } from '../SearchContext'
import { InfoTopic } from './InfoDialog'

export default function BottomNav({
	onInfo,
	onOrder,
}: {
	onInfo: (topic: InfoTopic) => void
	onOrder: () => void
}) {
	const { setView } = useSearch()
	return (
		<nav className="bottom-nav" aria-label="Main">
			<button aria-current="page" onClick={() => setView('list')}>
				<Place /> Locations
			</button>
			<button onClick={() => onInfo('menu')}>
				<LocalDrinkOutlined /> Menu
			</button>
			<button onClick={onOrder}>
				<ShoppingBagOutlined /> Order
			</button>
			<button onClick={() => onInfo('more')}>
				<MoreHoriz /> More
			</button>
		</nav>
	)
}
