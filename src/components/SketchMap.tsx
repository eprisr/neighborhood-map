import { PointerEvent, ReactNode, useEffect, useRef, useState } from 'react'
import { useSearch } from '../SearchContext'
import { LatLng, Venue } from '../types'
import { DEMO } from '../utils/demoData'

/**
 * Illustrated stand-in for Google Maps, used in demo mode and when the Maps API
 * is not available. Pins sit at true positions; the Charlotte roads are approximate.
 */

const project = ({ lat, lng }: LatLng, zoom: number) => {
	const size = 256 * 2 ** zoom
	const sin = Math.sin((lat * Math.PI) / 180)
	return {
		x: ((lng + 180) / 360) * size,
		y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * size,
	}
}

const unproject = (x: number, y: number, zoom: number): LatLng => {
	const size = 256 * 2 ** zoom
	return {
		lng: (x / size) * 360 - 180,
		lat: (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / size))) * 180) / Math.PI,
	}
}

type Line = [number, number][]
const HIGHWAYS: Line[] = [
	[[35.6, -80.86], [35.42, -80.855], [35.3, -80.845], [35.23, -80.85], [35.15, -80.88], [35.0, -80.93], [34.85, -80.98]],
	[[35.2, -81.35], [35.25, -81.1], [35.24, -80.95], [35.27, -80.84], [35.31, -80.75], [35.4, -80.62], [35.55, -80.5]],
	[[35.35, -80.86], [35.345, -80.76], [35.29, -80.69], [35.2, -80.67], [35.11, -80.72], [35.06, -80.82], [35.09, -80.92], [35.17, -80.99], [35.27, -80.98], [35.33, -80.94], [35.35, -80.86]],
]
const ROADS: Line[] = [
	[[35.55, -81.2], [35.36, -80.98], [35.24, -80.84], [35.12, -80.7], [34.98, -80.5]],
	[[35.0, -81.2], [35.14, -80.97], [35.22, -80.85], [35.34, -80.69], [35.5, -80.6]],
	[[35.42, -81.1], [35.38, -80.9], [35.36, -80.7], [35.3, -80.5]],
	[[34.95, -80.85], [35.1, -80.85], [35.2, -80.83], [35.3, -80.79], [35.48, -80.75]],
	[[35.17, -81.2], [35.18, -80.95], [35.16, -80.8], [35.2, -80.55]],
]
const WATER: Line[] = [
	[[35.62, -80.95], [35.52, -80.92], [35.47, -80.96], [35.42, -80.94], [35.35, -80.99], [35.27, -81.01], [35.18, -81.01], [35.08, -81.05], [34.95, -81.0]],
	[[35.47, -80.96], [35.49, -80.88]],
	[[35.42, -80.94], [35.44, -81.02]],
]
const LABELS: [string, number, number, string?][] = [
	['Charlotte', 35.222, -80.843, 'city'],
	['Huntersville', 35.411, -80.843],
	['Harrisburg', 35.325, -80.655],
	['Mt Holly', 35.298, -81.016],
	['Mint Hill', 35.18, -80.645],
	['Matthews', 35.105, -80.71],
	['Pineville', 35.083, -80.89],
	['Concord', 35.409, -80.58],
]

interface SketchMapProps {
	zoom: number
	setZoom: (zoom: number) => void
	onPick: (venue: Venue) => void
	renderMarker: (venue: Venue) => ReactNode
}

export default function SketchMap({ zoom, onPick, renderMarker }: SketchMapProps) {
	const { center: origin, visible, selected, usingLocation } = useSearch()
	const box = useRef<HTMLDivElement>(null)
	const [size, setSize] = useState({ w: 0, h: 0 })
	const [center, setCenter] = useState(origin)
	const drag = useRef<{ x: number; y: number; from: LatLng } | null>(null)

	useEffect(() => setCenter(origin), [origin])
	useEffect(() => {
		if (selected) setCenter(selected.position)
	}, [selected])
	useEffect(() => {
		const el = box.current!
		const observer = new ResizeObserver(() =>
			setSize({ w: el.clientWidth, h: el.clientHeight }),
		)
		observer.observe(el)
		return () => observer.disconnect()
	}, [])

	const c = project(center, zoom)
	const at = (p: LatLng) => {
		const q = project(p, zoom)
		return { x: q.x - c.x + size.w / 2, y: q.y - c.y + size.h / 2 }
	}
	const points = (line: Line) =>
		line
			.map(([lat, lng]) => {
				const p = at({ lat, lng })
				return `${p.x.toFixed(1)},${p.y.toFixed(1)}`
			})
			.join(' ')

	const onMove = (e: PointerEvent) => {
		if (!drag.current) return
		const start = project(drag.current.from, zoom)
		setCenter(
			unproject(
				start.x - (e.clientX - drag.current.x),
				start.y - (e.clientY - drag.current.y),
				zoom,
			),
		)
	}
	const endDrag = () => (drag.current = null)

	return (
		<div
			className="sketch"
			ref={box}
			onPointerDown={(e) => {
				if ((e.target as HTMLElement).closest('button')) return
				drag.current = { x: e.clientX, y: e.clientY, from: center }
				e.currentTarget.setPointerCapture(e.pointerId)
			}}
			onPointerMove={onMove}
			onPointerUp={endDrag}
			onPointerCancel={endDrag}>
			<svg aria-hidden="true">
				{WATER.map((l, i) => (
					<polyline key={i} className="water" points={points(l)} />
				))}
				{ROADS.map((l, i) => (
					<polyline key={i} className="road" points={points(l)} />
				))}
				{HIGHWAYS.map((l, i) => (
					<polyline key={i} className="highway" points={points(l)} />
				))}
				{LABELS.map(([name, lat, lng, kind]) => {
					const p = at({ lat, lng })
					return (
						<text key={name} className={kind} x={p.x} y={p.y}>
							{name}
						</text>
					)
				})}
			</svg>
			{usingLocation && (
				<span
					className="you"
					title="You are here"
					style={{ position: 'absolute', left: at(origin).x, top: at(origin).y }}
				/>
			)}
			{visible.map((v) => {
				const p = at(v.position)
				const isSelected = selected?.id === v.id
				return (
					<button
						key={v.id}
						className="sketch-pin"
						aria-label={v.name}
						aria-pressed={isSelected}
						style={{ left: p.x, top: p.y, zIndex: isSelected ? 2 : 1 }}
						onClick={() => onPick(v)}>
						{renderMarker(v)}
					</button>
				)
			})}
			<span className="sketch-note">
				{DEMO ? 'Demo data · illustrated map' : 'Google Maps unavailable · illustrated map'}
			</span>
		</div>
	)
}
