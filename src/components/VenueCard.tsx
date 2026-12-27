import { useState } from 'react'
import {
	ChevronRight,
	DirectionsCarOutlined,
	ExpandLess,
	OpenInNew,
	Place,
	Schedule,
} from '@mui/icons-material'
import { useSearch } from '../SearchContext'
import { Venue } from '../types'
import { directionsUrl, formatMiles, STATUS_LABEL } from '../utils/venues'

export function StatusLine({ venue }: { venue: Venue }) {
	return (
		<span className={`status ${venue.status}`}>
			<b>{STATUS_LABEL[venue.status]}</b>
			{venue.hoursText && ` · ${venue.hoursText}`}
		</span>
	)
}

export function VenueSummary({ venue }: { venue: Venue }) {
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

export function PopularItems({ venue }: { venue: Venue }) {
	return (
		<ul className="popular">
			{venue.popular.map((p) => (
				<li key={p.name}>
					<img src={p.image} alt="" />
					{p.name}
				</li>
			))}
		</ul>
	)
}

const TABS = ['Overview', 'Menu', 'Photos'] as const

function Expanded({ venue }: { venue: Venue }) {
	const { setStockVenue } = useSearch()
	const [tab, setTab] = useState<(typeof TABS)[number]>('Overview')
	return (
		<div className="expanded">
			<div className="tabs" role="group" aria-label={`${venue.name} details`}>
				{TABS.map((t) => (
					<button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>
						{t}
					</button>
				))}
			</div>
			{tab === 'Overview' && (
				<ul className="facts">
					<li className={venue.status}>
						<Schedule />
						<span>
							<b>{venue.status === 'open' ? 'Open now' : STATUS_LABEL[venue.status]}</b>
							{venue.hoursText}
						</span>
					</li>
					<li className={venue.driveThru ? 'open' : ''}>
						<DirectionsCarOutlined />
						<span>
							<b>Drive-thru</b>
							{venue.driveThru === undefined
								? 'Unknown'
								: venue.driveThru
									? 'Available'
									: 'Not available'}
						</span>
					</li>
					<li>
						<Place />
						<span>{venue.address || 'Address unavailable'}</span>
					</li>
				</ul>
			)}
			{tab === 'Menu' &&
				(venue.popular.length ? (
					<PopularItems venue={venue} />
				) : (
					<p className="tab-note">
						{venue.website ? (
							<a href={venue.website} target="_blank" rel="noreferrer">
								See the menu on their website
							</a>
						) : (
							'No menu listed for this location.'
						)}
					</p>
				))}
			{tab === 'Photos' &&
				(venue.photos.length ? (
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
				) : (
					<p className="tab-note">No photos of this location yet.</p>
				))}
			<div className="actions">
				<a
					className="btn primary"
					href={directionsUrl(venue)}
					target="_blank"
					rel="noreferrer">
					Get Directions <OpenInNew />
				</a>
				<button className="btn outline" onClick={() => setStockVenue(venue)}>
					Still in stock?
				</button>
			</div>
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
			{open && <Expanded venue={venue} />}
		</li>
	)
}
