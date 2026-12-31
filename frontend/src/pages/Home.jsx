import { lazy, Suspense, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Hero from '../components/Hero.jsx'
import Slider from '../components/Slider.jsx'
import Icon from '../components/Icon.jsx'
import Chakra from '../components/Chakra.jsx'
import DateTile from '../components/DateTile.jsx'
import { api } from '../lib/api.js'
import { pickText, formatDate } from '../lib/text.js'
import { cdn } from '../lib/img.js'
import { campaigns } from '../data/compaigns.js'
import ErrorBoundary from '../components/ErrorBoundary.jsx'
import EmptyState from '../components/EmptyState.jsx'
import SamvidhanBanner from '../components/SamvidhanBanner.jsx'
import NewYearBanner from '../components/NewYearBanner.jsx'

// The leaders section is near the bottom, so it (and its long texts) is loaded separately, after the top of the page
const InspirationsPreview = lazy(() => import('../components/InspirationsPreview.jsx'))

const hideBroken = (e) => { e.currentTarget.style.display = 'none' }
// The slides from the last visit, shown at once while the new list loads (null = never loaded on this device)
// The slides from the last visit; on a first visit, [] when the site had no slides when it was last built
// (window.__homeHint, written by scripts/prerender.js), so no empty space is kept for a slider that never comes
const cachedSlides = () => {
  try { const saved = JSON.parse(localStorage.getItem('slidesCache')); if (saved) return saved } catch { /* nothing saved */ }
  return globalThis.__homeHint?.slides === false ? [] : null
}
const cacheSlides = (list) => { try { localStorage.setItem('slidesCache', JSON.stringify(list)) } catch { /* ignore */ } }
// The numbers under the main heading (members, states ...), kept from the last visit so they are there at once
// The numbers from the last visit; on a first visit, the ones from when the site was last built (window.__homeHint)
const cachedNumbers = () => {
  try { const saved = JSON.parse(localStorage.getItem('numbersCache')); if (saved) return saved } catch { /* nothing saved */ }
  return globalThis.__homeHint?.numbers || null
}
const cacheNumbers = (n) => { try { localStorage.setItem('numbersCache', JSON.stringify(n)) } catch { /* ignore */ } }
const wrap = 'mx-auto max-w-7xl px-5 py-10 sm:py-16 lg:px-16' // a little less space between sections on phones
const cardBox = 'flex h-full flex-col overflow-hidden rounded-2xl border border-navy/10 bg-white shadow-sm transition hover:shadow-md'

function SectionHead({ title, intro, to, label }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 sm:mb-8">
      <div>
        <h2 className="text-2xl font-extrabold sm:text-3xl">{title}</h2>
        {intro && <p className="mt-2 text-navy/70">{intro}</p>}
      </div>
      <Link to={to} className="inline-flex min-h-10 items-center gap-1 rounded-lg border-2 border-brand px-4 text-sm font-bold text-brand hover:bg-brand hover:text-white">
        {label} <span aria-hidden="true">→</span>
      </Link>
    </div>
  )
}

// The picture of an event or news card. Without one (or when it does not load) a calendar-style date takes its
// place (an icon when there is no date), so every card in the row has the same shape.
const photoBox = 'aspect-[5/2] w-full max-sm:ml-3 max-sm:aspect-square max-sm:w-20 max-sm:shrink-0 max-sm:rounded-xl'
function CardPhoto({ url, icon, date, lang, className = '' }) {
  const [broken, setBroken] = useState(false)
  if ((!url || broken) && date) return <DateTile date={date} lang={lang} className={`${photoBox} ${className} relative`} />
  if (!url || broken) {
    return (
      <span aria-hidden="true" className={`${photoBox} ${className} relative flex items-center justify-center overflow-hidden bg-linear-to-br from-navy to-brand text-white/85`}>
        <Chakra className="pointer-events-none absolute -right-8 -bottom-12 h-36 w-36 text-white/10 max-sm:hidden" />
        <Icon name={icon} size={30} />
      </span>
    )
  }
  return <img src={cdn(url, 600)} alt="" loading="lazy" onError={() => setBroken(true)} className={`${photoBox} ${className} object-cover`} />
}

function DateLine({ date, place, lang }) {
  return (
    <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-brand">
      <span className="inline-flex items-center gap-1.5"><Icon name="calendar" size={16} />{formatDate(date, lang)}</span>
      {place && <span className="inline-flex items-center gap-1.5 text-navy/70"><Icon name="pin" size={16} />{place}</span>}
    </div>
  )
}

const PATH = [['educate', 'book', 'bg-mist text-brand'], ['organize', 'users', 'bg-gold/20 text-navy'], ['struggle', 'shield', 'bg-brand/10 text-brand']]

export default function Home() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const [news, setNews] = useState([])
  const [slides, setSlides] = useState(cachedSlides) // null while the first load is still on its way
  const [events, setEvents] = useState([])
  const [numbers, setNumbers] = useState(cachedNumbers)

  useEffect(() => {
    api.get('/news?limit=3').then(setNews).catch(() => setNews([]))
    api.get('/growth/numbers').then((n) => { setNumbers(n); cacheNumbers(n) }).catch(() => { /* the row stays as it was */ })
    // Use the list index.html already started loading, if there is one
    const early = window.__slides
    window.__slides = undefined
      ; (early ? early.then((list) => list || api.get('/slides')) : api.get('/slides'))
        .then((list) => { setSlides(list); cacheSlides(list) })
        .catch(() => setSlides((old) => old || []))
    // Upcoming events first (soonest on top), then the most recent past ones. Three are shown.
    api.get('/events?limit=20').then((all) => {
      const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date()) // today in India, like the Events page
      const upcoming = all.filter((e) => e.date.slice(0, 10) >= today).sort((a, b) => a.date.localeCompare(b.date))
      const past = all.filter((e) => e.date.slice(0, 10) < today).sort((a, b) => b.date.localeCompare(a.date))
      setEvents([...upcoming, ...past.map((e) => ({ ...e, past: true }))].slice(0, 3))
    }).catch(() => setEvents([]))
  }, [])

  return (
    <>

      {/* 25 and 26 November only: the Samvidhan Divas banner (it hides itself on other days) */}
      <SamvidhanBanner />

      <NewYearBanner />

      {/* While the slides load for the first time, an empty box of the same size keeps the page from jumping */}
      {slides === null
        ? <div id="slide-shell" aria-hidden="true" className="aspect-4/3 w-full bg-navy sm:aspect-video lg:aspect-21/9 lg:max-h-136" />
        : slides.length > 0 && <Slider slides={slides} />}
      {/* On phones the big photo in the Hero is left out when the slider above shows pictures. While the slides are still
          loading it stays out too, so the page does not jump when they arrive; it appears only if there are no slides. */}
      <Hero photoOnPhones={slides !== null && slides.length === 0} numbers={numbers} />

      {/* The help desk, right under the main heading: someone facing injustice should not have to look for it in the menu */}
      <section className="bg-white" aria-labelledby="home-help-title">
        <div className="mx-auto max-w-7xl px-5 pt-8 sm:pt-12 lg:px-16">
          <div className="flex flex-col gap-4 rounded-2xl border border-red-200 border-l-4 border-l-red-600 bg-red-50/60 p-4 shadow-sm sm:p-6 lg:flex-row lg:items-center lg:gap-8">
            <div className="flex min-w-0 flex-1 items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white shadow-md shadow-red-600/25" aria-hidden="true"><Icon name="shield" size={26} /></span>
              <div className="min-w-0">
                <h2 id="home-help-title" className="text-xl font-extrabold text-red-800 sm:text-2xl">{t('home.helpTitle')}</h2>
                <p className="mt-1 text-navy/80">{t('home.helpText')}</p>
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap lg:w-80 lg:shrink-0 lg:flex-col">
              <Link to="/help" className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-6 text-base font-bold text-white shadow-md shadow-red-600/25 transition hover:bg-red-700">
                {t('home.helpCta')} <span aria-hidden="true">→</span>
              </Link>
              <div className="flex gap-2">
                <a href="tel:112" className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-red-300 bg-white px-3 text-sm font-bold text-red-800 hover:border-red-500">
                  <Icon name="phone" size={16} /> 112 <span className="font-semibold text-navy/60">· {t('home.helpPolice')}</span>
                </a>
                <a href="tel:14566" className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-red-300 bg-white px-3 text-sm font-bold text-red-800 hover:border-red-500">
                  <Icon name="phone" size={16} /> 14566 <span className="font-semibold text-navy/60">· SC/ST</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our path: the three principles */}
      <section className="bg-white">
        <div className={wrap}>
          <div className="mx-auto mb-6 max-w-3xl text-center sm:mb-10">
            <h2 className="text-2xl font-extrabold sm:text-3xl">{t('about.principlesTitle')}</h2>
            <p className="mt-3 text-navy/70 sm:text-lg">{t('about.intro')}</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {PATH.map(([key, icon, tone], i) => (
              <article key={key} className="flex gap-4 rounded-2xl border border-navy/10 bg-[#f6f8fc] p-4 sm:p-6 md:block">
                <span className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl md:mb-4 md:h-12 md:w-12 ${tone}`}><Icon name={icon} size={24} /></span>
                <div>
                  <h3 className="mb-1 text-lg font-extrabold md:mb-2 md:text-xl">{i + 1}. {t(`about.${key}.title`)}</h3>
                  <p className="text-navy/75">{t(`about.${key}.text`)}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Campaigns (from data/campaigns.js; add image: '/campaigns/name.jpg' to show a photo) */}
      <section className="bg-[#f3f6fb]">
        <div className={wrap}>
          <SectionHead title={t('sections.campaigns')} intro={t('home.campaignsIntro')} to="/campaigns" label={t('viewAll')} />
          {/* Phones: one row to swipe sideways (the next card peeks in at the edge), like the leaders row further down,
              so the page is much shorter. Larger screens: a grid. */}
          <div className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-3 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
            {campaigns.slice(0, 3).map((c) => ( // only the first 3 here; "View all" opens the full list
              <div key={c.id} className="w-[85%] shrink-0 snap-start sm:w-auto">
                {/* The whole card opens this campaign on the Campaigns page; "Read more" shows the text goes on */}
                <Link to={`/campaigns#campaign-${c.id}`} className={`${cardBox} group ${c.image ? '' : 'border-t-4 border-t-brand'}`}>
                  {c.image && <img src={c.image} alt="" loading="lazy" onError={hideBroken} className="aspect-video w-full object-cover object-top" />}
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    {c.icon && <span className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-mist text-brand" aria-hidden="true"><Icon name={c.icon} size={24} /></span>}
                    <h3 className="mb-2 text-lg font-extrabold sm:text-xl">{pickText(c, 'title', lang)}</h3>
                    <p className="line-clamp-4 flex-1 text-navy/75">{pickText(c, 'body', lang)}</p>
                    <span className="mt-4 inline-flex items-center gap-1 font-bold text-brand">
                      {t('home.readMore')} <span aria-hidden="true" className="transition group-hover:translate-x-0.5">→</span>
                    </span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {events.length > 0 && (
        <section className="bg-white">
          <div className={wrap}>
            <SectionHead title={t('sections.events')} intro={t('home.eventsIntro')} to="/events" label={t('cal.open')} />
            {/* One or two events: a calendar card fills the row, so it does not end in an empty space. A single event is
                shown wide (photo beside the text) over two columns on large screens, so the cards stay low.
                Phones show one card per row, so there is no gap to fill and the button above is enough. */}
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
              {events.map((ev) => (
                <Link key={ev._id} to={`/events/${ev._id}`} className={`${cardBox} max-sm:flex-row max-sm:items-center ${events.length === 1 ? 'lg:col-span-2 lg:flex-row' : ''}`}>
                  <CardPhoto url={ev.image?.url} icon="calendar" date={ev.date} lang={lang} className={events.length === 1 ? 'lg:aspect-auto lg:w-2/5 lg:shrink-0 lg:self-stretch' : ''} />
                  <div className={`min-w-0 flex-1 p-5 max-sm:p-3 ${events.length === 1 ? 'lg:flex lg:flex-col lg:justify-center lg:p-7' : ''}`}>
                    <DateLine date={ev.date} place={ev.location} lang={lang} />
                    {ev.past && <span className="mb-1.5 inline-block rounded-full bg-navy/8 px-2.5 py-0.5 text-xs font-bold text-navy/65">{t('home.eventHeld')}</span>}
                    <h3 className="mb-1.5 line-clamp-2 text-lg leading-snug font-extrabold max-sm:mb-0 max-sm:text-base">{pickText(ev, 'title', lang)}</h3>
                    <p className="line-clamp-2 text-navy/75 max-sm:hidden">{pickText(ev, 'body', lang)}</p>
                  </div>
                </Link>
              ))}
              {events.length < 3 && (
                <Link to="/events" className="group flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-brand/30 bg-mist/40 p-6 text-center transition hover:border-brand hover:bg-mist max-sm:hidden">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand text-white shadow-md shadow-brand/25" aria-hidden="true"><Icon name="calendar" size={26} /></span>
                  <span className="min-w-0">
                    <span className="block text-lg font-extrabold text-brand">{t('home.eventsMore')} <span aria-hidden="true" className="inline-block transition group-hover:translate-x-0.5">→</span></span>
                    <span className="mt-1 block text-sm text-navy/70">{t('home.eventsMoreText')}</span>
                  </span>
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      <section className={events.length > 0 ? 'bg-[#f3f6fb]' : 'bg-white'}>
        <div className={wrap}>
          <SectionHead title={t('sections.news')} intro={t('home.newsIntro')} to="/news" label={t('viewAll')} />
          {news.length === 0 && <EmptyState icon="news" />}
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {news.map((n) => (
              <Link key={n._id} to={`/news/${n._id}`} className={`${cardBox} max-sm:flex-row max-sm:items-center`}>
                <CardPhoto url={n.image?.url} icon="news" date={n.createdAt} lang={lang} />
                <div className="min-w-0 flex-1 p-5 max-sm:p-3">
                  <DateLine date={n.createdAt} lang={lang} />
                  <h3 className="mb-1.5 line-clamp-2 text-lg leading-snug font-extrabold max-sm:mb-0 max-sm:text-base">{pickText(n, 'title', lang)}</h3>
                  <p className="line-clamp-2 text-navy/75 max-sm:hidden">{pickText(n, 'body', lang)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>


      {/* Opposite colour to Latest News above, so the two sections never run together */}
      <ErrorBoundary quiet>
        <Suspense fallback={<div aria-hidden="true" className={`min-h-[36rem] ${events.length === 0 ? 'bg-[#f3f6fb]' : 'bg-white'}`} />}>
          <InspirationsPreview grey={events.length === 0} />
        </Suspense>
      </ErrorBoundary>

      {/* Call to action */}
      <section className="bg-linear-to-br from-navy via-[#0d2a6b] to-brand text-white">
        <div className="mx-auto max-w-4xl px-5 py-12 text-center sm:py-16 lg:px-16">
          <h2 className="text-2xl font-extrabold text-gold sm:text-3xl">{t('sections.band')}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-lg text-white/85">{t('home.bandIntro')}</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/join" className="btn rounded-xl bg-gold text-navy shadow-lg hover:brightness-105">{t('cta.register')}</Link>
            <Link to="/contact" className="btn rounded-xl border border-white/30 text-white hover:bg-white/10">{t('nav.contact')}</Link>
          </div>
        </div>
      </section>
    </>
  )
}
