// In-memory "database" for the mock API. It is seeded from server/data/seed.json
// and resets whenever the server restarts, which is perfect for demos and tests.
import seed from '../data/seed.json'

const db = structuredClone(seed)

// resource name (URL) -> primary key field
export const RESOURCE_KEYS = {
  owners: 'owner_id', veterinarians: 'veterinarian_id', pets: 'pet_id',
  appointments: 'appointment_id', 'medical-records': 'record_id',
  prescriptions: 'prescription_id', 'prescription-details': 'detail_id',
  medicines: 'medicine_id', payments: 'payment_id', species: 'species_id',
  breeds: 'breed_id', specialties: 'specialty_id', statuses: 'status_id',
  'payment-methods': 'method_id', 'payment-statuses': 'payment_status_id',
  vacinations: 'vaccination_id',
}

export const useDb = () => db
export const newId = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
