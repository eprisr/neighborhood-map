import { Close, KeyboardArrowDown } from '@mui/icons-material'
import { useSearch } from '../SearchContext'
import { RADIUS_OPTIONS } from '../utils/venues'

interface ToggleProps {
	label: string
	on: boolean
	known: boolean
	onChange: (on: boolean) => void
}

function Toggle({ label, on, known, onChange }: ToggleProps) {
	return (
		<button
			className={`chip ${on ? 'on' : ''}`}
			aria-pressed={on}
			disabled={!known && !on}
			title={known ? undefined : `${label} information isn’t available here`}
			onClick={() => onChange(!on)}>
			{label}
			{on && <Close />}
		</button>
	)
}

export default function Filters() {
	const s = useSearch()
	return (
		<div className="filters">
			<label className="chip select">
				<select
					aria-label="Distance"
					value={s.radius}
					onChange={(e) => s.setRadius(Number(e.target.value))}>
					{RADIUS_OPTIONS.map((r) => (
						<option key={r} value={r}>
							Within {r} miles
						</option>
					))}
				</select>
				<KeyboardArrowDown />
			</label>
			<Toggle
				label="Open now"
				on={s.openNow}
				known={s.hoursKnown}
				onChange={s.setOpenNow}
			/>
			<Toggle
				label="Drive-thru"
				on={s.driveThru}
				known={s.driveThruKnown}
				onChange={s.setDriveThru}
			/>
			<div className="segmented" role="group" aria-label="View">
				{(['list', 'map'] as const).map((v) => (
					<button
						key={v}
						aria-pressed={s.view === v}
						onClick={() => s.setView(v)}>
						{v === 'list' ? 'List' : 'Map'}
					</button>
				))}
			</div>
		</div>
	)
}
