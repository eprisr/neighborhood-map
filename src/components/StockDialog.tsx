import { useEffect, useState } from 'react'
import { Dialog } from '@mui/material'
import { ArrowForward, Check, Close, QuestionMark } from '@mui/icons-material'
import { useSearch } from '../SearchContext'
import { Venue } from '../types'
import { directionsUrl } from '../utils/venues'
import { VenueSummary } from './VenueCard'

/**
 * There is no live inventory feed yet: `inStock` is only set by demo data.
 * When a source exists, map it in `toVenue` and these states light up as is.
 */
export function stockResult(v: Venue) {
	if (v.status === 'closed')
		return {
			tone: 'none',
			title: 'Closed right now',
			short: 'Closed',
			text: `${v.name} is closed. Check back when they open.`,
		}
	if (v.inStock === true)
		return {
			tone: 'good',
			title: 'Still in stock!',
			short: 'In stock!',
			text: `${v.name} has ready-made smoothies right now.`,
		}
	if (v.inStock === false)
		return {
			tone: 'none',
			title: 'Sold out for now',
			short: 'Sold out',
			text: `${v.name} is out of ready-made smoothies.`,
		}
	return {
		tone: 'unknown',
		title: 'We can’t tell yet',
		short: 'Unknown',
		text: `${v.name} doesn’t share live stock. ${
			v.tel ? 'Give them a call to check.' : 'Check with them before you go.'
		}`,
	}
}

export default function StockDialog() {
	const { stockVenue, setStockVenue } = useSearch()
	const [venue, setVenue] = useState<Venue | null>(null)
	useEffect(() => {
		if (stockVenue) setVenue(stockVenue)
	}, [stockVenue])

	const close = () => setStockVenue(null)
	const result = venue && stockResult(venue)

	return (
		<Dialog
			open={!!stockVenue}
			onClose={close}
			slotProps={{ paper: { className: 'modal' } }}
			aria-labelledby="stock-title"
			aria-describedby="stock-text">
			{venue && result && (
				<>
					<button className="icon-btn close" aria-label="Close" onClick={close}>
						<Close />
					</button>
					<span className={`badge ${result.tone}`}>
						{result.tone === 'good' ? (
							<Check />
						) : result.tone === 'unknown' ? (
							<QuestionMark />
						) : (
							<Close />
						)}
					</span>
					<h2 id="stock-title">{result.title}</h2>
					<p id="stock-text">{result.text}</p>
					<div className="card card-main">
						<VenueSummary venue={venue} />
					</div>
					{result.tone === 'good' ? (
						<a
							className="btn primary"
							href={directionsUrl(venue)}
							target="_blank"
							rel="noreferrer"
							onClick={close}>
							Great! Let’s go <ArrowForward />
						</a>
					) : result.tone === 'unknown' && venue.tel ? (
						<a className="btn primary" href={`tel:${venue.tel}`}>
							Call {venue.tel}
						</a>
					) : (
						<button className="btn primary" onClick={close}>
							Find another spot
						</button>
					)}
				</>
			)}
		</Dialog>
	)
}
