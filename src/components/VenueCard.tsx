import {
	ChevronRight,
	DirectionsCarOutlined,
	ExpandLess,
	LocalDrinkOutlined,
	NearMeOutlined,
	OpenInNew,
	PhoneOutlined,
	Schedule,
} from '@mui/icons-material'
import { useSearch } from '../SearchContext'
import { Venue } from '../types'
import { directionsUrl, formatMiles, STATUS_LABEL } from '../utils/venues'

export function StatusLine({ venue }: { venue: Venue }) {
	if (venue.status === 'unknown') return null
	return (
		<span className={`status ${venue.status}`}>
			<b>{STATUS_LABEL[venue.status]}</b>
			{venue.hoursText && ` · ${venue.hoursText}`}
		</span>
	)
}

function VenueSummary({ venue }: { venue: Venue }) {
	return (
		<>
			<img src={venue.thumb} alt="" loading="lazy" />
			<span className="summary">
				<strong>{venue.name}</strong>
				<StatusLine venue={venue} />
				<span className="miles">{formatMiles(venue.miles)}</span>
				<small>{venue.address}</small>
			</span>
		</>
	)
}

/** The ways to reach a place that we actually have. */
export function ContactFacts({ venue }: { venue: Venue }) {
	return (
		<ul className="facts">
			{venue.status !== 'unknown' && (
				<li className={venue.status}>
					<Schedule />
					<span>
						<b>{venue.status === 'open' ? 'Open now' : 'Closed'}</b>
						{venue.hoursText}
					</span>
				</li>
			)}
			{venue.driveThru !== undefined && (
				<li className={venue.driveThru ? 'open' : ''}>
					<DirectionsCarOutlined />
					<span>
						<b>Drive-thru</b>
						{venue.driveThru ? 'Available' : 'Not available'}
					</span>
				</li>
			)}
			{venue.tel && (
				<li>
					<PhoneOutlined />
					<a href={`tel:${venue.tel}`}>{venue.tel}</a>
				</li>
			)}
			{venue.category && (
				<li>
					<LocalDrinkOutlined />
					<span>{venue.category}</span>
				</li>
			)}
		</ul>
	)
}

export function Photos({ venue }: { venue: Venue }) {
	if (!venue.photos.length) return null
	return (
		<div className="photos">
			{venue.photos.slice(0, 6).map((p) => (
				<img
					key={p}
					src={p.replace('/original/', '/300x300/')}
					alt={venue.name}
					loading="lazy"
				/>
			))}
		</div>
	)
}

export function Actions({ venue }: { venue: Venue }) {
	return (
		<div className="actions">
			<a
				className="btn primary"
				href={directionsUrl(venue)}
				target="_blank"
				rel="noreferrer">
				<NearMeOutlined /> Get Directions
			</a>
			{venue.website ? (
				<a
					className="btn outline"
					href={venue.website}
					target="_blank"
					rel="noreferrer">
					Website <OpenInNew />
				</a>
			) : (
				venue.tel && (
					<a className="btn outline" href={`tel:${venue.tel}`}>
						<PhoneOutlined /> Call
					</a>
				)
			)}
		</div>
	)
}

/**
 * Desktop: clicking expands the card in place.
 * Mobile: the first tap highlights it on the map, the next opens the full sheet.
 */
export default function VenueCard({
	venue,
	isMobile,
}: {
	venue: Venue
	isMobile: boolean
}) {
	const { selected, setSelectedId, reveal } = useSearch()
	const isSelected = selected?.id === venue.id
	const open = isSelected && !isMobile

	return (
		<li
			className={`card ${isSelected ? 'selected' : ''}`}
			data-selected={isSelected || undefined}>
			<div className="card-row">
				<button
					className="card-main"
					aria-expanded={isMobile ? undefined : open}
					aria-pressed={isMobile ? isSelected : undefined}
					onClick={() => {
						if (isMobile) reveal(venue, isSelected)
						else setSelectedId(isSelected ? null : venue.id)
					}}>
					<VenueSummary venue={venue} />
					{!isMobile && (open ? <ExpandLess /> : <ChevronRight />)}
				</button>
				{isMobile && (
					<button
						className="card-more"
						aria-label={`Details for ${venue.name}`}
						onClick={() => reveal(venue, true)}>
						<ChevronRight />
					</button>
				)}
			</div>
			{open && (
				<div className="expanded">
					<ContactFacts venue={venue} />
					<Photos venue={venue} />
					<Actions venue={venue} />
				</div>
			)}
		</li>
	)
}
