// Vercel serverless function: proxies place search requests to Foursquare.
// Keeps FOURSQUARE_API_KEY server-side only — never exposed to the client bundle.
//
// Accepts either `near` ("Charlotte, NC") or `ll` ("35.22,-80.84") + `radius` (meters).
//
// Optional: FOURSQUARE_EXTRA_FIELDS, e.g. "hours,photos,attributes". Foursquare
// bills some fields at a higher tier, so none are requested unless this is set.
// Without them the UI shows hours as unknown and disables the related filters.

const FOURSQUARE_BASE_URL = 'https://places-api.foursquare.com'
const FOURSQUARE_API_VERSION = '2025-06-17'
const BASE_FIELDS =
	'fsq_place_id,name,latitude,longitude,distance,location,categories,tel,website'

function search(url) {
	return fetch(url, {
		headers: {
			Authorization: `Bearer ${process.env.FOURSQUARE_API_KEY}`,
			'X-Places-Api-Version': FOURSQUARE_API_VERSION,
			Accept: 'application/json',
		},
	})
}

export default async function handler(req, res) {
	const { near, ll, radius, query, limit } = req.query

	const url = new URL('/places/search', FOURSQUARE_BASE_URL)
	url.searchParams.set('query', query ?? '')
	if (ll) {
		url.searchParams.set('ll', ll)
		if (radius) url.searchParams.set('radius', radius)
	} else {
		url.searchParams.set('near', near ?? '')
	}
	// Suggestions pass a small limit and want the best match, not the nearest.
	const max = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 50)
	url.searchParams.set('sort', limit ? 'RELEVANCE' : 'DISTANCE')
	url.searchParams.set('limit', String(max))

	try {
		const extra = limit ? '' : process.env.FOURSQUARE_EXTRA_FIELDS?.trim()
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

		const data = await fsqRes.json()
		res.status(fsqRes.status).json(data)
	} catch (err) {
		console.error('Error fetching data:', err)
		res.status(500).json({ error: 'Error fetching data' })
	}
}
