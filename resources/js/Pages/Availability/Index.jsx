import { Head, Link, router } from '@inertiajs/react'
import { useState } from 'react'
import './availability.css'

const timeSlots = [
  ['08:30', '10:30'],
  ['10:30', '12:30'],
  ['14:00', '16:00'],
  ['16:00', '18:00'],
]

export default function AvailabilityIndex({ rooms = [], filters = {}, searched = false, errors = {} }) {
  const [date, setDate] = useState(filters.date ?? '')
  const initialSlot = filters.start_time && filters.end_time
    ? `${filters.start_time}-${filters.end_time}`
    : ''
  const [slot, setSlot] = useState(initialSlot)
  const [loading, setLoading] = useState(false)

  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Casablanca',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())

  function search(event) {
    event.preventDefault()
    if (!date || date < today || !slot) return

    const [start_time, end_time] = slot.split('-')
    router.get('/disponibilites', { date, start_time, end_time }, {
      preserveState: true,
      replace: true,
      onStart: () => setLoading(true),
      onFinish: () => setLoading(false),
    })
  }

  function reset() {
    setDate('')
    setSlot('')
    router.get('/disponibilites', {}, { replace: true })
  }

  return (
    <>
      <Head title="Salles disponibles" />
      <main className="availability-page" lang="fr">
        <header className="availability-heading">
          <div>
            <p className="availability-eyebrow">Faculté des Sciences Ben M’Sik</p>
            <h1>Consulter les salles disponibles</h1>
            <p>Choisissez une date et un créneau horaire.</p>
          </div>
        </header>

        <form className="availability-form" onSubmit={search}>
          <label>
            Date
            <input
              type="date"
              min={today}
              value={date}
              disabled={loading}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </label>
          <label>
            Créneau horaire
            <select value={slot} disabled={loading} onChange={(event) => setSlot(event.target.value)} required>
              <option value="">Choisir un créneau</option>
              {timeSlots.map(([start, end]) => (
                <option key={`${start}-${end}`} value={`${start}-${end}`}>{start} – {end}</option>
              ))}
            </select>
          </label>
          <div className="availability-actions">
            <button type="submit" disabled={loading}>{loading ? 'Recherche…' : 'Rechercher'}</button>
            <button type="button" className="secondary" disabled={loading} onClick={reset}>Réinitialiser</button>
          </div>
          {Object.keys(errors).length > 0 && (
            <p className="availability-error" role="alert">
              {Object.values(errors)[0]}
            </p>
          )}
        </form>

        <section className="availability-results" aria-live="polite">
          <h2>Résultats de la recherche</h2>
          {!searched && <p>Lancez une recherche pour afficher les salles.</p>}
          {searched && rooms.length === 0 && <p>Aucune salle disponible pour ce créneau.</p>}
          {searched && rooms.length > 0 && (
            <>
              <p>{rooms.length} {rooms.length === 1 ? 'salle disponible' : 'salles disponibles'}</p>
              <div className="availability-table-wrap">
                <table>
                  <thead><tr><th>Salle</th><th>Capacité</th><th>Équipements</th><th>Localisation</th><th /></tr></thead>
                  <tbody>
                    {rooms.map((room) => (
                      <tr key={room.id}>
                        <th scope="row">{room.name}<small>{room.code}</small></th>
                        <td>{room.capacity} places</td>
                        <td>{room.equipment?.trim() || 'Non renseignés'}</td>
                        <td>{room.building?.trim() || 'Non renseignée'}</td>
                        <td><Link href={`/espaces/${room.id}`}>Voir la salle</Link></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </main>
    </>
  )
}
