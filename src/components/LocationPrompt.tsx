import { FormEvent, useState } from 'react'
import { Dialog } from '@mui/material'
import { Close, GpsFixed, Place } from '@mui/icons-material'
import { useSearch } from '../SearchContext'

/** Shown when we could not get the visitor's location. */
export default function LocationPrompt() {
	const { prompt, dismissPrompt, locate, locating, setOrigin, origin } = useSearch()
	const [city, setCity] = useState('')

	const submit = (e: FormEvent) => {
		e.preventDefault()
		const near = city.trim()
		if (near) setOrigin({ near, label: near })
	}

	return (
		<Dialog
			open={!!prompt}
			onClose={dismissPrompt}
			slotProps={{ paper: { className: 'modal' } }}
			aria-labelledby="prompt-title"
			aria-describedby="prompt-text">
			<button className="icon-btn close" aria-label="Close" onClick={dismissPrompt}>
				<Close />
			</button>
			<span className="badge">
				<Place />
			</span>
			<h2 id="prompt-title">Where are you?</h2>
			<p id="prompt-text" aria-live="polite">
				{prompt === 'blocked'
					? 'Location is blocked for this site. Allow it in your browser’s site settings, or enter a city.'
					: prompt === 'unavailable'
						? 'We couldn’t find your location. Try again, or enter a city.'
						: 'Share your location to see the smoothies closest to you, or enter a city.'}
			</p>
			{prompt !== 'blocked' && (
				<button className="btn primary" onClick={locate} disabled={locating}>
					<GpsFixed /> {locating ? 'Finding you…' : 'Use my location'}
				</button>
			)}
			<form className="city-form" onSubmit={submit}>
				<input
					aria-label="City or ZIP"
					placeholder="City or ZIP"
					autoComplete="address-level2"
					value={city}
					onChange={(e) => setCity(e.target.value)}
				/>
				<button className="btn outline" disabled={!city.trim()}>
					Search
				</button>
			</form>
			<button className="link" onClick={dismissPrompt}>
				Keep browsing {origin.label}
			</button>
		</Dialog>
	)
}
