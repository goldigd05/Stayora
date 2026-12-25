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