import { useEffect, useRef, useState } from 'react'
import { LatLng } from '../types'

export type PromptReason = 'ask' | 'blocked' | 'unavailable'

const DISMISSED_KEY = 'smoothies.promptDismissed'

const wasDismissed = () => {
	try {
		return sessionStorage.getItem(DISMISSED_KEY) !== null
	} catch {
		return false
	}
}

const permission = async () => {
	try {
		return (await navigator.permissions.query({ name: 'geolocation' })).state
	} catch {
		return 'prompt' // Not supported everywhere; just ask.
	}
}

/**
 * Asks for the visitor's location on load. If they decline, `prompt` says why so
 * the app can offer another way (once per visit; `locate` always reports back).
 */
export function useLocate(onLocated: (point: LatLng) => void) {
	const [locating, setLocating] = useState(true)
	// Hold the first search only while a location is certain to be on its way.
	const [ready, setReady] = useState(false)
	const [prompt, setPrompt] = useState<PromptReason | null>(null)
	const request = useRef(0)
	const callback = useRef(onLocated)
	callback.current = onLocated

	const run = async (automatic: boolean) => {
		const id = ++request.current
		const fail = async (reason?: PromptReason) => {
			const why = reason ?? ((await permission()) === 'denied' ? 'blocked' : 'ask')
			if (id !== request.current) return
			setLocating(false)
			setReady(true)
			if (!automatic || !wasDismissed()) setPrompt(why)
		}

		setLocating(true)
		if (!navigator.geolocation) return fail('unavailable')
		if (automatic) {
			const state = await permission()
			if (id !== request.current) return
			if (state !== 'granted') setReady(true)
		}
		navigator.geolocation.getCurrentPosition(
			({ coords }) => {
				if (id !== request.current) return
				setLocating(false)
				setReady(true)
				setPrompt(null)
				// About 100 m is plenty for "nearby", so share no more than that.
				const round = (n: number) => Math.round(n * 1000) / 1000
				callback.current({
					lat: round(coords.latitude),
					lng: round(coords.longitude),
				})
			},
			(err) => fail(err.code === err.PERMISSION_DENIED ? undefined : 'unavailable'),
			{ timeout: 10000, maximumAge: 300000 },
		)
	}

	useEffect(() => {
		run(true)
		return () => {
			request.current++
		}
	}, [])

	return {
		locating,
		ready,
		prompt,
		locate: () => run(false),
		/** The visitor picked somewhere else: ignore any location still on its way. */
		cancel: () => {
			request.current++
			setLocating(false)
			setReady(true)
			setPrompt(null)
		},
		dismissPrompt: () => {
			setPrompt(null)
			try {
				sessionStorage.setItem(DISMISSED_KEY, '1')
			} catch {
				// Storage unavailable: it may ask again on reload.
			}
		},
	}
}
