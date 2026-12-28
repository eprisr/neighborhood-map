import { GpsFixed } from '@mui/icons-material'
import heroImage from '../assets/hero-coconut.webp'
import { useSearch } from '../SearchContext'

function Logo() {
	return (
		<a className="logo" href={window.location.href} aria-label="Smoothies home">
			<svg viewBox="0 0 60 26" aria-hidden="true">
				<path d="M8 13l8 9M27 2l2 15M50 6l-9 13" />
			</svg>
			Smoothies
		</a>
	)
}

export default function Hero({ isMobile }: { isMobile: boolean }) {
	const { locate, locating, usingLocation } = useSearch()
	return (
		<header className="hero">
			<div className="topbar">
				<Logo />
				{!isMobile && !usingLocation && (
					<button className="btn primary" onClick={locate} disabled={locating}>
						<GpsFixed /> {locating ? 'Finding you…' : 'Use my location'}
					</button>
				)}
			</div>
			<div className="hero-copy">
				{isMobile ? (
					<h1>
						Find a <em>Smoothie</em>
					</h1>
				) : (
					<>
						<h1>
							Good
							<br />
							Smoothies <em>Close By</em>
						</h1>
						<p>
							Smoothie shops
							<br />
							and juice bars,
							<br />
							wherever you are.
							<svg className="swoosh" viewBox="0 0 140 14" aria-hidden="true">
								<path d="M3 11C40 3 92 2 137 5" />
							</svg>
						</p>
					</>
				)}
			</div>
			<img className="hero-art" src={heroImage} alt="" />
			<p className="credit">
				Photo by{' '}
				<a
					href="https://unsplash.com/photos/sliced-lemon-on-brown-bread-63jVvJAIfpI"
					target="_blank"
					rel="noreferrer">
					Tangerine Newt
				</a>
			</p>
		</header>
	)
}
