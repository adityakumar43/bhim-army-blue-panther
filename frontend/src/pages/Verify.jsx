import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../lib/api.js'
import Loading from '../components/Loading.jsx'
import { certType, ORG_HI, day } from '../data/certificates.js'

const LOOKS = {
    valid: { icon: '✓', hi: 'असली और मान्य', en: 'Genuine and valid', head: 'bg-green-700', box: 'border-green-200' },
    expired: { icon: '!', hi: 'समय समाप्त', en: 'Expired', head: 'bg-amber-700', box: 'border-amber-200' },
    revoked: { icon: '✕', hi: 'निरस्त', en: 'Cancelled', head: 'bg-red-700', box: 'border-red-200' },
    missing: { icon: '✕', hi: 'मान्य नहीं', en: 'Not valid', head: 'bg-red-700', box: 'border-red-200' },
    error: { icon: '?', hi: 'जाँच नहीं हो सकी', en: 'Could not check', head: 'bg-slate-600', box: 'border-slate-200' },
}

function Card({ look, children }) {
    const l = LOOKS[look]
    return (
        <div role="status" className={`overflow-hidden rounded-3xl border bg-white shadow-lg ${l.box}`}>
            <div className={`px-5 py-7 text-center text-white ${l.head}`}>
                <div aria-hidden="true" className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-white/20 text-5xl font-extrabold">{l.icon}</div>
                <p className="mt-3 text-3xl font-extrabold">{l.hi}</p>
                <p className="text-lg">{l.en}</p>
            </div>
            <div className="p-5">{children}</div>
        </div>
    )
}

function Row({ label, value }) {
    return (
        <div className="border-b border-navy/10 py-3 last:border-0">
            <dt className="text-sm text-navy/65">{label}</dt>
            <dd className="text-lg font-semibold break-words">{value}</dd>
        </div>
    )
}

// Opened by scanning a QR code: says whether the document is genuine, with nothing to print or save
export default function Verify() {
    const { code } = useParams()
    const [c, setC] = useState(null)
    const [error, setError] = useState('')

    useEffect(() => {
        api.get(`/certificates/verify/${code}`).then(setC).catch((e) => setError(e.message))
    }, [code])

    if (!c && !error) return <Loading />

    const t = c && certType(c.type)
    const look = !c ? (error === 'Certificate not found' ? 'missing' : 'error') : c.status === 'revoked' ? 'revoked' : c.expired ? 'expired' : 'valid'

    return (
        <div className="mx-auto max-w-md px-4 py-8">
            <Card look={look}>
                {c ? (
                    <>
                        <div className="flex items-center gap-3 border-b border-navy/10 pb-3">
                            <img src="/logo.png" alt="" className="h-14 w-14 object-contain" />
                            <div className="leading-tight">
                                <p className="text-sm text-navy/65">जारीकर्ता / Issued by</p>
                                <p className="text-lg font-extrabold">{ORG_HI}</p>
                            </div>
                        </div>
                        <dl>
                            <Row label="दस्तावेज़ / Document" value={`${t.hi} · ${t.en}`} />
                            {c.name && <Row label="नाम / Name" value={c.name} />}
                            <Row label="क्रमांक / Ref. No." value={c.refNo} />
                            <Row label="जारी दिनांक / Issued on" value={day(c.issueDate)} />
                            {c.validUntil && <Row label="मान्य तिथि / Valid until" value={day(c.validUntil)} />}
                            {c.revokeReason && <Row label="निरस्त करने का कारण / Reason" value={c.revokeReason} />}
                        </dl>
                        <p className="mt-3 rounded-xl bg-mist p-3 text-sm">कागज़ पर लिखा क्रमांक इससे मिलाएँ। Check that the Ref. No. on the paper matches this one.</p>
                    </>
                ) : (
                    <p className="text-center text-lg">
                        {look === 'missing' ? 'ऐसा कोई दस्तावेज़ हमारे रिकॉर्ड में नहीं है। We have no record of this document.' : 'इंटरनेट जाँचकर दोबारा QR स्कैन करें। Check your internet and scan again.'}
                    </p>
                )}
            </Card>
            <Link to="/contact" className="mt-4 block text-center font-semibold underline">कोई संदेह है? संपर्क करें · Contact us</Link>
        </div>
    )
}