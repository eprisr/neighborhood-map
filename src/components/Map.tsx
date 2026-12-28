import { useEffect, useRef, useState } from 'react'
import {
	AdvancedMarker,
	Map,
	useMap,
} from '@vis.gl/react-google-maps'
import { Add, ChevronRight, Fullscreen, GpsFixed, Remove } from '@mui/icons-material'
import { useSearch } from '../SearchContext'
import { Venue } from '../types'
import { formatMiles, STATUS_LABEL } from '../utils/venues'
import CupPin, { Legend } from './CupPin'

const MAP_ID = import.meta.env.VITE_MAP_ID_DEMO

const MIN_ZOOM = 3
const MAX_ZOOM = 18

const zoomForRadius = (miles: number) =>
	miles <= 5 ? 12 : miles <= 10 ? 11 : miles <= 25 ? 10 : 9

function Marker({ venue, selected }: { venue: Venue; selected: boolean }) {
	return (
		<span className={`marker ${selected ? 'selected' : ''}`}>
			{selected && (
				<span className="callout">
					<CupPin status={venue.status} />
					<span>
						<strong>{venue.name}</strong>
						<small>
							{[
								formatMiles(venue.miles),
								venue.status !== 'unknown' && STATUS_LABEL[venue.status],
							]
								.filter(Boolean)
								.join(' · ')}
						</small>
					</span>
					<ChevronRight />
				</span>
			)}
			<CupPin status={venue.status} />
		</span>
	)
}

interface LayerProps {
	zoom: number
	setZoom: (zoom: number) => void
	onPick: (venue: Venue) => void
}

function MapLayer({ zoom, setZoom, onPick }: LayerProps) {
	const map = useMap()
	const { center, visible, selected, usingLocation } = useSearch()

	useEffect(() => map?.panTo(center), [map, center])
	useEffect(() => {
		if (selected) map?.panTo(selected.position)
	}, [map, selected])

	return (
		<Map
			defaultCenter={center}
			zoom={zoom}
			onZoomChanged={(e) => setZoom(e.detail.zoom)}
			minZoom={MIN_ZOOM}
			maxZoom={MAX_ZOOM}
			mapId={MAP_ID || 'DEMO_MAP_ID'}
			gestureHandling="greedy"
			disableDefaultUI
			clickableIcons={false}>
			{usingLocation && (
				<AdvancedMarker position={center} title="You are here">
					<span className="you" />
				</AdvancedMarker>
			)}
			{visible.map((v) => (
				<AdvancedMarker
					key={v.id}
					position={v.position}
					title={v.name}
					zIndex={selected?.id === v.id ? 1000 : undefined}
					onClick={() => onPick(v)}>
					<Marker venue={v} selected={selected?.id === v.id} />
				</AdvancedMarker>
			))}
		</Map>
	)
}

export default function GoogleMap({ isMobile }: { isMobile: boolean }) {
	const s = useSearch()
	const panel = useRef<HTMLElement>(null)
	const [zoom, setZoom] = useState(() => zoomForRadius(s.radius))

	useEffect(() => {
		setZoom(zoomForRadius(s.radius))
	}, [s.radius, s.center])

	// First click highlights; clicking the highlighted pin or its callout opens it.
	const onPick = (v: Venue) => {
		const again = s.selected?.id === v.id
		if (again && !isMobile) s.setView('list')
		s.reveal(v, again)
	}

	const step = (by: number) =>
		setZoom((z) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(z) + by)))

	const toggleFullscreen = () => {
		if (document.fullscreenElement) document.exitFullscreen()
		else panel.current?.requestFullscreen?.().catch(() => {})
	}

	return (
		<section className="map" ref={panel} aria-label="Map of locations">
			<MapLayer zoom={zoom} setZoom={setZoom} onPick={onPick} />
			{s.hoursKnown && <Legend />}
			{!isMobile && (
				<button
					className="map-btn fullscreen"
					aria-label="Toggle full screen map"
					onClick={toggleFullscreen}>
					<Fullscreen />
				</button>
			)}
			<div className="map-controls">
				<button
					className="map-btn round"
					aria-label="Use my location"
					disabled={s.locating}
					onClick={s.locate}>
					<GpsFixed />
				</button>
				<div className="zoom">
					<button aria-label="Zoom in" onClick={() => step(1)}>
						<Add />
					</button>
					<button aria-label="Zoom out" onClick={() => step(-1)}>
						<Remove />
					</button>
				</div>
			</div>
		</section>
	)
}
