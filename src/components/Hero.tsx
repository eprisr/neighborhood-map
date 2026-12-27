import { ArrowForward } from '@mui/icons-material'
import heroImage from '../assets/hero.webp'
import heroMobile from '../assets/hero-mobile.webp'
import { InfoTopic } from './InfoDialog'

export function Logo() {
	return (
		<a className="logo" href="./" aria-label="Smoothies home">
			<svg viewBox="0 0 60 26" aria-hidden="true">
				<path d="M8 13l8 9M27 2l2 15M50 6l-9 13" />
			</svg>
			Smoothies
		</a>
	)
}

export function Swoosh() {
	return (
		<svg className="swoosh" viewBox="0 0 140 14" aria-hidden="true">
			<path d="M3 11C40 3 92 2 137 5" />
		</svg>
	)
}

interface HeroProps {
	isMobile: boolean
	onInfo: (topic: InfoTopic) => void
	onOrder: () => void
}

export default function Hero({ isMobile, onInfo, onOrder }: HeroProps) {
	return (
		<header className="hero">
			<div className="topbar">
				<Logo />
				{isMobile ? (
					<button
						className="round-btn hamburger"
						aria-label="Open menu"
						onClick={() => onInfo('more')}>
						<svg viewBox="0 0 20 16" aria-hidden="true">
							<path d="M2 2h14M5 8h13M9 14h9" />
						</svg>
					</button>
				) : (
					<nav aria-label="Main">
						<button onClick={() => onInfo('menu')}>Menu</button>
						<a href="#locations" aria-current="page">
							Locations
						</a>
						<button onClick={() => onInfo('story')}>Our Story</button>
						<button onClick={() => onInfo('contact')}>Contact</button>
						<button className="btn primary" onClick={onOrder}>
							Order Ahead <ArrowForward />
						</button>
					</nav>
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
							Real ingredients.
							<br />
							Real people.
							<br />
							More good days.
							<Swoosh />
						</p>
					</>
				)}
			</div>
			<img className="hero-art" src={isMobile ? heroMobile : heroImage} alt="" />
		</header>
	)
}
