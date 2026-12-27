import { useState } from 'react'
import { useMediaQuery } from '@mui/material'
import { SearchProvider, useSearch } from './SearchContext'
import BottomNav from './components/BottomNav'
import Filters from './components/Filters'
import Hero from './components/Hero'
import InfoDialog, { InfoTopic } from './components/InfoDialog'
import MapPanel from './components/MapPanel'
import Results from './components/Results'
import SearchBar from './components/SearchBar'
import StockDialog from './components/StockDialog'
import VenueSheet from './components/VenueSheet'

function Layout() {
	const isMobile = useMediaQuery('(max-width: 899px)', { noSsr: true })
	const { view, venues, reveal, setView } = useSearch()
	const [info, setInfo] = useState<InfoTopic | null>(null)

	// Order Ahead starts from the nearest location that is open (or might be).
	const orderAhead = () => {
		const venue =
			venues.find((v) => v.status === 'open') ??
			venues.find((v) => v.status === 'unknown') ??
			venues[0]
		if (!venue) return
		setView('list')
		reveal(venue, true)
	}

	return (
		<div className={`app view-${view}`}>
			<Hero isMobile={isMobile} onInfo={setInfo} onOrder={orderAhead} />
			<main>
				<div className="toolbar">
					<SearchBar isMobile={isMobile} />
					<Filters />
				</div>
				<div className="content">
					<Results isMobile={isMobile} />
					<MapPanel isMobile={isMobile} />
				</div>
			</main>
			{isMobile && <BottomNav onInfo={setInfo} onOrder={orderAhead} />}
			{isMobile && <VenueSheet />}
			<StockDialog />
			<InfoDialog topic={info} onChange={setInfo} />
		</div>
	)
}

export default function App() {
	return (
		<SearchProvider>
			<Layout />
		</SearchProvider>
	)
}
