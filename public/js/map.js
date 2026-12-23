
/* CHANGED: Map saved coordinates use karta hai aur purani listings ke liye location se Mapbox fallback leta hai. */
(() => {
    const mapElement = document.querySelector('#map')
    if (!mapElement) return

    const mapStatus = document.querySelector('#map-status')

    /* NEW: Map init fail ho to user ko reason dikhata hai aur console me error report karta hai. */
    function reportMapIssue(message, error) {
        if (mapStatus) {
            mapStatus.textContent = message
            mapStatus.hidden = false
        }
        console.error('Stayora map could not be displayed.', error)
    }

    const accessToken = (mapElement.dataset.mapToken || '').trim()
    if (!accessToken) {
        reportMapIssue('Map is unavailable because its access token is not configured.', new Error('MAP_TOKEN is missing.'))
        return
    }

    if (!window.mapboxgl) {
        reportMapIssue('Map service did not load. Check your connection and try again.', new Error('Mapbox GL JS is unavailable.'))
        return
    }

    /* NEW: Coordinates range check Mapbox ko [longitude, latitude] ki valid pair deta hai. */
    function hasValidCoordinates(coordinates) {
        return Array.isArray(coordinates) &&
            coordinates.length === 2 &&
            Number.isFinite(coordinates[0]) &&
            Number.isFinite(coordinates[1]) &&
            coordinates[0] >= -180 &&
            coordinates[0] <= 180 &&
            coordinates[1] >= -90 &&
            coordinates[1] <= 90
    }

    /* NEW: Geometry absent ho to existing location/country ko Mapbox geocoder se coordinates me badalta hai. */
    async function geocodeListingLocation() {
        const query = (mapElement.dataset.mapQuery || '').trim()
        if (!query) {
            throw new Error('Listing location and country are both empty.')
        }

        const url = new URL(
            `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json`
        )
        url.searchParams.set('limit', '1')
        url.searchParams.set('access_token', accessToken)

        const response = await fetch(url)
        if (!response.ok) {
            throw new Error(`Mapbox geocoding request failed with status ${response.status}.`)
        }

        const result = await response.json()
        const feature = result && Array.isArray(result.features) ? result.features[0] : null
        if (!feature || !hasValidCoordinates(feature.center)) {
            throw new Error('Mapbox did not return coordinates for this listing location.')
        }

        return feature.center
    }

    /* CHANGED: Saved geometry prefer hoti hai; purane records geocode hote hain, phir map initialize hota hai. */
    async function initializeMap() {
        let coordinates = []
        try {
            coordinates = JSON.parse(mapElement.dataset.coordinates || '[]')
        } catch (error) {
            console.error('Stayora map: saved coordinates could not be parsed; trying the listing location.', error)
        }

        if (!hasValidCoordinates(coordinates)) {
            try {
                coordinates = await geocodeListingLocation()
            } catch (error) {
                reportMapIssue('This listing location could not be found on the map.', error)
                return
            }
        }

        try {
            /* NEW: Mapbox ka dark/streets style site theme ke toggle ke saath sync rehta hai. */
            function getMapStyle() {
                return document.documentElement.dataset.theme === 'dark'
                    ? 'mapbox://styles/mapbox/dark-v11'
                    : 'mapbox://styles/mapbox/streets-v12'
            }

            window.mapboxgl.accessToken = accessToken
            const map = new window.mapboxgl.Map({
                container: mapElement,
                style: getMapStyle(),
                center: coordinates,
                zoom: 9
            })

            const popupContent = document.createElement('div')
            const title = document.createElement('h4')
            title.textContent = mapElement.dataset.listingTitle
            const note = document.createElement('p')
            note.textContent = 'Exact location will be provided after booking.'
            popupContent.append(title, note)

            new window.mapboxgl.Marker({ color: '#0f766e' })
                .setLngLat(coordinates)
                .setPopup(new window.mapboxgl.Popup({ offset: 25 }).setDOMContent(popupContent))
                .addTo(map)

            let errorReported = false
            map.on('error', (event) => {
                if (errorReported) return
                errorReported = true
                reportMapIssue('Map tiles could not be loaded. Check your connection or Mapbox token.', event.error || event)
            })

            map.on('load', () => {
                if (mapStatus) mapStatus.hidden = true
            })

            const themeObserver = new MutationObserver(() => {
                map.setStyle(getMapStyle(), { diff: false })
            })
            themeObserver.observe(document.documentElement, {
                attributes: true,
                attributeFilter: ['data-theme']
            })
        } catch (error) {
            reportMapIssue('Map could not be initialized for this listing.', error)
        }
    }

    initializeMap()
})()

