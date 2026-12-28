import { LatLng, Origin, Venue, VenueStatus } from '../types'
import strawberry from '../assets/thumb-strawberry.webp'
import mango from '../assets/thumb-mango.webp'
import berry from '../assets/thumb-berry.webp'
import green from '../assets/thumb-green.webp'
import peach from '../assets/thumb-peach.webp'

const THUMBS = [strawberry, mango, berry, green, peach]
const METERS_PER_MILE = 1609.344

export const CURRENT_LOCATION = 'Current location'

export const RADIUS_OPTIONS = [5, 10, 25, 50]
export const MAX_RADIUS_METERS = Math.round(50 * METERS_PER_MILE)

export const STATUS_LABEL: Record<VenueStatus, string> = {
	open: 'Open',
	closed: 'Closed',
	unknown: 'Hours unknown',
}

export function milesBetween(a: LatLng, b: LatLng) {
	const rad = Math.PI / 180
	const dLat = (b.lat - a.lat) * rad
	const dLng = (b.lng - a.lng) * rad
	const h =
		Math.sin(dLat / 2) ** 2 +
		Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2
	return 3958.8 * 2 * Math.asin(Math.sqrt(h))
}

/** "2000" -> "8:00 PM" */
function formatTime(hhmm: unknown) {
	const digits = String(hhmm ?? '').replace(/\D/g, '')
	if (digits.length !== 4) return ''
	const hour = Number(digits.slice(0, 2)) % 24
	return `${hour % 12 || 12}:${digits.slice(2)} ${hour < 12 ? 'AM' : 'PM'}`
}

function closingText(hours: any) {
	if (hours?.open_now !== true || !Array.isArray(hours.regular)) return ''
	const now = new Date()
	const day = now.getDay() || 7 // Foursquare: Monday = 1 … Sunday = 7
	const time = now.getHours() * 100 + now.getMinutes()
	const today = hours.regular.filter((r: any) => r.day === day)
	// Split shifts: use the block we are in, falling back to the last one.
	const current =
		today.find(
			(r: any) =>
				Number(r.open) <= time &&
				(Number(r.close) > time || Number(r.close) <= Number(r.open)),
		) ?? today[today.length - 1]
	const closes = formatTime(current?.close)
	return closes && `Closes ${closes}`
}

const httpUrl = (url: unknown) =>
	typeof url === 'string' && /^https?:\/\//i.test(url) ? url : undefined

const bool = (v: unknown) => (typeof v === 'boolean' ? v : undefined)

/** Turn a raw Foursquare place into what the UI needs. Most fields are optional. */
export function toVenue(raw: any, index: number, from: LatLng | null): Venue {
	const position = { lat: raw.latitude, lng: raw.longitude }
	const loc = raw.location ?? {}
	const openNow = bool(raw.hours?.open_now)
	const photos = (Array.isArray(raw.photos) ? raw.photos : [])
		.map((p: any) => httpUrl(`${p?.prefix}original${p?.suffix}`))
		.filter(Boolean) as string[]

	return {
		id: raw.fsq_place_id,
		name: raw.name,
		position,
		address:
			loc.formatted_address ??
			[loc.address, loc.locality, loc.region].filter(Boolean).join(', '),
		category: raw.categories?.[0]?.name ?? '',
		miles:
			typeof raw.distance === 'number'
				? raw.distance / METERS_PER_MILE
				: from
					? milesBetween(from, position)
					: null,
		status: openNow === undefined ? 'unknown' : openNow ? 'open' : 'closed',
		hoursText: closingText(raw.hours),
		driveThru: bool(
			raw.attributes?.drive_through ?? raw.features?.services?.drive_through,
		),
		website: httpUrl(raw.website),
		tel: raw.tel || undefined,
		photos,
		thumb:
			photos[0]?.replace('/original/', '/300x300/') ??
			THUMBS[index % THUMBS.length],
	}
}

export const formatMiles = (miles: number | null) =>
	miles === null ? '' : `${miles.toFixed(1)} mi`

export const directionsUrl = (v: Venue) =>
	`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
		v.address ? `${v.name}, ${v.address}` : `${v.position.lat},${v.position.lng}`,
	)}`

export const originParams = (origin: Origin): Record<string, string> =>
	'near' in origin
		? { near: origin.near }
		: { ll: `${origin.point.lat},${origin.point.lng}` }
