import { useEffect, useState } from 'react'
import { LatLng, Origin, Venue } from '../types'
import { CURRENT_LOCATION, MAX_RADIUS_METERS, originParams, toVenue } from './venues'
import { CHARLOTTE, DEMO, demoInstitutions, demoPlaces } from './demoData'

const hasPosition = (r: any) =>
	typeof r?.latitude === 'number' && typeof r?.longitude === 'number'

class SearchError extends Error {}

async function searchPlaces(params: Record<string, string>, signal: AbortSignal) {
	const res = await fetch(`/api/places?${new URLSearchParams(params)}`, { signal })
	if (!res.ok) {
		const body = await res.json().catch(() => null)
		console.error(`Place search failed (${res.status})`, body?.error ?? '')
		throw new SearchError(
			res.status === 400 || res.status === 404
				? 'We couldn’t find that place. Try a city and state, like Charlotte, NC.'
				: 'Something went wrong on our end. Please try again shortly.',
		)
	}
	return res.json()
}

/** Smoothie venues around an origin, nearest first. */
export function useVenues(origin: Origin, ready: boolean) {
	const [venues, setVenues] = useState<Venue[]>([])
	const [center, setCenter] = useState<LatLng>(CHARLOTTE)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')
	const [attempt, setAttempt] = useState(0)

	useEffect(() => {
		if (!ready) return
		const controller = new AbortController()
		setLoading(true)
		setError('')

		const point = 'point' in origin ? origin.point : null
		const request = DEMO
			? Promise.resolve({ results: demoPlaces(origin) } as any)
			: searchPlaces(
					{
						...originParams(origin),
						...(point && { radius: String(MAX_RADIUS_METERS) }),
					},
					controller.signal,
				)

		request
			.then((data) => {
				if (controller.signal.aborted) return
				const raw = (data.results ?? []).filter(hasPosition)
				const c = data.context?.geo_bounds?.circle?.center
				const from: LatLng | null =
					point ?? (hasPosition(c) ? { lat: c.latitude, lng: c.longitude } : null)
				const next: Venue[] = raw.map((r: any, i: number) => toVenue(r, i, from))
				setVenues(next)
				if (DEMO && origin.label === CURRENT_LOCATION) setCenter(CHARLOTTE)
				else if (from) setCenter(from)
				else if (DEMO) setCenter(CHARLOTTE)
				else if (next[0]) setCenter(next[0].position)
				setLoading(false)
			})
			.catch((err) => {
				if (controller.signal.aborted) return
				if (!(err instanceof SearchError)) console.error(err)
				setVenues([])
				setError(
					err instanceof SearchError
						? err.message
						: 'We couldn’t load locations. Check your connection and try again.',
				)
				setLoading(false)
			})

		return () => controller.abort()
	}, [origin, attempt, ready])

	return { venues, center, loading, error, retry: () => setAttempt((n) => n + 1) }
}

/** Institutions and landmarks matching the typed text (debounced). */
export function usePlaceSuggestions(text: string, origin: Origin) {
	const [places, setPlaces] = useState<Venue[]>([])

	useEffect(() => {
		const query = text.trim()
		if (query.length < (DEMO ? 2 : 3)) {
			setPlaces([])
			return
		}
		const controller = new AbortController()
		const timer = setTimeout(
			async () => {
				try {
					const results = DEMO
						? demoInstitutions(query)
						: (
								await searchPlaces(
									{ query, ...originParams(origin) },
									controller.signal,
								)
							).results
					if (controller.signal.aborted) return
					setPlaces(
						(results ?? [])
							.filter(hasPosition)
							.map((r: any, i: number) => toVenue(r, i, null)),
					)
				} catch {
					// Suggestions are a nicety; the plain search still works.
					if (!controller.signal.aborted) setPlaces([])
				}
			},
			DEMO ? 0 : 350,
		)
		return () => {
			clearTimeout(timer)
			controller.abort()
		}
	}, [text, origin])

	return places
}
