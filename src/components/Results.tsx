import { PointerEvent, useEffect, useRef } from 'react'
import { Close, KeyboardArrowUp } from '@mui/icons-material'
import { useSearch } from '../SearchContext'
import VenueCard from './VenueCard'

export default function Results({ isMobile }: { isMobile: boolean }) {
	const s = useSearch()
	const list = useRef<HTMLUListElement>(null)
	const dragStart = useRef<number | null>(null)
	const expanded = s.view === 'list'

	const selectedId = s.selected?.id
	useEffect(() => {
		if (!selectedId) return
		const ul = list.current
		const card = ul?.querySelector<HTMLElement>('[data-selected]')
		// Scroll only the list, never the page.
		if (ul && card) {
			const top = card.offsetTop - ul.offsetTop
			if (top < ul.scrollTop || top + 120 > ul.scrollTop + ul.clientHeight)
				ul.scrollTo({ top: top - 4, behavior: 'smooth' })
		}
	}, [selectedId, s.view])

	const count = s.visible.length
	const heading = s.loading
		? 'Finding smoothies…'
		: s.error
			? 'No locations to show'
			: `${count} location${count === 1 ? '' : 's'} near ${
					'near' in s.origin && s.origin.near === 'Charlotte, NC'
						? 'you'
						: s.origin.label === 'Current location'
							? 'you'
							: s.origin.label
				}`

	const onPointerUp = (e: PointerEvent) => {
		if (dragStart.current === null) return
		const moved = e.clientY - dragStart.current
		dragStart.current = null
		if (Math.abs(moved) > 24) s.setView(moved < 0 ? 'list' : 'map')
	}

	return (
		<section className="results" id="locations" aria-label="Locations">
			<div
				className="results-head"
				onPointerDown={(e) => {
					if (!isMobile) return
					dragStart.current = e.clientY
					// Keep receiving the drag once it leaves the header.
					if (!(e.target as HTMLElement).closest('button'))
						e.currentTarget.setPointerCapture(e.pointerId)
				}}
				onPointerUp={onPointerUp}
				onPointerCancel={() => (dragStart.current = null)}>
				{isMobile && <span className="grabber" />}
				<h2 aria-live="polite">{heading}</h2>
				{s.filtered && (
					<button className="link" onClick={s.clearFilters}>
						Clear filters
					</button>
				)}
				{isMobile && (
					<button
						className="icon-btn"
						aria-label={expanded ? 'Collapse list' : 'Show list'}
						onClick={() => s.setView(expanded ? 'map' : 'list')}>
						{expanded ? <Close /> : <KeyboardArrowUp />}
					</button>
				)}
			</div>
			{(!isMobile || expanded) && (
				<ul className="cards" ref={list} aria-busy={s.loading}>
					{s.loading &&
						[0, 1, 2].map((i) => <li key={i} className="card skeleton" />)}
					{!s.loading && s.error && (
						<li className="empty" role="alert">
							<p>{s.error}</p>
							<button className="btn outline" onClick={s.retry}>
								Try again
							</button>
						</li>
					)}
					{!s.loading && !s.error && count === 0 && (
						<li className="empty">
							<p>
								{s.venues.length
									? 'Nothing matches these filters. Try a wider distance or fewer filters.'
									: 'No smoothie spots found here yet. Try a nearby city.'}
							</p>
							{s.filtered && (
								<button className="btn outline" onClick={s.clearFilters}>
									Clear filters
								</button>
							)}
						</li>
					)}
					{!s.loading &&
						s.visible.map((v) => (
							<VenueCard key={v.id} venue={v} isMobile={isMobile} />
						))}
				</ul>
			)}
		</section>
	)
}
