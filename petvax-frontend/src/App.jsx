
import { useState, useEffect } from 'react'
import api from './services/api'

import {
  Activity, Bell, CalendarDays, ChevronDown, ChevronRight, CircleHelp,
  ClipboardList, Clock3, Dog, LayoutDashboard, Menu, PawPrint, Plus,
  Search, Settings, ShieldCheck, Syringe, Users, X, CalendarCheck
} from 'lucide-react'

const events = [
  { day: '02', month: 'DEC', pet: 'Milo', vaccine: 'Rabies booster', time: '10:30 AM', color: 'orange', tag: 'In 7 days' },
  { day: '08', month: 'DEC', pet: 'Luna', vaccine: 'Feline distemper', time: '11:00 AM', color: 'purple', tag: 'In 13 days' },
  { day: '14', month: 'JAN', pet: 'Coco', vaccine: 'Annual check-up', time: '04:00 PM', color: 'green', tag: 'In 50 days' },
]

const nav = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'My pets', icon: PawPrint },
  { label: 'Vaccinations', icon: Syringe },
  { label: 'Reminders', icon: Bell },
  { label: 'Appointments', icon: CalendarDays },
]

function Sidebar({ active, setActive, open, close }) {
  return <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
    <div className="brand">
      <div className="brand-mark"><PawPrint size={22} strokeWidth={2.6}/></div>
      <div>
        <div className="brand-name">petvax<span>.</span></div>
        <div className="brand-caption">PET HEALTH COMPANION</div>
      </div>
      <button className="icon-btn mobile-close" onClick={close} aria-label="Close menu"><X size={19}/></button>
    </div>

    <div className="workspace-label">WORKSPACE</div>

    <nav className="nav-list">
      {nav.map(({label, icon: Icon}) => (
        <button key={label} onClick={() => {setActive(label); close()}} className={`nav-item ${active === label ? 'active' : ''}`}>
          <Icon size={18}/>
          <span>{label}</span>
          {label === 'Reminders' && <span className="nav-count">2</span>}
        </button>
      ))}
    </nav>

    <div className="sidebar-divider"/>
    <div className="workspace-label">PREFERENCES</div>

    <button className="nav-item" onClick={() => setActive('Settings')}>
      <Settings size={18}/><span>Settings</span>
    </button>

    <button className="nav-item" onClick={() => setActive('Help & support')}>
      <CircleHelp size={18}/><span>Help & support</span>
    </button>

    <div className="sidebar-bottom">
      <div className="help-card">
        <div className="help-icon"><ShieldCheck size={18}/></div>
        <div className="help-title">Your pets, in good hands.</div>
        <p>Keep every important health date in one place.</p>
        <button onClick={() => setActive('Help & support')}>Explore help <ChevronRight size={14}/></button>
      </div>

      <div className="profile">
        <div className="avatar">AD</div>
        <div className="profile-info"><strong>Alex D.</strong><span>Pet parent</span></div>
        <button className="icon-btn" aria-label="Profile menu"><ChevronDown size={17}/></button>
      </div>
    </div>
  </aside>
}

function Header({ active, setMenuOpen }) {
  return <header className="topbar">
    <div className="topbar-left">
      <button className="icon-btn menu-toggle" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={21}/></button>
      <div className="breadcrumb">Workspace <ChevronRight size={14}/> <strong>{active}</strong></div>
    </div>

    <div className="topbar-actions">
      <label className="search-box">
        <Search size={17}/>
        <input placeholder="Search anything..." />
        <kbd>⌘ K</kbd>
      </label>
      <button className="icon-btn notification-btn" aria-label="Notifications"><Bell size={19}/><i/></button>
      <div className="top-avatar">AD</div>
    </div>
  </header>
}

function StatCard({ icon: Icon, label, value, note, tone }) {
  return <div className="stat-card">
    <div className={`stat-icon ${tone}`}><Icon size={19}/></div>
    <div className="stat-label">{label}</div>
    <div className="stat-value">{value}</div>
    <div className="stat-note">{note}</div>
  </div>
}

function Dashboard({ setActive }) {
  const [pets, setPets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchPets = async () => {
      try {
        const response = await api.get('/pets/')
        setPets(response.data)
      } catch (err) {
        console.error('Error fetching pets:', err)
        setError('Unable to load pets. Please check your backend connection.')
      } finally {
        setLoading(false)
      }
    }

    fetchPets()
  }, [])

  return <div className="page-content">
    <section className="welcome-row">
      <div>
        <div className="eyebrow">WEDNESDAY, NOVEMBER 25, 2026</div>
        <h1>Good morning, Alex <span>☀️</span></h1>
        <p>Here's what's happening with your pets today.</p>
      </div>
      <button className="primary-btn" onClick={() => setActive('My pets')}>
        <Plus size={17}/> Add a pet
      </button>
    </section>

    <section className="stats-grid">
      <StatCard
        icon={PawPrint}
        label="TOTAL PETS"
        value={loading ? '...' : pets.length}
        note={<><span className="positive-dot"/> Registered pets</>}
        tone="mint"
      />
      <StatCard icon={Syringe} label="VACCINATIONS THIS YEAR" value="8" note="Across all your pets" tone="blue"/>
      <StatCard icon={Bell} label="UPCOMING REMINDERS" value="2" note={<><span className="orange-dot"/> Next one in 7 days</>} tone="peach"/>
      <StatCard icon={CalendarCheck} label="APPOINTMENTS" value="1" note="Next appointment Dec 02" tone="lavender"/>
    </section>

    <section className="main-grid">
      <div className="panel pets-panel">
        <div className="panel-heading">
          <div>
            <h2>Your pets</h2>
            <p>A little care goes a long way.</p>
          </div>
          <button className="text-btn" onClick={() => setActive('My pets')}>View all <ChevronRight size={15}/></button>
        </div>

        <div className="pet-list">
          {loading && <p>Loading pets...</p>}

          {error && <p>{error}</p>}

          {!loading && !error && pets.length === 0 && (
            <p>No pets registered yet. Add your first pet!</p>
          )}

          {!loading && !error && pets.map((pet) => (
            <div className="pet-row" key={pet.id}>
              <div className="pet-emoji mint">
                {pet.species?.toLowerCase() === 'cat' ? '🐈' : '🐕'}
              </div>

              <div className="pet-main">
                <strong>{pet.name}</strong>
                <span>
                  {pet.breed || pet.species}
                  {pet.age != null ? ` · ${pet.age} years` : ''}
                </span>
              </div>

              <div className="pet-next">
                <span>UP NEXT</span>
                <strong>Not scheduled</strong>
                <small>Add vaccination records</small>
              </div>

              <span className="status-pill scheduled">Registered</span>

              <button className="row-arrow" aria-label={`View ${pet.name}`} onClick={() => setActive('My pets')}>
                <ChevronRight size={18}/>
              </button>
            </div>
          ))}
        </div>

        <button className="add-pet-row" onClick={() => setActive('My pets')}>
          <span><Plus size={16}/></span> Add another pet
        </button>
      </div>

      <div className="panel calendar-panel">
        <div className="panel-heading">
          <div><h2>Coming up</h2><p>Stay one step ahead.</p></div>
          <button className="calendar-mini"><CalendarDays size={17}/></button>
        </div>

        <div className="event-list">
          {events.map((event) => (
            <div className="event-row" key={event.pet}>
              <div className="date-block">
                <strong>{event.day}</strong><span>{event.month}</span>
              </div>
              <div className="event-info">
                <strong>{event.pet} <span>·</span> {event.vaccine}</strong>
                <small><Clock3 size={13}/> {event.time}</small>
              </div>
              <span className={`event-tag ${event.color}`}>{event.tag}</span>
            </div>
          ))}
        </div>

        <button className="full-width-link" onClick={() => setActive('Reminders')}>
          See all reminders <ChevronRight size={15}/>
        </button>
      </div>
    </section>

    <section className="bottom-grid">
      <div className="panel health-panel">
        <div className="panel-heading">
          <div><h2>Health snapshot</h2><p>A quick look at your pets' care.</p></div>
          <span className="snapshot-label"><Activity size={14}/> THIS YEAR</span>
        </div>

        <div className="health-content">
          <div className="health-ring">
            <div><strong>82%</strong><span>On track</span></div>
          </div>
          <div className="health-legend">
            <div><i className="legend-green"/> <span>Completed vaccinations</span><strong>8</strong></div>
            <div><i className="legend-orange"/> <span>Upcoming vaccinations</span><strong>2</strong></div>
            <div><i className="legend-gray"/> <span>Needs attention</span><strong>0</strong></div>
          </div>
        </div>
      </div>

      <div className="calendar-connect">
        <div className="google-mark">31</div>
        <div className="connect-copy">
          <span className="eyebrow">NEVER MISS A DATE</span>
          <h2>Keep your calendar in sync.</h2>
          <p>Connect Google Calendar to see your pets' vaccinations and vet visits alongside your plans.</p>
          <button className="connect-btn" onClick={() => setActive('Settings')}>
            Connect Google Calendar <ChevronRight size={15}/>
          </button>
        </div>
        <div className="decor-paw">🐾</div>
      </div>
    </section>

    <footer className="footer">
      <span>© 2026 PetVax</span>
      <span>Made with care for every paw <span className="heart">♥</span></span>
    </footer>
  </div>
}

function Placeholder({ active }) {
  const descriptions = {
    'My pets': 'Your pet profiles will live here. Add a pet, update their details and keep all their health information together.',
    'Vaccinations': 'Track every vaccine, dose date and next due date in one place.',
    'Reminders': 'See upcoming and overdue vaccination reminders for all your pets.',
    'Appointments': 'Manage veterinary visits and keep appointment details handy.',
    'Settings': 'Manage your profile, notification preferences and Google Calendar connection.',
    'Help & support': 'Find guidance for using PetVax and managing your pets’ health records.'
  }

  return <div className="placeholder-wrap">
    <div className="placeholder-card">
      <div className="placeholder-icon"><PawPrint size={26}/></div>
      <span className="eyebrow">PETVAX WORKSPACE</span>
      <h1>{active}</h1>
      <p>{descriptions[active] || 'This section is coming soon.'}</p>
      <span className="coming-soon">Stage 1 preview · Coming in a later stage</span>
    </div>
  </div>
}

export default function App() {
  const [active, setActive] = useState('Overview')
  const [menuOpen, setMenuOpen] = useState(false)

  return <div className="app-shell">
    {menuOpen && <button className="scrim" onClick={() => setMenuOpen(false)} aria-label="Close navigation"/>}

    <Sidebar
      active={active}
      setActive={setActive}
      open={menuOpen}
      close={() => setMenuOpen(false)}
    />

    <main className="main-area">
      <Header active={active} setMenuOpen={setMenuOpen}/>
      {active === 'Overview'
        ? <Dashboard setActive={setActive}/>
        : <Placeholder active={active}/>
      }
    </main>
  </div>
}
