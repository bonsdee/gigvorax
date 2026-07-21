import { Search, MessageSquare, CalendarCheck, Star } from 'lucide-react'
import '../css/HowItWorks.css'

const steps = [
  { icon: Search, title: '1. Discover', text: 'Search and filter performers by category, location, budget, and availability to find the right fit for your event.' },
  { icon: MessageSquare, title: '2. Connect', text: 'Message performers directly through Gigvorax to discuss set length, song requests, equipment, and logistics.' },
  { icon: CalendarCheck, title: '3. Book securely', text: 'Send a booking request for your date. Once the performer accepts, pay a deposit to lock it in.' },
  { icon: Star, title: '4. Enjoy & review', text: 'After the event, leave a review to help other clients — and help top performers climb the leaderboard.' },
]

export default function HowItWorks() {
  return (
    <div className="how-it-works-page">
      <h1 className="how-it-works-heading">How Gigvorax works</h1>
      <p className="how-it-works-subtitle">From search to soundcheck, here's what booking on Gigvorax looks like.</p>

      <div className="how-it-works-steps">
        {steps.map((s) => (
          <div key={s.title} className="how-it-works-step">
            <div className="how-it-works-step-icon">
              <s.icon size={22} />
            </div>
            <div>
              <h3 className="how-it-works-step-title">{s.title}</h3>
              <p className="how-it-works-step-text">{s.text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
