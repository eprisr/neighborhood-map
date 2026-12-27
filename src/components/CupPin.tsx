import { VenueStatus } from '../types'

/** Green = open, pink outline = hours unknown, gray = closed. */
export default function CupPin({ status }: { status: VenueStatus }) {
	return (
		<svg className={`cup ${status}`} viewBox="0 0 24 32" aria-hidden="true">
			<path className="body" d="M4 7h16l-2.4 18H6.4z" />
			<rect className="body" x="2" y="2" width="20" height="5" rx="1.5" />
			<rect className="body" x="8.5" y="25" width="7" height="4.5" rx="1" />
			<path className="shine" d="M4.6 9.2h14.8" />
		</svg>
	)
}

export function Legend() {
	return (
		<ul className="legend" aria-label="Map legend">
			<li>
				<CupPin status="open" /> Open
			</li>
			<li>
				<CupPin status="unknown" /> Unknown
			</li>
			<li>
				<CupPin status="closed" /> Closed
			</li>
		</ul>
	)
}
