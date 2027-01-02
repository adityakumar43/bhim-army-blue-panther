import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import PageBand from './components/PageBand.jsx'
import { hasBand } from './components/bands.js'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import RouteSeo from './components/Seo.jsx'
import InstallApp from './components/InstallApp.jsx'
import JoinButton from './components/JoinButton.jsx'
import { NotifyPrompt } from './components/Notify.jsx'
import { countVisit } from './lib/track.js'
import { trackPage } from './lib/analytics.js'
import Home from './pages/Home.jsx'
import SessionWatch from './pages/admin/SessionWatch.jsx'
import Perm from './pages/admin/Perm.jsx'
import Loading from './components/Loading.jsx'
import ScrollToTop from './components/ScrollToTop.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'


// Pages other than Home load only when someone opens them, so the first visit downloads much less.
// After a new version is put online, a page left open may ask for a file that no longer exists:
// then reload once to get the new version (the flag stops it reloading again and again).
const page = (load) => lazy(() => load().then((m) => { try { sessionStorage.removeItem('chunk-reload') } catch { /* ignore */ } return m }).catch((err) => {
  let reloaded = false
  try { reloaded = sessionStorage.getItem('chunk-reload') === '1'; sessionStorage.setItem('chunk-reload', '1') } catch { /* ignore */ }
  if (!reloaded) { window.location.reload(); return new Promise(() => { }) }
  throw err
}))
const NewYearCard = page(() => import('./pages/NewYearCard.jsx'))
const News = page(() => import('./pages/News.jsx'))
const Detail = page(() => import('./pages/Detail.jsx'))
const Certificate = page(() => import('./pages/Certificate.jsx'))
const Certificates = page(() => import('./pages/admin/Certificates.jsx'))
const Gallery = page(() => import('./pages/Gallery.jsx'))
const Join = page(() => import('./pages/Join.jsx'))
const About = page(() => import('./pages/About.jsx'))
const StatesList = page(() => import('./pages/StatesList.jsx'))
const StateLeaders = page(() => import('./pages/StateLeaders.jsx'))
const Inspirations = page(() => import('./pages/Inspirations.jsx'))
const Inspiration = page(() => import('./pages/Inspiration.jsx'))
const Campaigns = page(() => import('./pages/Campaigns.jsx'))
const Contact = page(() => import('./pages/Contact.jsx'))
const Donate = page(() => import('./pages/Donate.jsx'))
const Receipt = page(() => import('./pages/Receipt.jsx'))
const Card = page(() => import('./pages/Card.jsx'))
const Login = page(() => import('./pages/admin/Login.jsx'))
const SetPassword = page(() => import('./pages/admin/SetPassword.jsx'))
const AdminLayout = page(() => import('./pages/admin/AdminLayout.jsx'))
const Overview = page(() => import('./pages/admin/Overview.jsx'))
const Content = page(() => import('./pages/admin/Content.jsx'))
const Members = page(() => import('./pages/admin/Members.jsx'))
const Messages = page(() => import('./pages/admin/Messages.jsx'))
const Donations = page(() => import('./pages/admin/Donations.jsx'))
const Team = page(() => import('./pages/admin/Team.jsx'))
const Leaders = page(() => import('./pages/admin/Leaders.jsx'))
const Updates = page(() => import('./pages/admin/Updates.jsx'))
const Security = page(() => import('./pages/admin/Security.jsx'))
const Activity = page(() => import('./pages/admin/Activity.jsx'))
const Backup = page(() => import('./pages/admin/Backup.jsx'))
const MemberStatus = page(() => import('./pages/MemberStatus.jsx'))
const Leaderboard = page(() => import('./pages/Leaderboard.jsx'))
const Samvidhan = page(() => import('./pages/Samvidhan.jsx'))
const HelpDesk = page(() => import('./pages/HelpDesk.jsx'))
const HelpDeskAdmin = page(() => import('./pages/admin/HelpDeskAdmin.jsx'))
const Volunteer = page(() => import('./pages/Volunteer.jsx'))
const Volunteers = page(() => import('./pages/admin/Volunteers.jsx'))
const Downloads = page(() => import('./pages/Downloads.jsx'))
const DownloadsAdmin = page(() => import('./pages/admin/DownloadsAdmin.jsx'))
const Videos = page(() => import('./pages/Videos.jsx'))
const VideosAdmin = page(() => import('./pages/admin/VideosAdmin.jsx'))
const Privacy = page(() => import('./pages/Privacy.jsx'))
const Unsubscribe = page(() => import('./pages/Unsubscribe.jsx'))
const Mailouts = page(() => import('./pages/admin/Mailouts.jsx'))
const Growth = page(() => import('./pages/admin/Growth.jsx'))
const Notifications = page(() => import('./pages/admin/Notifications.jsx'))
const Events = page(() => import('./pages/Events.jsx'))
const Visitors = page(() => import('./pages/admin/Visitors.jsx'))
const PrintCards = page(() => import('./pages/admin/PrintCards.jsx'))
const CheckIn = page(() => import('./pages/admin/CheckIn.jsx'))
const AdminPolls = page(() => import('./pages/admin/Polls.jsx'))
const Guide = page(() => import('./pages/admin/Guide.jsx'))
const Polls = page(() => import('./pages/Polls.jsx'))
const NotFound = page(() => import('./pages/NotFound.jsx'))
const AdminNotFound = page(() => import('./pages/NotFound.jsx').then((m) => ({ default: m.AdminNotFound })))
const UpdateDetails = page(() => import('./pages/UpdateDetails.jsx'))
const Verify = page(() => import('./pages/Verify.jsx'))

export default function App() {

  const { pathname } = useLocation()
  const isAdmin = pathname.startsWith('/admin')
  useEffect(() => { if (!isAdmin) countVisit(pathname); trackPage(pathname) }, [pathname, isAdmin]) // visitor numbers + Google Analytics / Clarity

  return (
    <>
      <RouteSeo />
      <ScrollToTop />
      {!isAdmin && <Navbar />}
      {/* At least a screen tall, so on a short page (or an empty one) the footer stays at the bottom, not up near the header */}
      <main className={`${isAdmin ? '' : 'min-h-[calc(100svh-4.5rem)]'} ${isAdmin || pathname === '/' ? '' : 'pb-8 sm:pb-12'} ${hasBand(pathname) ? 'bg-[#f3f6fb]' : ''}`}>
        {!isAdmin && <PageBand />}
        {/* A crash on a page (or a page that cannot be downloaded after an update) shows a message, not a white screen */}
        <ErrorBoundary resetKey={pathname}>
          <Suspense fallback={<Loading page />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/news" element={<News />} />
              <Route path="/news/:id" element={<Detail kind="news" />} />
              <Route path="/events" element={<Events />} />
              <Route path="/events/:id" element={<Detail kind="events" />} />
              <Route path="/polls" element={<Polls />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/join" element={<Join />} />
              <Route path="/about" element={<About />} />
              <Route path="/leadership/states" element={<StatesList />} />
              <Route path="/leadership/states/:code" element={<StateLeaders />} />
              <Route path="/inspirations" element={<Inspirations />} />
              <Route path="/inspirations/:slug" element={<Inspiration />} />
              <Route path="/membership/status" element={<MemberStatus />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
              <Route path="/samvidhan" element={<Samvidhan />} />
              <Route path="/membership/update" element={<UpdateDetails />} />
              <Route path="/help" element={<HelpDesk />} />
              <Route path="/volunteer" element={<Volunteer />} />
              <Route path="/downloads" element={<Downloads />} />
              <Route path="/videos" element={<Videos />} />
              <Route path="/campaigns" element={<Campaigns />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/donate" element={<Donate />} />
              <Route path="/receipt/:token" element={<Receipt />} />
              <Route path="/card/:token" element={<Card />} />
              <Route path="/certificate/:token" element={<Certificate />} />
              <Route path="/verify/:code" element={<Verify />} />
              <Route path="/new-year" element={<NewYearCard />} />
              <Route path="/greeting/:occasion" element={<NewYearCard />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/unsubscribe/:token" element={<Unsubscribe />} />

              <Route path="/admin/login" element={<Login />} />
              <Route path="/admin/set-password" element={<SetPassword />} />
              <Route path="/admin" element={<ProtectedRoute><SessionWatch /><AdminLayout /></ProtectedRoute>}>
                <Route index element={<Overview />} />
                <Route path="news" element={<Perm perm="content"><Content key="news" kind="news" /></Perm>} />
                <Route path="events" element={<Perm perm="content"><Content key="events" kind="events" /></Perm>} />
                <Route path="gallery" element={<Perm perm="content"><Content key="gallery" kind="gallery" /></Perm>} />
                <Route path="slides" element={<Perm perm="content"><Content key="slides" kind="slides" /></Perm>} />
                <Route path="leaders" element={<Perm perm="leaders"><Leaders /></Perm>} />
                <Route path="updates" element={<Perm perm="content"><Updates /></Perm>} />
                <Route path="members" element={<Perm perm={['members', 'district']}><Members /></Perm>} />
                <Route path="videos" element={<Perm perm="content"><VideosAdmin /></Perm>} />
                <Route path="downloads" element={<Perm perm="content"><DownloadsAdmin /></Perm>} />
                <Route path="volunteers" element={<Perm perm={['members', 'district']}><Volunteers /></Perm>} />
                <Route path="certificates" element={<Perm perm="members"><Certificates /></Perm>} />
                <Route path="helpdesk" element={<Perm perm={['helpdesk', 'district']}><HelpDeskAdmin /></Perm>} />
                <Route path="messages" element={<Perm perm="messages"><Messages /></Perm>} />
                <Route path="donations" element={<Perm perm="donations"><Donations /></Perm>} />
                <Route path="team" element={<Perm perm="team"><Team /></Perm>} />
                <Route path="activity" element={<Perm perm="admins"><Activity /></Perm>} />
                <Route path="backup" element={<Perm perm="admins"><Backup /></Perm>} />
                <Route path="mailouts" element={<Perm perm="members"><Mailouts /></Perm>} />
                <Route path="growth" element={<Perm perm="members"><Growth /></Perm>} />
                <Route path="notifications" element={<Perm perm="content"><Notifications /></Perm>} />
                <Route path="visitors" element={<Perm perm={['content', 'members']}><Visitors /></Perm>} />
                <Route path="print-cards" element={<Perm perm={['members', 'district']}><PrintCards /></Perm>} />
                <Route path="checkin" element={<Perm perm={['members', 'content', 'district', 'checkin']}><CheckIn /></Perm>} />
                <Route path="checkin/:eventId" element={<Perm perm={['members', 'content', 'district', 'checkin']}><CheckIn /></Perm>} />
                <Route path="polls" element={<Perm perm="members"><AdminPolls /></Perm>} />
                <Route path="guide" element={<Guide />} />
                <Route path="security" element={<Security />} />
                <Route path="*" element={<AdminNotFound />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      {!isAdmin && <Footer />}
      {!isAdmin && <JoinButton />}
      {!isAdmin && <InstallApp />}
      {!isAdmin && <NotifyPrompt />}
    </>
  )
}
