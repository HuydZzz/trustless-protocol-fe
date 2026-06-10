import ReactDOM from 'react-dom/client'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import './styles/global.css'
import App from './App.jsx'

// No StrictMode: its dev double-mount races the fonts.ready-deferred GSAP setup
// and duplicates pinned ScrollTriggers (sections bleed into each other in dev).
ReactDOM.createRoot(document.getElementById('root')).render(<App />)
