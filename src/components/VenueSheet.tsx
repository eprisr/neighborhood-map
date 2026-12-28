import { useEffect, useState } from 'react'
import { Dialog, Slide } from '@mui/material'
import { Close, Place, PlaceOutlined } from '@mui/icons-material'
import banner from '../assets/banner.webp'
import { useSearch } from '../SearchContext'
import { Venue } from '../types'
import { formatMiles } from '../utils/venues'
import { Actions, ContactFacts, Photos, StatusLine } from './VenueCard'

/** Full-height location details on mobile. */
export default function VenueSheet() {
	const { selected, detailsOpen, setDetailsOpen } = useSearch()
	// Keep the last venue mounted so it does not vanish during the exit slide.
	const [venue, setVenue] = useState<Venue | null>(selected)
	useEffect(() => {
		if (selected) setVenue(selected)
	}, [selected])

	const close = () => setDetailsOpen(false)

	return (
		<Dialog
			open={detailsOpen && !!selected}
			onClose={close}
			slots={{ transition: Slide }}
			slotProps={{
				transition: { direction: 'up' } as object,
				paper: { className: 'venue-sheet' },
			}}
			aria-labelledby="sheet-title">
			{venue && (
				<>
					<span className="grabber" />
					<button className="icon-btn close" aria-label="Close" onClick={close}>
						<Close />
					</button>
					<div className="sheet-body">
						<img className="banner" src={venue.photos[0] ?? banner} alt="" />
						<h2 id="sheet-title">{venue.name}</h2>
						<StatusLine venue={venue} />
						{venue.miles !== null && (
							<p className="line miles">
								<Place /> {formatMiles(venue.miles)}
							</p>
						)}
						{venue.address && (
							<p className="line">
								<PlaceOutlined /> {venue.address}
							</p>
						)}
						<Actions venue={venue} />
						<ContactFacts venue={venue} />
						<Photos venue={venue} />
					</div>
				</>
			)}
		</Dialog>
	)
}
