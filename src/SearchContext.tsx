import { createContext, ReactNode, useContext, useMemo, useState } from 'react'
import { LatLng, Origin, Venue } from './types'
import { useVenues } from './utils/useData'

export type View = 'list' | 'map'

function useSearchState() {
	const [origin, setOriginState] = useState<Origin>({
		near: 'Charlotte, NC',
		label: 'Charlotte, NC',
	})
	const [radius, setRadius] = useState(25)
	const [openNow, setOpenNow] = useState(false)
	const [driveThru, setDriveThru] = useState(false)
	const [view, setView] = useState<View>('list')
	const [selectedId, setSelectedId] = useState<string | null>(null)
	const [detailsOpen, setDetailsOpen] = useState(false)
	const [stockVenue, setStockVenue] = useState<Venue | null>(null)
	const [locateError, setLocateError] = useState('')

	const { venues, center, loading, error, retry } = useVenues(origin)

	// A filter we have no data for would just empty the list, so it is disabled.
	const hoursKnown = venues.some((v) => v.status !== 'unknown')
	const driveThruKnown = venues.some((v) => v.driveThru !== undefined)

	const visible = useMemo(
		() =>
			venues.filter(
				(v) =>
					(v.miles === null || v.miles <= radius) &&
					(!openNow || !hoursKnown || v.status === 'open') &&
					(!driveThru || !driveThruKnown || v.driveThru),
			),
		[venues, radius, openNow, driveThru, hoursKnown, driveThruKnown],
	)
	const selected = visible.find((v) => v.id === selectedId) ?? null

	const setOrigin = (next: Origin) => {
		setSelectedId(null)
		setDetailsOpen(false)
		setLocateError('')
		setOriginState(next)
	}

	const clearFilters = () => {
		setOpenNow(false)
		setDriveThru(false)
		setRadius(25)
	}

	/** Select a venue that filters may currently be hiding (search, Order Ahead). */
	const reveal = (venue: Venue, details = false) => {
		if (!visible.includes(venue)) {
			setOpenNow(false)
			setDriveThru(false)
			if (venue.miles !== null && venue.miles > radius) setRadius(50)
		}
		setSelectedId(venue.id)
		setDetailsOpen(details)
	}

	const locate = () => {
		if (!navigator.geolocation) {
			setLocateError('Your browser can’t share your location.')
			return
		}
		navigator.geolocation.getCurrentPosition(
			({ coords }) => {
				const point: LatLng = { lat: coords.latitude, lng: coords.longitude }
				setOrigin({ point, label: 'Current location' })
			},
			() => setLocateError('We couldn’t get your location. Search for a city instead.'),
			{ timeout: 10000 },
		)
	}

	return {
		origin, setOrigin, locate, locateError,
		radius, setRadius,
		openNow, setOpenNow, hoursKnown,
		driveThru, setDriveThru, driveThruKnown,
		filtered: openNow || driveThru || radius !== 25,
		clearFilters,
		view, setView,
		venues, visible, center, loading, error, retry,
		selected, setSelectedId, reveal,
		detailsOpen, setDetailsOpen,
		stockVenue, setStockVenue,
	}
}

const SearchContext = createContext<ReturnType<typeof useSearchState> | null>(null)

export function SearchProvider({ children }: { children: ReactNode }) {
	return <SearchContext value={useSearchState()}>{children}</SearchContext>
}

export function useSearch() {
	const value = useContext(SearchContext)
	if (!value) throw new Error('useSearch must be used inside SearchProvider')
	return value
}
