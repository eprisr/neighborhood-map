// Vercel serverless function: proxies place search requests to Foursquare.
// Keeps FOURSQUARE_API_KEY server-side only — never exposed to the client bundle.
//
// Accepts either `near` ("Charlotte, NC") or `ll` ("35.22,-80.84") + `radius` (meters).
//
// Optional: FOURSQUARE_EXTRA_FIELDS, e.g. "hours,photos,attributes". Foursquare
// bills some fields at a higher tier, so none are requested unless this is set.
// Without them the UI leaves out hours and the related filters.

const FOURSQUARE_BASE_URL = 'https://places-api.foursquare.com'
const FOURSQUARE_API_VERSION = '2025-06-17'
const BASE_FIELDS =
	'fsq_place_id,name,latitude,longitude,distance,location,categories,tel,website'

// Foursquare's text search is loose: "smoothie" also returns gyms, cafes and
// grocers. Keep places categorized as smoothie/juice spots, or named for them.
function isSmoothiePlace(place) {
	return (
		/smoothie/i.test(place.name ?? '') ||
		(place.categories ?? []).some((c) => /smoothie|juice bar/i.test(c?.name ?? ''))
	)
}

function search(url) {
	return fetch(url, {
		headers: {
			Authorization: `Bearer ${process.env.FOURSQUARE_API_KEY.trim()}`,
			'X-Places-Api-Version': FOURSQUARE_API_VERSION,
			Accept: 'application/json',
		},
	})
}

export default async function handler(req, res) {
	if (!process.env.FOURSQUARE_API_KEY?.trim()) {
		console.error('FOURSQUARE_API_KEY is not set for this environment')
		res.status(500).json({ error: 'FOURSQUARE_API_KEY is not set' })
		return
	}

	const { near, ll, radius, query } = req.query
	// With a `query` this looks up any place, for search suggestions.
	// Without one it is the smoothie search the map is built on.
	const suggesting = Boolean(query)

	const url = new URL('/places/search', FOURSQUARE_BASE_URL)
	url.searchParams.set('query', query || 'smoothie')
	if (ll) {
		url.searchParams.set('ll', ll)
		if (radius) url.searchParams.set('radius', radius)
	} else {
		url.searchParams.set('near', near ?? '')
	}
	url.searchParams.set('sort', suggesting ? 'RELEVANCE' : 'DISTANCE')
	url.searchParams.set('limit', suggesting ? '4' : '50')

	try {
		const extra = suggesting ? '' : process.env.FOURSQUARE_EXTRA_FIELDS?.trim()
		let fsqRes
		if (extra) {
			const withExtra = new URL(url)
			withExtra.searchParams.set('fields', `${BASE_FIELDS},${extra}`)
			fsqRes = await search(withExtra)
			if (!fsqRes.ok) {
				console.warn(`Extra fields rejected (${fsqRes.status}), retrying without`)
			}
		}
		if (!fsqRes?.ok) fsqRes = await search(url)

		// Bad key, no access or out of quota: our problem, not the visitor's search.
		if ([401, 402, 403, 429].includes(fsqRes.status)) {
			const detail = await fsqRes.text()
			console.error(`Foursquare refused the request (${fsqRes.status}):`, detail)
			res.status(502).json({
				error: `Foursquare refused the request (${fsqRes.status})`,
			})
			return
		}

		const data = await fsqRes.json()
		if (!suggesting && Array.isArray(data.results)) {
			data.results = data.results.filter(isSmoothiePlace)
		}
		res.status(fsqRes.status).json(data)
	} catch (err) {
		console.error('Error fetching data:', err)
		res.status(500).json({ error: 'Error fetching data' })
	}
}
