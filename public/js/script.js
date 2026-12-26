// File overview: Bootstrap client-side validation ko sabhi `.needs-validation` forms par enable karta hai.
// Isme ek immediately invoked function aur submit event handler hai; layouts/boilerplate.ejs is script ko page ke end me load karta hai.
// Browser event handler form submit ko input validation ke adhar par allow ya rokta hai; koi value return nahi karta.

// IIFE variables ko page ke global scope me leak kiye bina validation setup chalata hai.
(() => {
    'use strict'

    // Page par un forms ko select karta hai jinpar Bootstrap validation lagani hai.
    const forms = document.querySelectorAll('.needs-validation')

    // Har matching form ke submit event ke liye validation handler register karta hai.
    Array.from(forms).forEach(form => {
        // Form submit hone par browser ki built-in validity check karta hai.
        form.addEventListener('submit', event => {
            if (!form.checkValidity()) {
                // Invalid input ho to form request submit na ho aur event bubbling bhi ruk jaaye.
                event.preventDefault()
                event.stopPropagation()
            }

            // Bootstrap ke CSS feedback states ko active karta hai.
            form.classList.add('was-validated')
        }, false)
    })
})()

/* NEW: Mobile compact search pill ko toggle karta hai taaki search form chhoti screen par jagah bachaye. */
const stayoraSearchArea = document.querySelector('.stayora-search-area')
const stayoraSearchToggle = document.querySelector('.stayora-search-toggle')

if (stayoraSearchArea && stayoraSearchToggle) {
    stayoraSearchToggle.addEventListener('click', () => {
        const isOpen = stayoraSearchArea.classList.toggle('is-open')
        stayoraSearchToggle.setAttribute('aria-expanded', String(isOpen))
    })
}

document.addEventListener('submit', (event) => {
    if (!(event.target instanceof HTMLFormElement)) return

    const confirmation = event.target.dataset.confirm
    if (confirmation && !window.confirm(confirmation)) {
        event.preventDefault()
    }
})

/* NEW: Theme selection sab routes par apply karke browser storage me yaad rakhta hai. */
const stayoraThemeToggle = document.querySelector('.stayora-theme-toggle')

if (stayoraThemeToggle) {
    const themeIcon = stayoraThemeToggle.querySelector('i')
    const themeLabel = stayoraThemeToggle.querySelector('span')

    /* NEW: Theme button ka label, icon aur accessibility state current theme se sync karta hai. */
    function applyStayoraTheme(theme) {
        const isDark = theme === 'dark'
        document.documentElement.dataset.theme = isDark ? 'dark' : 'light'
        stayoraThemeToggle.setAttribute('aria-pressed', String(isDark))
        stayoraThemeToggle.setAttribute('aria-label', `Switch to ${isDark ? 'light' : 'dark'} theme`)
        themeLabel.textContent = isDark ? 'Light mode' : 'Dark mode'
        themeIcon.classList.toggle('fa-moon', !isDark)
        themeIcon.classList.toggle('fa-sun', isDark)
    }

    applyStayoraTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

    stayoraThemeToggle.addEventListener('click', () => {
        const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
        applyStayoraTheme(nextTheme)

        try {
            localStorage.setItem('stayora-theme', nextTheme)
        } catch (error) {
            console.error('Stayora theme preference could not be saved.', error)
        }

        const menu = stayoraThemeToggle.closest('details')
        if (menu) menu.open = false
    })
}

document.querySelectorAll('.listing-photo-input').forEach((input) => {
    const preview = document.getElementById(input.dataset.previewTarget)
    const status = document.getElementById(input.dataset.previewStatus)
    if (!preview) return

    let objectUrls = []
    let selectedFiles = []

    input.addEventListener('change', () => {
        const newlySelectedFiles = Array.from(input.files || [])
        const combinedFiles = [...selectedFiles, ...newlySelectedFiles]
        const hasMoreThanFive = combinedFiles.length > 5
        selectedFiles = combinedFiles.slice(0, 5)

        const fileSelection = new DataTransfer()
        selectedFiles.forEach((file) => fileSelection.items.add(file))
        input.files = fileSelection.files

        objectUrls.forEach((url) => URL.revokeObjectURL(url))
        objectUrls = []
        preview.replaceChildren()

        const files = selectedFiles
        const invalid = files.some((file) => file.size > 5 * 1024 * 1024)
        input.setCustomValidity(invalid ? 'Choose up to 5 photos, each under 5 MB.' : '')
        input.classList.toggle('is-invalid', invalid)

        files.forEach((file, index) => {
            const tile = document.createElement('figure')
            tile.className = 'listing-photo-preview'

            const image = document.createElement('img')
            const url = URL.createObjectURL(file)
            objectUrls.push(url)
            image.src = url
            image.alt = `Selected photo ${index + 1}`

            const caption = document.createElement('figcaption')
            caption.textContent = file.name

            tile.append(image, caption)
            preview.append(tile)
        })

        if (status) {
            status.textContent = files.length
                ? `${files.length} ${files.length === 1 ? 'photo' : 'photos'} selected${hasMoreThanFive ? ' — maximum 5 photos allowed' : invalid ? ' — choose photos under 5 MB each' : '.'}`
                : input.dataset.emptyStatus || 'No photos selected.'
        }
    })
})

document.querySelectorAll('.place-gallery').forEach((gallery) => {
    const slides = Array.from(gallery.querySelectorAll('.carousel-item'))
    const currentPhoto = gallery.querySelector('[data-gallery-current]')
    if (!currentPhoto || slides.length < 2) return

    gallery.addEventListener('slid.bs.carousel', (event) => {
        const activeIndex = slides.indexOf(event.relatedTarget)
        if (activeIndex >= 0) currentPhoto.textContent = String(activeIndex + 1)
    })
})

const printPlanButton = document.querySelector('[data-print-plan]')
if (printPlanButton) {
    printPlanButton.addEventListener('click', () => window.print())
}