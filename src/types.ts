export type LatLng = { lat: number; lng: number }

/** Where we are searching from: a typed place name, or exact coordinates. */
export type Origin =
	| { near: string; label: string }
	| { point: LatLng; label: string }

export type VenueStatus = 'open' | 'closed' | 'unknown'

export type Venue = {
	id: string
	name: string
	position: LatLng
	address: string
	/** Foursquare's label, e.g. "Smoothie Shop". */
	category: string
	/** Miles from the search origin. */
	miles: number | null
	status: VenueStatus
	/** "Closes 8:00 PM", when today's hours are known. */
	hoursText: string
	/** undefined = we have no data either way. */
	driveThru?: boolean
	website?: string
	tel?: string
	photos: string[]
	thumb: string
}

export type Suggestion = {
	key: string
	kind: 'venue' | 'institution' | 'recent' | 'search'
	title: string
	subtitle: string
	venueId?: string
	origin?: Origin
}
