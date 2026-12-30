import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api } from '../lib/api.js'
import Loading from '../components/Loading.jsx'
import { Status } from './Certificate.jsx'

export default function Verify() {
    const { code } = useParams()
    const [c, setC] = useState(null)
    const [error, setError] = useState('')

    useEffect(() => {
        api.get(`/certificates/verify/${code}`).then(setC).catch((e) => setError(e.message))
    }, [code])

    return (
        <div className="mx-auto max-w-xl px-5 py-10">
            {c ? <Status c={c} />
                : error ? (
                    <div role="alert" className="rounded-2xl border border-red-300 bg-red-50 p-4 text-red-900">
                        <p className="text-lg font-extrabold">{error === 'Certificate not found' ? '❌ मान्य नहीं / Not valid' : '⚠️ जाँच नहीं हो सकी, दोबारा कोशिश करें / Could not check, please try again'}</p>
                    </div>
                ) : <Loading />}
        </div>
    )
}