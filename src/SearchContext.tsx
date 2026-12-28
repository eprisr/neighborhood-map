import { createContext, ReactNode, useContext, useMemo, useState } from 'react'
import { Origin, Venue } from './types'
import { useVenues } from './utils/useData'
import { useLocate } from './utils/useLocate'
import { CURRENT_LOCATION } from './utils/venues'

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

	const moveTo = (next: Origin) => {
		setSelectedId(null)
		setDetailsOpen(false)
		setOriginState(next)
	}
	const { locating, ready, prompt, locate, cancel, dismissPrompt } = useLocate(
		(point) => moveTo({ point, label: CURRENT_LOCATION }),
	)
	const setOrigin = (next: Origin) => {
		cancel()
		moveTo(next)
	}

	const { venues, center, loading, error, retry } = useVenues(origin, ready)

	// A filter we have no data for would just empty the list, so it is hidden.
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

	const clearFilters = () => {
		setOpenNow(false)
		setDriveThru(false)
		setRadius(25)
	}

	/** Select a venue that filters may currently be hiding (picked from search). */
	const reveal = (venue: Venue, details = false) => {
		if (!visible.includes(venue)) {
			setOpenNow(false)
			setDriveThru(false)
			if (venue.miles !== null && venue.miles > radius) setRadius(50)
		}
		setSelectedId(venue.id)
		setDetailsOpen(details)
	}

	return {
		origin, setOrigin,
		usingLocation: origin.label === CURRENT_LOCATION,
		locate, locating, prompt, dismissPrompt,
		radius, setRadius,
		openNow, setOpenNow, hoursKnown,
		driveThru, setDriveThru, driveThruKnown,
		filtered: openNow || driveThru || radius !== 25,
		clearFilters,
		view, setView,
		venues, visible, center, loading, error, retry,
		selected, setSelectedId, reveal,
		detailsOpen, setDetailsOpen,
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
