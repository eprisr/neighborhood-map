import { useMediaQuery } from '@mui/material'
import { useSearch } from './SearchContext'
import MapsProvider from './MapsProvider'
import Filters from './components/Filters'
import Hero from './components/Hero'
import LocationPrompt from './components/LocationPrompt'
import Results from './components/Results'
import Search from './components/Search'
import VenueSheet from './components/VenueSheet'

function AppContent() {
	const isMobile = useMediaQuery('(max-width: 899px)', { noSsr: true })
	const { view } = useSearch()

	return (
		<div className={`app view-${view}`}>
			<Hero isMobile={isMobile} />
			<main>
				<div className="toolbar">
					<Search isMobile={isMobile} />
					<Filters />
				</div>
				<div className="content">
					<Results isMobile={isMobile} />
					<MapsProvider isMobile={isMobile} />
				</div>
			</main>
			{isMobile && <VenueSheet />}
			<LocationPrompt />
		</div>
	)
}

export default AppContent
