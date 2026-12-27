import { Dialog } from '@mui/material'
import { ChevronRight, Close } from '@mui/icons-material'
import { Legend } from './CupPin'

export type InfoTopic = 'menu' | 'story' | 'contact' | 'more'

const TITLES: Record<InfoTopic, string> = {
	menu: 'Menu',
	story: 'Our Story',
	contact: 'Contact',
	more: 'More',
}

/** Stand-in for pages that do not exist yet, plus the mobile "More" menu. */
export default function InfoDialog({
	topic,
	onChange,
}: {
	topic: InfoTopic | null
	onChange: (topic: InfoTopic | null) => void
}) {
	const close = () => onChange(null)
	return (
		<Dialog
			open={!!topic}
			onClose={close}
			transitionDuration={{ exit: 0 }}
			slotProps={{ paper: { className: 'modal' } }}
			aria-labelledby="info-title">
			<button className="icon-btn close" aria-label="Close" onClick={close}>
				<Close />
			</button>
			<h2 id="info-title">{topic && TITLES[topic]}</h2>
			{topic === 'more' ? (
				<>
					<ul className="more-links">
						{(['menu', 'story', 'contact'] as const).map((t) => (
							<li key={t}>
								<button onClick={() => onChange(t)}>
									{TITLES[t]} <ChevronRight />
								</button>
							</li>
						))}
					</ul>
					<Legend />
				</>
			) : (
				<>
					<p>This page is coming soon. In the meantime, find a smoothie near you.</p>
					<button className="btn primary" onClick={close}>
						Browse locations
					</button>
				</>
			)}
		</Dialog>
	)
}
