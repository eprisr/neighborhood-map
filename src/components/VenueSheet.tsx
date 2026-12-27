import { useEffect, useState } from 'react'
import { Dialog, Slide } from '@mui/material'
import {
	CheckCircle,
	Close,
	NearMeOutlined,
	Place,
	PlaceOutlined,
	ShoppingBagOutlined,
} from '@mui/icons-material'
import banner from '../assets/banner.webp'
import { useSearch } from '../SearchContext'
import { Venue } from '../types'
import { directionsUrl, formatMiles } from '../utils/venues'
import { stockResult } from './StockDialog'
import { PopularItems, StatusLine } from './VenueCard'

function StockCheck({ venue }: { venue: Venue }) {
	const [checked, setChecked] = useState(false)
	const result = stockResult(venue)
	return (
		<div className="stock-check">
			<div>
				<h3>Still in stock?</h3>
				<p aria-live="polite">
					{checked
						? result.text
						: 'Check if your favorite smoothies are ready-made at this location.'}
				</p>
			</div>
			{checked ? (
				<span className={`stock-pill ${result.tone}`}>
					{result.tone === 'good' && <CheckCircle />}
					{result.short}
				</span>
			) : (
				<button className="btn outline" onClick={() => setChecked(true)}>
					Check
				</button>
			)}
		</div>
	)
}

/** Full-height location details on mobile. */
export default function VenueSheet() {
	const { selected, detailsOpen, setDetailsOpen } = useSearch()
	// Keep the last venue mounted so it does not vanish during the exit slide.
	const [venue, setVenue] = useState<Venue | null>(selected)
	useEffect(() => {
		if (selected) setVenue(selected)
	}, [selected])

	const close = () => setDetailsOpen(false)
	const orderUrl = venue?.website ?? (venue?.tel && `tel:${venue.tel}`)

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
						<div className="actions">
							<a
								className="btn primary"
								href={directionsUrl(venue)}
								target="_blank"
								rel="noreferrer">
								<NearMeOutlined /> Get Directions
							</a>
							{orderUrl ? (
								<a
									className="btn soft"
									href={orderUrl}
									target="_blank"
									rel="noreferrer">
									<ShoppingBagOutlined /> Order Ahead
								</a>
							) : (
								<button
									className="btn soft"
									disabled
									title="No online ordering listed for this location">
									<ShoppingBagOutlined /> Order Ahead
								</button>
							)}
						</div>
						<StockCheck key={venue.id} venue={venue} />
						{venue.popular.length > 0 && (
							<>
								<h3>Popular at this location</h3>
								<PopularItems venue={venue} />
							</>
						)}
					</div>
				</>
			)}
		</Dialog>
	)
}
