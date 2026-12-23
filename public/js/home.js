/* NEW: Homepage-only renderer dummy records dikhata hai aur data missing/empty ho to clear state deta hai. */
(() => {
    'use strict'

    const data = window.stayoraHomeData

    /* NEW: Har section ka loader hata kar success, empty ya error state dikhata hai. */
    function showCollectionState(name, message, isError) {
        const track = document.querySelector(`[data-home-collection="${name}"]`)
        const state = document.querySelector(`[data-home-state="${name}"]`)

        if (!track || !state) return

        track.hidden = true
        track.setAttribute('aria-busy', 'false')
        state.textContent = message
        state.classList.toggle('is-error', Boolean(isError))
        state.hidden = false
    }

    /* NEW: Local experience records ko safe DOM nodes ke roop me scroll track me banata hai. */
    function createExperienceCard(experience) {
        const card = document.createElement('a')
        card.className = 'home-experience-card'
        card.href = '/listings'

        const image = document.createElement('img')
        image.className = 'home-experience-image'
        image.src = experience.imageUrl
        image.alt = experience.imageAlt
        image.loading = 'lazy'
        image.decoding = 'async'

        const label = document.createElement('span')
        label.className = 'home-experience-label'
        label.textContent = experience.title

        card.append(image, label)
        return card
    }

    /* NEW: Model-compatible sample home fields se property card aur wishlist toggle banata hai. */
    function createHomeCard(home) {
        const card = document.createElement('article')
        card.className = 'home-property-card'

        const imageLink = document.createElement('a')
        imageLink.className = 'home-property-image-wrap'
        imageLink.href = '/listings'
        imageLink.setAttribute('aria-label', `${home.title} in ${home.location}`)

        const image = document.createElement('img')
        image.className = 'home-property-image'
        image.src = home.image.url
        image.alt = `${home.title}, ${home.location}, ${home.country}`
        image.loading = 'lazy'
        image.decoding = 'async'

        const badge = document.createElement('span')
        badge.className = 'home-favourite-badge'
        badge.textContent = 'Guest favourite'
        imageLink.append(image, badge)

        const wishlist = document.createElement('button')
        wishlist.className = 'home-wishlist-button'
        wishlist.type = 'button'
        wishlist.setAttribute('aria-label', `Add ${home.title} to wishlist`)
        wishlist.setAttribute('aria-pressed', 'false')

        const heart = document.createElement('i')
        heart.className = 'fa-regular fa-heart'
        heart.setAttribute('aria-hidden', 'true')
        wishlist.append(heart)
        wishlist.addEventListener('click', () => {
            const isSaved = wishlist.getAttribute('aria-pressed') !== 'true'
            wishlist.setAttribute('aria-pressed', String(isSaved))
            wishlist.setAttribute('aria-label', `${isSaved ? 'Remove' : 'Add'} ${home.title} ${isSaved ? 'from' : 'to'} wishlist`)
            wishlist.classList.toggle('is-saved', isSaved)
            heart.classList.toggle('fa-solid', isSaved)
            heart.classList.toggle('fa-regular', !isSaved)
        })

        const details = document.createElement('a')
        details.className = 'home-property-details'
        details.href = '/listings'

        const title = document.createElement('strong')
        title.className = 'home-property-title'
        title.textContent = home.title

        const place = document.createElement('span')
        place.className = 'home-property-place'
        place.textContent = `${home.location}, ${home.country}`

        const summary = document.createElement('span')
        summary.className = 'home-property-summary'

        const price = document.createElement('span')
        price.className = 'home-property-price'
        const priceAmount = document.createElement('strong')
        priceAmount.textContent = `₹${Number(home.price).toLocaleString('en-IN')}`
        price.append(priceAmount, document.createTextNode(' night'))

        const rating = document.createElement('span')
        rating.className = 'home-property-rating'
        const star = document.createElement('i')
        star.className = 'fa-solid fa-star'
        star.setAttribute('aria-hidden', 'true')
        rating.append(star, document.createTextNode(` ${Number(home.rating).toFixed(2)}`))

        summary.append(price, rating)
        details.append(title, place, summary)
        card.append(imageLink, wishlist, details)
        return card
    }

    /* NEW: Required sample data fields ko render se pehle check karta hai. */
    function hasValidRecords(name, records) {
        if (!Array.isArray(records)) return false

        if (name === 'experiences') {
            return records.every((record) =>
                record && typeof record.title === 'string' &&
                typeof record.imageUrl === 'string' && typeof record.imageAlt === 'string'
            )
        }

        return records.every((record) =>
            record && typeof record.title === 'string' &&
            record.image && typeof record.image.url === 'string' &&
            typeof record.location === 'string' && typeof record.country === 'string' &&
            Number.isFinite(Number(record.price)) && Number.isFinite(Number(record.rating))
        )
    }

    /* NEW: Valid records ko render karta hai; missing ya empty data ko skeleton ke badle message deta hai. */
    function renderCollection(name, records, createCard) {
        const track = document.querySelector(`[data-home-collection="${name}"]`)
        const state = document.querySelector(`[data-home-state="${name}"]`)

        if (!track || !state) return

        if (!hasValidRecords(name, records)) {
            console.error(`Stayora home: invalid ${name} data; check public/js/home-data.js.`)
            showCollectionState(name, 'This section could not load right now.', true)
            return
        }

        if (records.length === 0) {
            showCollectionState(name, 'No items to show just yet. Please check back soon.', false)
            return
        }

        state.hidden = true
        track.replaceChildren(...records.map(createCard))
        track.hidden = false
        track.setAttribute('aria-busy', 'false')
    }

    /* NEW: Missing data file ka failure visible rakhta hai, aur valid local records render karta hai. */
    if (!data) {
        console.error('Stayora home: sample data is unavailable; check public/js/home-data.js.')
        showCollectionState('experiences', 'Experiences could not load right now.', true)
        showCollectionState('homes', 'Homes could not load right now.', true)
    } else {
        renderCollection('experiences', data.experiences, createExperienceCard)
        renderCollection('homes', data.homes, createHomeCard)
    }

    /* NEW: Arrow buttons respective horizontal track ko smooth scroll karte hain. */
    document.querySelectorAll('[data-home-scroll]').forEach((button) => {
        button.addEventListener('click', () => {
            const track = document.querySelector(`[data-home-collection="${button.dataset.homeScroll}"]`)
            if (!track) return

            const direction = Number(button.dataset.scrollDirection)
            track.scrollBy({ left: track.clientWidth * direction * 0.8, behavior: 'smooth' })
        })
    })

    /* NEW: Fee notice close action content ko overlay kiye bina sirf notice hide karta hai. */
    const dismissFeesButton = document.querySelector('[data-dismiss-fees]')
    const feesNotice = document.querySelector('#home-fees-notice')

    if (dismissFeesButton && feesNotice) {
        dismissFeesButton.addEventListener('click', () => {
            feesNotice.hidden = true
        })
    }
})()
