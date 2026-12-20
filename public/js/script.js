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