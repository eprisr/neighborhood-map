import { FormEvent, KeyboardEvent, useMemo, useRef, useState } from 'react'
import {
	AccountBalanceOutlined,
	ChevronRight,
	Close,
	GpsFixed,
	Place,
	Schedule,
	Search as SearchIcon,
} from '@mui/icons-material'
import { useSearch } from '../SearchContext'
import { Suggestion } from '../types'
import { usePlaceSuggestions } from '../utils/useData'

const RECENT_KEY = 'smoothies.recent'

function loadRecent(): Suggestion[] {
	try {
		const saved = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]')
		return Array.isArray(saved) ? saved.filter((s) => s?.title && s?.origin) : []
	} catch {
		return []
	}
}

const ICONS = {
	venue: Place,
	institution: AccountBalanceOutlined,
	recent: Schedule,
	search: SearchIcon,
}

export default function SearchBar({ isMobile }: { isMobile: boolean }) {
	const { origin, setOrigin, venues, reveal, locate } = useSearch()
	const [text, setText] = useState('')
	const [open, setOpen] = useState(false)
	const [active, setActive] = useState(-1)
	const [recent, setRecent] = useState(loadRecent)
	const input = useRef<HTMLInputElement>(null)

	const typed = text.trim()
	const places = usePlaceSuggestions(open ? text : '', origin)

	const matches = useMemo<Suggestion[]>(() => {
		if (!typed) return []
		const needle = typed.toLowerCase()
		const venueIds = new Set(venues.map((v) => v.id))
		return [
			...places
				.filter((p) => !venueIds.has(p.id))
				.map((p) => ({
					key: p.id,
					kind: 'institution' as const,
					title: p.name,
					subtitle: p.address,
					origin: { point: p.position, label: p.name },
				})),
			...venues
				.filter((v) => `${v.name} ${v.address}`.toLowerCase().includes(needle))
				// Name matches are more likely what was meant than address matches.
				.sort(
					(a, b) =>
						Number(b.name.toLowerCase().includes(needle)) -
						Number(a.name.toLowerCase().includes(needle)),
				)
				.slice(0, 4)
				.map((v) => ({
					key: v.id,
					kind: 'venue' as const,
					title: v.name,
					subtitle: v.address,
					venueId: v.id,
				})),
			{
				key: 'search',
				kind: 'search' as const,
				title: `Search near “${typed}”`,
				subtitle: 'City, neighborhood or ZIP',
				origin: { near: typed, label: typed },
			},
		]
	}, [typed, places, venues])

	const options = [...matches, ...recent]
	const showPanel = open && options.length > 0

	const close = () => {
		setOpen(false)
		setActive(-1)
	}

	const choose = (s: Suggestion) => {
		const venue = venues.find((v) => v.id === s.venueId)
		if (venue) {
			reveal(venue)
			setText(venue.name)
		} else if (s.origin) {
			setOrigin(s.origin)
			setText(s.origin.label)
			const entry: Suggestion = {
				...s,
				kind: 'recent',
				key: `recent-${s.origin.label}`,
				title: s.origin.label,
				subtitle: s.kind === 'search' ? '' : s.subtitle,
			}
			const next = [entry, ...recent.filter((r) => r.key !== entry.key)].slice(0, 3)
			setRecent(next)
			try {
				localStorage.setItem(RECENT_KEY, JSON.stringify(next))
			} catch {
				// Private browsing or a full quota: recents just last for this visit.
			}
		}
		close()
		input.current?.blur()
	}

	const submit = (e: FormEvent) => {
		e.preventDefault()
		if (showPanel && options[active]) choose(options[active])
		else if (typed) {
			const exact = matches.find(
				(m) => m.title.toLowerCase() === typed.toLowerCase(),
			)
			// "smoothie king" means the nearest one, not a place called that.
			const named = matches.find(
				(m) =>
					m.kind === 'venue' &&
					m.title.toLowerCase().includes(typed.toLowerCase()),
			)
			choose(exact ?? named ?? matches[matches.length - 1])
		}
	}

	const onKeyDown = (e: KeyboardEvent) => {
		if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			e.preventDefault()
			setOpen(true)
			if (!options.length) return
			const step = e.key === 'ArrowDown' ? 1 : -1
			const from = active === -1 && step === -1 ? 0 : active
			setActive((from + step + options.length) % options.length)
		} else if (e.key === 'Escape') close()
	}

	const renderOption = (s: Suggestion, i: number) => {
		const Icon = ICONS[s.kind]
		return (
			<li
				key={s.key}
				id={`suggestion-${i}`}
				role="option"
				aria-selected={i === active}
				onMouseEnter={() => setActive(i)}
				onClick={() => choose(s)}>
				<Icon />
				<span>
					<strong>{s.title}</strong>
					{s.subtitle && <small>{s.subtitle}</small>}
				</span>
				{s.kind === 'recent' && <ChevronRight />}
			</li>
		)
	}

	return (
		<div className="search">
			<form role="search" onSubmit={submit}>
				<SearchIcon className="search-icon" />
				<input
					ref={input}
					type="text"
					role="combobox"
					enterKeyHint="search"
					autoComplete="off"
					aria-label="Search by location, city, or institution name"
					aria-expanded={showPanel}
					aria-controls="suggestions"
					aria-autocomplete="list"
					aria-activedescendant={
						showPanel && active >= 0 ? `suggestion-${active}` : undefined
					}
					placeholder={
						isMobile
							? origin.label
							: 'Search by location, city, or institution name'
					}
					value={text}
					onFocus={(e) => {
						setOpen(true)
						e.target.select()
					}}
					onBlur={close}
					onChange={(e) => {
						setText(e.target.value)
						setOpen(true)
						setActive(-1)
					}}
					onKeyDown={onKeyDown}
				/>
				{text ? (
					<button
						type="button"
						aria-label="Clear search"
						onMouseDown={(e) => e.preventDefault()}
						onClick={() => {
							setText('')
							input.current?.focus()
						}}>
						<Close />
					</button>
				) : (
					isMobile && (
						<button type="button" aria-label="Use my location" onClick={locate}>
							<GpsFixed />
						</button>
					)
				)}
			</form>
			{showPanel && (
				// Keep focus in the input so a click is not swallowed by its blur.
				<div className="suggestions" onMouseDown={(e) => e.preventDefault()}>
					<ul id="suggestions" role="listbox" aria-label="Suggestions">
						{matches.length > 0 && (
							<li role="presentation" className="group">
								Locations &amp; institutions
							</li>
						)}
						{matches.map(renderOption)}
						{recent.length > 0 && (
							<li role="presentation" className="group">
								Recent searches
							</li>
						)}
						{recent.map((s, i) => renderOption(s, matches.length + i))}
					</ul>
				</div>
			)}
		</div>
	)
}
