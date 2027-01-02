import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ORG } from '../lib/orgInfo.js'

// A greeting card drawn on the visitor's own device. The name and photo are never sent to the server.
const W = 1080
const H = 1350

// One design, many occasions. To add a card, copy a block and change the words. Its page is /greeting/<name of the block>.
const OCCASIONS = {
    'new-year': {
        title: 'HAPPY NEW YEAR', line: 'नव वर्ष 2027 की हार्दिक शुभकामनाएँ', big: '2027',
        heading: { hi: 'नव वर्ष शुभकामना कार्ड', en: 'Your New Year card' },
    },
    'republic-day': {
        title: 'HAPPY REPUBLIC DAY', line: 'गणतंत्र दिवस की हार्दिक शुभकामनाएँ', big: '26 जनवरी',
        heading: { hi: 'गणतंत्र दिवस शुभकामना कार्ड', en: 'Your Republic Day card' },
    },
    'holi': {
        title: 'HAPPY HOLI', line: 'होली की हार्दिक शुभकामनाएँ', big: 'होली',
        heading: { hi: 'होली शुभकामना कार्ड', en: 'Your Holi card' },
    },
    'ambedkar-jayanti': {
        title: 'AMBEDKAR JAYANTI', line: 'आंबेडकर जयंती की हार्दिक शुभकामनाएँ', big: '14 अप्रैल',
        heading: { hi: 'आंबेडकर जयंती शुभकामना कार्ड', en: 'Your Ambedkar Jayanti card' },
    },
}

const loadImage = (src) => new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
})

function text(ctx, value, y, size, color, weight = 600) {
    ctx.font = `${weight} ${size}px Mukta, sans-serif`
    ctx.fillStyle = color
    ctx.fillText(value, W / 2, y, W - 140) // squeezed if too wide, never cut off
}

// Website and social pages at the foot of every card. The links come from lib/orgInfo.js.
const WEBSITE = 'www.bhimarmybluepanther.org'
const handle = (url) => url.replace(/\/+$/, '').split('/').pop()

function socialIcon(ctx, kind, x, y) {
    ctx.save()
    ctx.strokeStyle = ctx.fillStyle = '#06113c'
    ctx.lineWidth = 3.5
    if (kind === 'instagram') {
        ctx.beginPath()
        ctx.roundRect(x, y - 15, 30, 30, 8)
        ctx.stroke()
        ctx.beginPath()
        ctx.arc(x + 15, y, 7, 0, Math.PI * 2)
        ctx.stroke()
        ctx.fillRect(x + 21, y - 10, 4, 4)
    } else {
        ctx.beginPath()
        ctx.arc(x + 15, y, 17, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#ffcb33'
        ctx.font = '600 34px Mukta, sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText('f', x + 17, y + 3)
    }
    ctx.restore()
}

function footer(ctx) {
    ctx.fillStyle = '#ffcb33'
    ctx.fillRect(24, 1240, W - 48, H - 1264)
    text(ctx, WEBSITE, 1275, 34, '#06113c')
    const links = ['facebook', 'instagram'].filter((k) => ORG.social[k]).map((k) => [k, `/${handle(ORG.social[k])}`])
    ctx.font = '600 26px Mukta, sans-serif'
    const widths = links.map(([, label]) => 42 + ctx.measureText(label).width)
    let x = (W - widths.reduce((a, b) => a + b, 0) - 46 * (links.length - 1)) / 2
    ctx.textAlign = 'left'
    links.forEach(([kind, label], i) => {
        socialIcon(ctx, kind, x, 1303)
        ctx.fillStyle = '#06113c'
        ctx.fillText(label, x + 42, 1312)
        x += widths[i] + 46
    })
    ctx.textAlign = 'center'
}

function draw(ctx, { occasion, name, place, photo, logo }) {
    const bg = ctx.createRadialGradient(W / 2, 700, 60, W / 2, 700, 950)
    bg.addColorStop(0, '#1f55d0')
    bg.addColorStop(0.5, '#0b2168')
    bg.addColorStop(1, '#030922')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)

    // Fireworks
    for (const [x, y, r, color] of [[140, 200, 80, '#ffd23f'], [930, 205, 95, '#ff9a4d'], [110, 830, 60, '#6fd0ff'], [975, 860, 65, '#ff6f91']]) {
        ctx.strokeStyle = color
        ctx.fillStyle = color
        ctx.lineWidth = 4
        for (let a = 0; a < Math.PI * 2; a += Math.PI / 10) {
            ctx.beginPath()
            ctx.moveTo(x + Math.cos(a) * r * 0.35, y + Math.sin(a) * r * 0.35)
            ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r)
            ctx.stroke()
            ctx.beginPath()
            ctx.arc(x + Math.cos(a) * (r + 14), y + Math.sin(a) * (r + 14), 3, 0, Math.PI * 2)
            ctx.fill()
        }
    }

    ctx.textAlign = 'center'
    if (logo) {
        ctx.fillStyle = '#fff'
        ctx.beginPath()
        ctx.arc(W / 2, 135, 92, 0, Math.PI * 2)
        ctx.fill()
        ctx.drawImage(logo, W / 2 - 86, 49, 172, 172)
    }
    text(ctx, 'भीम आर्मी ब्लू पैंथर', 300, 54, '#fff')
    text(ctx, occasion.title, 420, 96, '#ffcb33')
    text(ctx, occasion.line, 505, 50, '#fff')

    // With a photo: a round picture. Without one: a large year.
    if (photo) {
        const cx = W / 2
        const cy = 770
        const r = 215
        const scale = (r * 2) / Math.min(photo.width, photo.height)
        const w = photo.width * scale
        const h = photo.height * scale
        ctx.save()
        ctx.beginPath()
        ctx.arc(cx, cy, r, 0, Math.PI * 2)
        ctx.clip()
        ctx.drawImage(photo, cx - w / 2, cy - r - (h - r * 2) * 0.2, w, h) // keep faces near the top in view
        ctx.restore()
        ctx.strokeStyle = '#ffcb33'
        ctx.lineWidth = 12
        ctx.beginPath()
        ctx.arc(cx, cy, r, 0, Math.PI * 2)
        ctx.stroke()
    } else {
        text(ctx, occasion.big, 880, occasion.big.length > 4 ? 200 : 320, '#ffcb33')
    }

    if (name) text(ctx, name, 1055, 64, '#fff')
    if (place) text(ctx, place, 1100, 32, '#ffd66b')
    text(ctx, '“शिक्षित बनो, संगठित रहो, संघर्ष करो”', 1163, 38, '#fff')
    text(ctx, 'जय भीम • जय संविधान', 1215, 32, '#ffcb33')
    footer(ctx)
    ctx.strokeStyle = '#e8b63c'
    ctx.lineWidth = 4
    ctx.strokeRect(22, 22, W - 44, H - 44)
}

export default function NewYearCard() {
    const { i18n } = useTranslation()
    const hi = i18n.language === 'hi'
    const { occasion: key } = useParams()
    const id = OCCASIONS[key] ? key : 'new-year' // /new-year has no name in its address
    const occasion = OCCASIONS[id]
    const FILE = `${id}.png`
    const canvas = useRef(null)
    const [name, setName] = useState('')
    const [place, setPlace] = useState('')
    const [photo, setPhoto] = useState(null)
    const [assets, setAssets] = useState(null)
    const [message, setMessage] = useState('')

    // Wait for the logo and the Hindi font, otherwise the canvas is drawn with a fallback font
    useEffect(() => {
        const fonts = document.fonts.load('600 40px Mukta', 'भीम ABC 2027').catch(() => { })
        Promise.all([loadImage('/logo.png'), fonts]).then(([logo]) => setAssets({ logo }))
    }, [])

    useEffect(() => {
        if (assets) draw(canvas.current.getContext('2d'), { occasion, name: name.trim(), place: place.trim(), photo, logo: assets.logo })
    }, [occasion, name, place, photo, assets])

    async function choosePhoto(e) {
        const file = e.target.files[0]
        if (!file) return
        const url = URL.createObjectURL(file)
        const img = await loadImage(url)
        URL.revokeObjectURL(url)
        setPhoto(img)
        setMessage(img ? '' : hi ? 'यह फ़ोटो नहीं खुली, दूसरी चुनें।' : 'That photo could not be opened. Please choose another.')
    }

    const toFile = () => new Promise((resolve) => canvas.current.toBlob((b) => resolve(new File([b], FILE, { type: 'image/png' })), 'image/png'))

    async function download() {
        const url = URL.createObjectURL(await toFile())
        const a = document.createElement('a')
        a.href = url
        a.download = FILE
        a.click()
        setTimeout(() => URL.revokeObjectURL(url), 10000)
    }

    async function share() {
        const file = await toFile()
        if (navigator.canShare?.({ files: [file] })) {
            await navigator.share({ files: [file], text: `${occasion.line}! bhimarmybluepanther.org/greeting/${id}` }).catch(() => { /* closed by the visitor */ })
        } else {
            setMessage(hi ? 'यहाँ सीधे शेयर नहीं हो सकता। पहले डाउनलोड करें।' : 'Sharing is not supported here. Please download first.')
        }
    }

    const box = 'input mt-1 w-full'
    return (
        <div className="mx-auto max-w-5xl px-4 py-5">
            <div className="text-center">
                <h1 className="text-2xl font-extrabold sm:text-3xl">🎉 {hi ? occasion.heading.hi : occasion.heading.en}</h1>
                <p className="text-navy/70">{hi ? '30 सेकंड में बनाएँ और अपनों को भेजें' : 'Make it in 30 seconds and send it to your people'}</p>
            </div>

            <div className="mt-5 grid items-start gap-5 md:grid-cols-[1fr_auto] md:gap-8">
                <div className="space-y-4 rounded-2xl border border-navy/10 bg-white p-4 shadow-sm sm:p-6">
                    <label className="block font-semibold">{hi ? '1. आपका नाम' : '1. Your name'}
                        <input value={name} onChange={(e) => setName(e.target.value)} maxLength="40" className={box} placeholder={hi ? 'जैसे: राम कुमार' : 'e.g. Ram Kumar'} />
                    </label>
                    <label className="block font-semibold">{hi ? '2. गाँव / शहर (वैकल्पिक)' : '2. Village / city (optional)'}
                        <input value={place} onChange={(e) => setPlace(e.target.value)} maxLength="40" className={box} placeholder={hi ? 'जैसे: देवरिया' : 'e.g. Deoria'} />
                    </label>

                    <div>
                        <p className="font-semibold">{hi ? '3. आपकी फ़ोटो (वैकल्पिक)' : '3. Your photo (optional)'}</p>
                        <label className="mt-1 flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-brand/50 bg-mist/50 px-4 font-bold text-brand hover:border-brand hover:bg-mist focus-within:outline-2 focus-within:outline-brand">
                            📷 {photo ? (hi ? 'दूसरी फ़ोटो चुनें' : 'Change photo') : (hi ? 'फ़ोटो चुनें' : 'Choose a photo')}
                            <input type="file" accept="image/*" onChange={choosePhoto} className="sr-only" />
                        </label>
                        {photo && <button type="button" onClick={() => setPhoto(null)} className="mt-1 text-sm font-semibold text-red-700 underline">{hi ? 'फ़ोटो हटाएँ' : 'Remove photo'}</button>}
                        <p className="mt-1 text-sm text-navy/60">🔒 {hi ? 'आपकी फ़ोटो आपके फ़ोन में ही रहती है।' : 'Your photo stays on your device.'}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 border-t border-navy/10 pt-4">
                        <button type="button" onClick={share} disabled={!assets} className="btn min-h-12 justify-center rounded-xl bg-green-700 text-white">{hi ? 'भेजें' : 'Share'}</button>
                        <button type="button" onClick={download} disabled={!assets} className="btn min-h-12 justify-center rounded-xl bg-brand text-white">{hi ? 'डाउनलोड' : 'Download'}</button>
                    </div>
                    {message && <p role="alert" className="text-sm font-semibold text-red-700">{message}</p>}
                </div>

                {/* The whole card stays in view: its height follows the screen, not the column width */}
                <canvas ref={canvas} width={W} height={H} aria-label={hi ? 'कार्ड का नमूना' : 'Card preview'} className="mx-auto h-auto w-full max-w-sm rounded-2xl shadow-xl md:sticky md:top-20 md:h-[calc(100vh-13rem)] md:min-h-96 md:w-auto md:max-w-none" />
            </div>
        </div>
    )
}