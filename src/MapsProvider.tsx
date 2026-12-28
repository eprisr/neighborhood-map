import { useEffect, useState } from 'react'
import {
	APILoadingStatus,
	APIProvider,
	useApiLoadingStatus,
} from '@vis.gl/react-google-maps'
import GoogleMap from './components/Map'
import MapError from './components/MapError'

interface ProviderProps {
	isMobile: boolean
}

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY_DEMO

/** The map, or an error message when Google rejects the key or can't be reached. */
function MapOrError({ isMobile }: ProviderProps) {
	const status = useApiLoadingStatus()
	const [rejected, setRejected] = useState(false)

	// Google reports a bad key only through this global, after the script has loaded.
	useEffect(() => {
		const w = window as { gm_authFailure?: () => void }
		const previous = w.gm_authFailure
		w.gm_authFailure = () => {
			previous?.()
			setRejected(true)
		}
		return () => {
			w.gm_authFailure = previous
		}
	}, [])

	const failed =
		rejected ||
		status === APILoadingStatus.FAILED ||
		status === APILoadingStatus.AUTH_FAILURE
	return failed ? <MapError /> : <GoogleMap isMobile={isMobile} />
}

function MapsProvider({ isMobile }: ProviderProps) {
	if (!MAPS_API_KEY) return <MapError />
	return (
		<APIProvider apiKey={MAPS_API_KEY}>
			<MapOrError isMobile={isMobile} />
		</APIProvider>
	)
}

export default MapsProvider
