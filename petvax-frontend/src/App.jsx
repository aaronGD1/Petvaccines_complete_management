import { useState, useEffect, useRef } from 'react'
import api, {
  createPet,
  updatePet,
  deletePet,
  getVaccinations,
  getAppointments,
} from './services/api'
import Vaccinations from './pages/vaccinations'
import Reminders from './pages/reminders'
import Appointments from './pages/appointments'
import AuthPage from './AuthPage'

import {
  Activity, Bell, CalendarDays, ChevronRight, CircleHelp,
  Clock3, LayoutDashboard, LogOut, Menu, PawPrint, Pencil, Plus,
  Search, Settings, ShieldCheck, Syringe, Trash2, X, CalendarCheck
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

function getUserDisplay(user) {
  const name = user?.username?.trim() || user?.email?.split('@')[0] || 'User'
  const parts = name.split(/[\s._-]+/).filter(Boolean)
  const initials =
    parts.length >= 2
      ? (parts[0][0] + parts[1][0]).toUpperCase()
      : name.slice(0, 2).toUpperCase()
  return { name, initials }
}

function Sidebar({ active, setActive, open, close, reminderCount, onLogout, user }) {
  const { name, initials } = getUserDisplay(user)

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
          {label === 'Reminders' && reminderCount > 0 && (
            <span className="nav-count">{reminderCount}</span>
          )}
        </button>
      ))}
    </nav>

    <div className="sidebar-divider"/>
    <div className="workspace-label">PREFERENCES</div>

    <button className={`nav-item ${active === 'Settings' ? 'active' : ''}`} onClick={() => {setActive('Settings'); close()}}>
      <Settings size={18}/><span>Settings</span>
    </button>

    <button className={`nav-item ${active === 'Help & support' ? 'active' : ''}`} onClick={() => {setActive('Help & support'); close()}}>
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
        <div className="avatar">{initials}</div>
        <div className="profile-info"><strong>{name}</strong><span>Pet parent</span></div>
        <button
          onClick={onLogout}
          title="Sign out"
          aria-label="Sign out"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.3rem',
            padding: '0.35rem 0.6rem',
            borderRadius: '8px',
            border: '1px solid #e5e7eb',
            background: '#fff',
            color: '#dc2626',
            fontSize: '0.78rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <LogOut size={14}/> Log out
        </button>
      </div>
    </div>
  </aside>
}

function Header({ active, setActive, setMenuOpen, user, searchQuery, setSearchQuery }) {
  const { initials } = getUserDisplay(user)
  const searchInputRef = useRef(null)

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searchInputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleSearchChange = (e) => {
    const value = e.target.value
    setSearchQuery(value)
    if (value.trim() && active !== 'Overview') {
      setActive('Overview')
    }
  }

  return <header className="topbar">
    <div className="topbar-left">
      <button className="icon-btn menu-toggle" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={21}/></button>
      <div className="breadcrumb">Workspace <ChevronRight size={14}/> <strong>{active}</strong></div>
    </div>

    <div className="topbar-actions">
      <label className="search-box">
        <Search size={17}/>
        <input
          ref={searchInputRef}
          value={searchQuery}
          onChange={handleSearchChange}
          placeholder="Search pets..."
        />
        {searchQuery ? (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Clear search"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', display: 'flex', padding: 0 }}
          >
            <X size={14}/>
          </button>
        ) : (
          <kbd>⌘ K</kbd>
        )}
      </label>
      <button className="icon-btn notification-btn" aria-label="Notifications" onClick={() => setActive('Reminders')}><Bell size={19}/><i/></button>
      <div className="top-avatar">{initials}</div>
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

function Dashboard({ setActive, onEdit, user, searchQuery, clearSearch }) {
  const { name } = getUserDisplay(user)
  const [pets, setPets] = useState([])
  const [vaccinations, setVaccinations] = useState([])
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [petsRes, vaxRes, apptRes] = await Promise.all([
          api.get('/pets/'),
          getVaccinations(),
          getAppointments(),
        ])
        setPets(petsRes.data)
        setVaccinations(vaxRes.data)
        setAppointments(apptRes.data)
      } catch (err) {
        console.error('Error fetching dashboard data:', err)
        setError('Unable to load data. Please check your backend connection.')
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const handleDelete = async (pet) => {
    const confirmed = window.confirm(`Are you sure you want to delete ${pet.name}?`)
    if (!confirmed) return

    try {
      await deletePet(pet.id)
      setPets((prev) => prev.filter((item) => item.id !== pet.id))
      setVaccinations((prev) => prev.filter((vax) => vax.pet_id !== pet.id))
      setAppointments((prev) => prev.filter((appt) => appt.pet_id !== pet.id))
    } catch (err) {
      console.error('Error deleting pet:', err)
      setError('Could not delete pet. Please check your backend connection.')
    }
  }

  const today = new Date().toISOString().split('T')[0]
  const formattedToday = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).toUpperCase()

  const upcomingCount = vaccinations.filter(
    (v) => v.next_due_date && v.next_due_date >= today
  ).length

  const overdueCount = vaccinations.filter(
    (v) => v.next_due_date && v.next_due_date < today
  ).length

  const totalTracked = vaccinations.length
  const healthPercent =
    totalTracked === 0
      ? 0
      : Math.round(((totalTracked - overdueCount) / totalTracked) * 100)

  const upcomingAppointments = appointments
    .filter((a) => a.appointment_date >= today && a.status !== 'Cancelled')
    .sort((a, b) => a.appointment_date.localeCompare(b.appointment_date))

  const nextAppt = upcomingAppointments[0]

  const query = searchQuery.trim().toLowerCase()
  const filteredPets = query
    ? pets.filter((pet) =>
        [pet.name, pet.species, pet.breed]
          .filter(Boolean)
          .some((field) => field.toLowerCase().includes(query))
      )
    : pets

  const handleConnectCalendar = () => {
    if (!nextAppt) {
      setActive('Appointments')
      return
    }
    const petName = pets.find((p) => p.id === nextAppt.pet_id)?.name || 'Pet'
    const startDate = nextAppt.appointment_date.replaceAll('-', '')
    const title = encodeURIComponent(`PetVax: ${petName} vet appointment`)
    const details = encodeURIComponent(
      nextAppt.notes || nextAppt.reason || 'Scheduled via PetVax'
    )
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startDate}/${startDate}&details=${details}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return <div className="page-content">
    <section className="welcome-row">
      <div>
        <div className="eyebrow">{formattedToday}</div>
        <h1>Good morning, {name} <span>☀️</span></h1>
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
      <StatCard
        icon={Syringe}
        label="VACCINATIONS RECORDED"
        value={loading ? '...' : vaccinations.length}
        note="Across all your pets"
        tone="blue"
      />
      <StatCard
        icon={Bell}
        label="UPCOMING REMINDERS"
        value={loading ? '...' : upcomingCount}
        note={<><span className="orange-dot"/> Scheduled due dates</>}
        tone="peach"
      />
      <StatCard
        icon={CalendarCheck}
        label="APPOINTMENTS"
        value={loading ? '...' : upcomingAppointments.length}
        note={
          nextAppt
            ? `Next visit: ${nextAppt.appointment_date}`
            : 'No upcoming visits'
        }
        tone="lavender"
      />
    </section>

    <section className="main-grid">
      <div className="panel pets-panel">
        <div className="panel-heading">
          <div>
            <h2>Your pets{query ? ` (${filteredPets.length} match${filteredPets.length === 1 ? '' : 'es'})` : ''}</h2>
            <p>{query ? `Showing results for "${searchQuery}"` : 'A little care goes a long way.'}</p>
          </div>
          {query ? (
            <button className="text-btn" onClick={clearSearch}>Clear search <X size={15}/></button>
          ) : (
            <button className="text-btn" onClick={() => setActive('My pets')}>View all <ChevronRight size={15}/></button>
          )}
        </div>

        <div className="pet-list">
          {loading && <p>Loading pets...</p>}

          {error && <p>{error}</p>}

          {!loading && !error && pets.length === 0 && (
            <p>No pets registered yet. Add your first pet!</p>
          )}

          {!loading && !error && pets.length > 0 && filteredPets.length === 0 && (
            <p>No pets match "{searchQuery}".</p>
          )}

          {!loading && !error && filteredPets.map((pet) => (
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

              <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                <button
                  className="icon-btn"
                  aria-label={`Edit ${pet.name}`}
                  title={`Edit ${pet.name}`}
                  onClick={() => onEdit(pet)}
                >
                  <Pencil size={16} />
                </button>
                <button
                  className="icon-btn"
                  aria-label={`Delete ${pet.name}`}
                  title={`Delete ${pet.name}`}
                  onClick={() => handleDelete(pet)}
                  style={{ color: '#dc2626' }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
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
          <button className="calendar-mini" onClick={() => setActive('Appointments')}><CalendarDays size={17}/></button>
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
          <div
            className="health-ring"
            style={{
              background: `conic-gradient(#16a34a ${healthPercent * 3.6}deg, #e5e7eb 0deg)`,
            }}
          >
            <div><strong>{loading ? '...' : `${healthPercent}%`}</strong><span>On track</span></div>
          </div>
          <div className="health-legend">
            <div><i className="legend-green"/> <span>Completed vaccinations</span><strong>{loading ? '...' : vaccinations.length}</strong></div>
            <div><i className="legend-orange"/> <span>Upcoming vaccinations</span><strong>{loading ? '...' : upcomingCount}</strong></div>
            <div><i className="legend-gray"/> <span>Needs attention</span><strong>{loading ? '...' : overdueCount}</strong></div>
          </div>
        </div>
      </div>

      <div className="calendar-connect">
        <div className="google-mark">31</div>
        <div className="connect-copy">
          <span className="eyebrow">NEVER MISS A DATE</span>
          <h2>Keep your calendar in sync.</h2>
          <p>
            {nextAppt
              ? `Add your next visit on ${nextAppt.appointment_date} directly to Google Calendar.`
              : 'Schedule an appointment to add it straight to Google Calendar.'}
          </p>
          <button className="connect-btn" onClick={handleConnectCalendar}>
            {nextAppt ? 'Add to Google Calendar' : 'Go to Appointments'} <ChevronRight size={15}/>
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

function AddPetForm({ setActive, editingPet, clearEditing }) {
  const [name, setName] = useState(editingPet ? editingPet.name : '')
  const [species, setSpecies] = useState(editingPet ? editingPet.species : '')
  const [breed, setBreed] = useState(editingPet?.breed ?? '')
  const [age, setAge] = useState(editingPet?.age != null ? String(editingPet.age) : '')
  const [message, setMessage] = useState(null)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage(null)
    setError(null)
    setSaving(true)

    const petData = {
      name: name.trim(),
      species: species.trim(),
      breed: breed.trim() === '' ? null : breed.trim(),
      age: age === '' ? null : Number(age),
    }

    try {
      if (editingPet) {
        await updatePet(editingPet.id, petData)
        setMessage(`${petData.name} has been updated!`)
        clearEditing()
      } else {
        await createPet(petData)
        setMessage(`${petData.name} has been registered!`)
        setName('')
        setSpecies('')
        setBreed('')
        setAge('')
      }
    } catch (err) {
      console.error('Error saving pet:', err)
      setError('Could not save pet. Make sure the backend is running and fields are valid.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page-content">
      <section className="welcome-row">
        <div>
          <div className="eyebrow">MY PETS</div>
          <h1>{editingPet ? `Edit ${editingPet.name}` : 'Register a new pet'}</h1>
          <p>Add your pet's details to start tracking vaccinations and check-ups.</p>
        </div>
        <button
          className="text-btn"
          onClick={() => {
            clearEditing()
            setActive('Overview')
          }}
        >
          Back to Overview <ChevronRight size={15}/>
        </button>
      </section>

      <div className="panel" style={{ maxWidth: '520px', padding: '1.5rem' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label htmlFor="pet-name" style={{ display: 'block', fontWeight: 600, marginBottom: '0.35rem' }}>
              Name *
            </label>
            <input
              id="pet-name"
              type="text"
              placeholder="e.g. Charlie"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={50}
              style={{ width: '100%', padding: '0.6rem 0.75rem', borderRadius: '8px', border: '1px solid #d1d5db' }}
            />
          </div>

          <div>
            <label htmlFor="pet-species" style={{ display: 'block', fontWeight: 600, marginBottom: '0.35rem' }}>
              Species *
            </label>
            <input
              id="pet-species"
              type="text"
              placeholder="e.g. Dog, Cat"
              value={species}
              onChange={(e) => setSpecies(e.target.value)}
              required
              maxLength={50}
              style={{ width: '100%', padding: '0.6rem 0.75rem', borderRadius: '8px', border: '1px solid #d1d5db' }}
            />
          </div>

          <div>
            <label htmlFor="pet-breed" style={{ display: 'block', fontWeight: 600, marginBottom: '0.35rem' }}>
              Breed (optional)
            </label>
            <input
              id="pet-breed"
              type="text"
              placeholder="e.g. Labrador"
              value={breed}
              onChange={(e) => setBreed(e.target.value)}
              maxLength={50}
              style={{ width: '100%', padding: '0.6rem 0.75rem', borderRadius: '8px', border: '1px solid #d1d5db' }}
            />
          </div>

          <div>
            <label htmlFor="pet-age" style={{ display: 'block', fontWeight: 600, marginBottom: '0.35rem' }}>
              Age in years (optional)
            </label>
            <input
              id="pet-age"
              type="number"
              min="0"
              placeholder="e.g. 2"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              style={{ width: '100%', padding: '0.6rem 0.75rem', borderRadius: '8px', border: '1px solid #d1d5db' }}
            />
          </div>

          {message && (
            <p style={{ color: '#059669', fontWeight: 500, margin: 0 }}>{message}</p>
          )}

          {error && (
            <p style={{ color: '#dc2626', fontWeight: 500, margin: 0 }}>{error}</p>
          )}

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button type="submit" className="primary-btn" disabled={saving}>
              <Plus size={17}/> {saving ? 'Saving...' : editingPet ? 'Save Changes' : 'Add Pet'}
            </button>
            <button
              type="button"
              className="text-btn"
              onClick={() => {
                clearEditing()
                setActive('Overview')
              }}
            >
              View Pets on Dashboard
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function SettingsPage({ user, onUserUpdated, onLogout }) {
  const [username, setUsername] = useState(user?.username || '')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    setUsername(user?.username || '')
  }, [user])

  const handleSave = async (e) => {
    e.preventDefault()
    setMessage(null)
    setError(null)
    const trimmed = username.trim()
    if (!trimmed) {
      setError('Username cannot be empty.')
      return
    }

    setSaving(true)
    try {
      const res = await api.patch('/auth/me', { username: trimmed })
      onUserUpdated(res.data)
      setMessage('Username updated!')
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not update username.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page-content">
      <section className="welcome-row">
        <div>
          <div className="eyebrow">PREFERENCES</div>
          <h1>Settings</h1>
          <p>Manage your profile and account details.</p>
        </div>
      </section>

      <div className="panel" style={{ maxWidth: '520px', padding: '1.5rem' }}>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label htmlFor="profile-email" style={{ display: 'block', fontWeight: 600, marginBottom: '0.35rem' }}>
              Email
            </label>
            <input
              id="profile-email"
              type="email"
              value={user?.email || ''}
              disabled
              style={{
                width: '100%',
                padding: '0.6rem 0.75rem',
                borderRadius: '8px',
                border: '1px solid #d1d5db',
                background: '#f3f4f6',
                color: '#6b7280',
              }}
            />
          </div>

          <div>
            <label htmlFor="profile-username" style={{ display: 'block', fontWeight: 600, marginBottom: '0.35rem' }}>
              Username
            </label>
            <input
              id="profile-username"
              type="text"
              placeholder="Choose a display name"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              maxLength={50}
              style={{ width: '100%', padding: '0.6rem 0.75rem', borderRadius: '8px', border: '1px solid #d1d5db' }}
            />
          </div>

          {message && (
            <p style={{ color: '#059669', fontWeight: 500, margin: 0 }}>{message}</p>
          )}

          {error && (
            <p style={{ color: '#dc2626', fontWeight: 500, margin: 0 }}>{error}</p>
          )}

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginTop: '0.5rem' }}>
            <button type="submit" className="primary-btn" disabled={saving}>
              {saving ? 'Saving...' : 'Save Username'}
            </button>
            <button
              type="button"
              onClick={onLogout}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.6rem 1rem',
                borderRadius: '8px',
                border: '1px solid #fecaca',
                background: '#fef2f2',
                color: '#dc2626',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <LogOut size={16}/> Log out
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function HelpSupportPage() {
  const [pets, setPets] = useState([])
  const [selectedPetId, setSelectedPetId] = useState('')
  const [summaryData, setSummaryData] = useState(null)
  const [loadingPets, setLoadingPets] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const loadPets = async () => {
      try {
        const res = await api.get('/pets/')
        setPets(res.data)
        if (res.data.length > 0) setSelectedPetId(String(res.data[0].id))
      } catch (err) {
        console.error('Error loading pets:', err)
        setError('Could not load pets. Please check your backend connection.')
      } finally {
        setLoadingPets(false)
      }
    }
    loadPets()
  }, [])

  const handleGenerate = async () => {
    if (!selectedPetId) return
    setGenerating(true)
    setError(null)
    setSummaryData(null)

    try {
      const res = await api.post(`/ai/pets/${selectedPetId}/summary`)
      setSummaryData(res.data)
    } catch (err) {
      console.error('Error generating AI summary:', err)
      setError(err.response?.data?.detail || 'Failed to generate AI care summary.')
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="page-content">
      <section className="welcome-row">
        <div>
          <div className="eyebrow">AI CARE ASSISTANT</div>
          <h1>Help &amp; support</h1>
          <p>Select a pet to generate an instant AI care summary from their health records.</p>
        </div>
      </section>

      <div className="panel" style={{ maxWidth: '640px', padding: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <select
            value={selectedPetId}
            onChange={(e) => setSelectedPetId(e.target.value)}
            disabled={loadingPets || pets.length === 0 || generating}
            style={{
              flex: 1,
              minWidth: '180px',
              padding: '0.6rem 0.75rem',
              borderRadius: '8px',
              border: '1px solid #d1d5db',
              background: '#fff',
              fontSize: '0.95rem',
            }}
          >
            {loadingPets && <option>Loading pets...</option>}
            {!loadingPets && pets.length === 0 && <option>No pets found</option>}
            {pets.map((pet) => (
              <option key={pet.id} value={pet.id}>
                {pet.name} {pet.species ? `(${pet.species})` : ''}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="primary-btn"
            onClick={handleGenerate}
            disabled={!selectedPetId || generating}
          >
            {generating ? 'Generating...' : 'Generate Care Summary'}
          </button>
        </div>

        {error && (
          <p style={{ color: '#dc2626', fontWeight: 500, marginTop: '1rem', marginBottom: 0 }}>
            {error}
          </p>
        )}

        {summaryData && (
          <div
            style={{
              marginTop: '1.5rem',
              padding: '1.25rem',
              borderRadius: '12px',
              background: '#f0fdf4',
              border: '1px solid #bbf7d0',
            }}
          >
            <h3 style={{ margin: '0 0 0.5rem', fontSize: '1rem', color: '#14532d' }}>
              AI Care Summary
            </h3>
            {(summaryData.summary || summaryData.overview) && (
              <p style={{ margin: '0 0 0.75rem', lineHeight: 1.6, color: '#1f2937' }}>
                {summaryData.summary || summaryData.overview}
              </p>
            )}

            {Object.entries(summaryData)
              .filter(([key]) => !['summary', 'overview'].includes(key))
              .map(([key, value]) => (
                <div key={key} style={{ marginTop: '0.6rem', fontSize: '0.9rem', color: '#374151' }}>
                  <strong style={{ textTransform: 'capitalize' }}>
                    {key.replaceAll('_', ' ')}:
                  </strong>{' '}
                  {Array.isArray(value) ? (
                    <ul style={{ margin: '0.25rem 0 0 1.25rem', padding: 0 }}>
                      {value.map((item, i) => (
                        <li key={i}>{typeof item === 'string' ? item : JSON.stringify(item)}</li>
                      ))}
                    </ul>
                  ) : (
                    <span>{String(value)}</span>
                  )}
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  )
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
  const [token, setToken] = useState(() => localStorage.getItem('access_token'))
  const [user, setUser] = useState(null)
  const [active, setActive] = useState('Overview')
  const [menuOpen, setMenuOpen] = useState(false)
  const [editingPet, setEditingPet] = useState(null)
  const [reminderCount, setReminderCount] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    setToken(null)
    setUser(null)
    setActive('Overview')
    setSearchQuery('')
  }

  useEffect(() => {
    if (!token) return
    api
      .get('/auth/me')
      .then((res) => setUser(res.data))
      .catch((err) => {
        console.error('Error fetching user profile:', err)
        if (err.response?.status === 401) handleLogout()
      })
  }, [token])

  const refreshReminderCount = async () => {
    try {
      const res = await getVaccinations()
      const count = res.data.filter((v) => v.next_due_date).length
      setReminderCount(count)
    } catch (err) {
      console.error('Error loading reminder count:', err)
    }
  }

  useEffect(() => {
    if (token) {
      refreshReminderCount()
    }
  }, [active, token])

  const handleEditPet = (pet) => {
    setEditingPet(pet)
    setActive('My pets')
  }

  if (!token) {
    return <AuthPage onAuthSuccess={setToken} />
  }

  return <div className="app-shell">
    {menuOpen && <button className="scrim" onClick={() => setMenuOpen(false)} aria-label="Close navigation"/>}

    <Sidebar
      active={active}
      setActive={(page) => {
        if (page !== 'My pets') setEditingPet(null)
        setActive(page)
      }}
      open={menuOpen}
      close={() => setMenuOpen(false)}
      reminderCount={reminderCount}
      onLogout={handleLogout}
      user={user}
    />

    <main className="main-area">
      <Header
        active={active}
        setActive={setActive}
        setMenuOpen={setMenuOpen}
        user={user}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />
      {active === 'Overview'
        ? <Dashboard
            setActive={setActive}
            onEdit={handleEditPet}
            user={user}
            searchQuery={searchQuery}
            clearSearch={() => setSearchQuery('')}
          />
        : active === 'My pets'
          ? <AddPetForm setActive={setActive} editingPet={editingPet} clearEditing={() => setEditingPet(null)}/>
          : active === 'Vaccinations'
            ? <Vaccinations />
            : active === 'Reminders'
              ? <Reminders />
              : active === 'Appointments'
                ? <Appointments />
                : active === 'Settings'
                  ? <SettingsPage user={user} onUserUpdated={setUser} onLogout={handleLogout} />
                  : active === 'Help & support'
                    ? <HelpSupportPage />
                    : <Placeholder active={active}/>
      }
    </main>
  </div>
}