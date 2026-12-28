import { MapOutlined } from '@mui/icons-material'

function MapError() {
	return (
		<section className="map map-error" role="alert">
			<MapOutlined />
			<h2>We couldn’t load the map</h2>
			<p>You can still browse the list and get directions.</p>
			<button className="btn outline" onClick={() => window.location.reload()}>
				Reload page
			</button>
		</section>
	)
}

export default MapError
