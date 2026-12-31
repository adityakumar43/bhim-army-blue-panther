import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

// Shows until the end of 7 January 2027, then hides itself. Nothing needs to be removed later.
const ENDS = new Date('2027-01-08T00:00:00+05:30')
const BURSTS = [['8%', '30%', '#ffd23f', '0s'], ['90%', '35%', '#ff9a4d', '.6s'], ['22%', '75%', '#6fd0ff', '1.1s'], ['76%', '72%', '#ff6f91', '1.6s']]

export default function NewYearBanner() {
    const { i18n } = useTranslation()
    const hi = i18n.language === 'hi'
    if (new Date() >= ENDS) return null
    return (
        <section className="relative overflow-hidden bg-linear-to-r from-navy via-brand to-navy text-white">
            <style>{`@keyframes ny-pop{0%{transform:scale(.2);opacity:0}30%{opacity:1}100%{transform:scale(1.3);opacity:0}}
.ny-burst{position:absolute;width:6px;height:6px;margin:-3px;border-radius:50%;box-shadow:0 -34px,24px -24px,34px 0,24px 24px,0 34px,-24px 24px,-34px 0,-24px -24px;animation:ny-pop 2.2s ease-out infinite;opacity:0}
@media (prefers-reduced-motion:reduce){.ny-burst{animation:none;opacity:.35}}`}</style>
            {BURSTS.map(([left, top, color, delay]) => <span key={left} aria-hidden="true" className="ny-burst" style={{ left, top, color, background: color, animationDelay: delay }} />)}
            <div className="relative mx-auto max-w-3xl px-5 py-6 text-center">
                <h2 className="text-2xl font-extrabold text-gold sm:text-3xl">{hi ? 'नव वर्ष 2027 की हार्दिक शुभकामनाएँ' : 'Happy New Year 2027'}</h2>
                <Link to="/new-year" className="btn mt-3 rounded-xl bg-gold text-navy shadow-lg hover:brightness-105">
                    {hi ? 'अपना शुभकामना कार्ड बनाएँ' : 'Make your greeting card'} →
                </Link>
            </div>
        </section>
    )
}