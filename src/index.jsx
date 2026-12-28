import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque/wdth.css'
import '@fontsource-variable/hanken-grotesk/wght.css'
import '@fontsource/kaushan-script/latin-400.css'
import App from './App'
import * as serviceWorker from './serviceWorker'
import './index.css'

const container = document.getElementById('root')
const root = createRoot(container)

root.render(<App />)

// The build has no service worker, so only clean up one left by older versions.
serviceWorker.unregister()
