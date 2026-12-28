/* Floating help button aur chat window. Jawab server ke POST /chat se aata hai. */
(() => {
    'use strict'

    const root = document.createElement('div')
    root.className = 'stayora-chat'
    root.innerHTML = `
        <section class="stayora-chat-panel" id="stayora-chat-panel" aria-label="Stayora Assistant" hidden>
            <header>
                <strong>Stayora Assistant</strong>
                <button type="button" class="stayora-chat-close" aria-label="Close chat">&times;</button>
            </header>
            <div class="stayora-chat-messages" role="log" aria-live="polite">
                <p class="bot">Hi! Ask me anything about Stayora or your trip.</p>
            </div>
            <form>
                <input type="text" maxlength="500" autocomplete="off" placeholder="Type your question" aria-label="Type your question">
                <button type="submit">Send</button>
            </form>
            <small>AI answers can be wrong. Do not share personal details.</small>
        </section>
        <button type="button" class="stayora-chat-button" aria-label="Open help chat" aria-controls="stayora-chat-panel" aria-expanded="false">
            <i class="fa-solid fa-comments" aria-hidden="true"></i> <span>Help</span>
        </button>`
    document.body.append(root)

    const panel = root.querySelector('.stayora-chat-panel')
    const button = root.querySelector('.stayora-chat-button')
    const messages = root.querySelector('.stayora-chat-messages')
    const form = root.querySelector('form')
    const input = root.querySelector('input')
    const send = form.querySelector('button')
    const history = []

    function setOpen(open) {
        panel.hidden = !open
        button.setAttribute('aria-expanded', String(open))
        if (open) input.focus()
        else button.focus()
    }

    // textContent use hota hai, isliye reply me aaya HTML kabhi chalta nahi
    function add(type, text, translatable = false) {
        const bubble = document.createElement('p')
        bubble.className = type
        if (!translatable) bubble.setAttribute('translate', 'no')
        bubble.textContent = text
        messages.append(bubble)
        messages.scrollTop = messages.scrollHeight
        return bubble
    }

    button.addEventListener('click', () => setOpen(panel.hidden))
    root.querySelector('.stayora-chat-close').addEventListener('click', () => setOpen(false))
    panel.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') setOpen(false)
    })

    form.addEventListener('submit', async (event) => {
        event.preventDefault()
        const question = input.value.trim()
        if (!question || send.disabled) return

        add('user', question)
        input.value = ''
        send.disabled = true
        const waiting = add('bot', 'Typing…', true)

        try {
            const response = await fetch('/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: question, history: history.slice(-6) }),
            })
            const data = await response.json()
            waiting.remove()
            if (!response.ok || !data.reply) {
                add('bot', data.error || 'Could not reach the assistant. Please try again.', true)
                return
            }
            add('bot', data.reply)
            history.push({ role: 'user', text: question }, { role: 'model', text: data.reply })
        } catch (error) {
            console.error('Stayora chat request failed.', error)
            waiting.remove()
            add('bot', 'Could not reach the assistant. Please try again.', true)
        } finally {
            send.disabled = false
        }
    })
})()