// Sample data matching the design mockups. Used only in demo mode
// (?demo in the URL, or VITE_DEMO=true), so the UI can be previewed without API keys.
import { LatLng, Origin } from '../types'
import { CURRENT_LOCATION, milesBetween } from './venues'
export const DEMO =
	import.meta.env.VITE_DEMO === 'true' ||
	new URLSearchParams(window.location.search).has('demo')

export const CHARLOTTE: LatLng = { lat: 35.2271, lng: -80.8431 }

// name, address, lat, lng, miles, open?, closes, drive-thru?
type Row = [
	string, string, number, number, number,
	boolean | undefined, string, boolean,
]
const rows: Row[] = [
	['University Center', '123 Campus Dr, Charlotte, NC 28223', 35.306, -80.862, 0.8, true, '2000', true],
	['Northlake Mall', '6801 Northlake Mall Dr, Charlotte, NC 28216', 35.248, -80.955, 2.4, true, '2100', false],
	['Uptown Charlotte', '201 S Tryon St, Charlotte, NC 28202', 35.262, -80.79, 4.1, true, '2000', false],
	['Park Road Shopping Center', '4320 Park Rd, Charlotte, NC 28209', 35.165, -80.86, 6.3, true, '2200', true],
	['South End', '300 W Tremont Ave, Charlotte, NC 28203', 35.19, -80.925, 6.8, true, '2000', false],
	['Plaza Midwood', '1500 Central Ave, Charlotte, NC 28205', 35.2, -80.755, 7.5, undefined, '', false],
	['Cotswold Village', '200 S Sharon Amity Rd, Charlotte, NC 28211', 35.295, -80.76, 8.2, false, '', true],
	['SouthPark', '4400 Sharon Rd, Charlotte, NC 28211', 35.135, -80.795, 9.6, true, '2100', false],
	['Steele Creek', '13000 S Tryon St, Charlotte, NC 28278', 35.14, -80.97, 12.1, false, '', true],
	['Matthews Station', '100 N Trade St, Matthews, NC 28105', 35.15, -80.7, 13.4, true, '2000', true],
	['Birkdale Village', '8712 Lindholm Dr, Huntersville, NC 28078', 35.385, -80.88, 15.2, undefined, '', false],
	['Concord Mills', '8111 Concord Mills Blvd, Concord, NC 28027', 35.355, -80.72, 17.9, true, '2100', false],
]

const places = rows.map(
	([name, address, latitude, longitude, miles, open, closes, drive], i) => ({
		fsq_place_id: `demo-${i}`,
		name,
		latitude,
		longitude,
		distance: miles * 1609.344,
		location: { formatted_address: address },
		hours:
			open === undefined
				? undefined
				: {
						open_now: open,
						regular: [1, 2, 3, 4, 5, 6, 7].map((day) => ({
							day,
							open: '0000',
							close: closes,
						})),
					},
		attributes: { drive_through: drive },
		website: 'https://example.com/',
		tel: `(704) 555-01${String(i).padStart(2, '0')}`,
		categories: [{ name: i % 3 === 2 ? 'Juice Bar' : 'Smoothie Shop' }],
	}),
)

const institutions = [
	['UNC Charlotte', '9201 University City Blvd, Charlotte, NC', 35.3071, -80.7352],
	['UNC Charlotte - Center City', '320 E 9th St, Charlotte, NC', 35.2284, -80.8349],
	['Johnson C. Smith University', '100 Beatties Ford Rd, Charlotte, NC', 35.2432, -80.8566],
	['Queens University of Charlotte', '1900 Selwyn Ave, Charlotte, NC', 35.1882, -80.8327],
] as const

export const demoPlaces = (origin: Origin) => {
	// The sample shops are all in Charlotte, so treat a shared location as being there.
	const from =
		'point' in origin && origin.label !== CURRENT_LOCATION ? origin.point : null
	return places
		.map((p) =>
			from
				? {
						...p,
						distance:
							milesBetween(from, { lat: p.latitude, lng: p.longitude }) *
							1609.344,
					}
				: p,
		)
		.sort((a, b) => a.distance - b.distance)
}

export const demoInstitutions = (text: string) =>
	institutions
		.filter(([name]) => name.toLowerCase().includes(text.toLowerCase()))
		.map(([name, address, latitude, longitude], i) => ({
			fsq_place_id: `demo-inst-${i}-${name}`,
			name,
			latitude,
			longitude,
			location: { formatted_address: address },
		}))
