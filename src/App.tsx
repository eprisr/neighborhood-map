import { useMediaQuery } from '@mui/material'
import { SearchProvider, useSearch } from './SearchContext'
import Filters from './components/Filters'
import Hero from './components/Hero'
import LocationPrompt from './components/LocationPrompt'
import MapPanel from './components/MapPanel'
import Results from './components/Results'
import SearchBar from './components/SearchBar'
import VenueSheet from './components/VenueSheet'

function Layout() {
	const isMobile = useMediaQuery('(max-width: 899px)', { noSsr: true })
	const { view } = useSearch()

	return (
		<div className={`app view-${view}`}>
			<Hero isMobile={isMobile} />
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
			{isMobile && <VenueSheet />}
			<LocationPrompt />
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
