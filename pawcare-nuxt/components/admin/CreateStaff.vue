<template>
  <AdminPageHeading title="Create staff account" subtitle="Create an account for a Doctor, Front Desk, or Pharmacist team member.">
    <button class="btn outline" @click="admin.closeCreate()">← Back to {{ admin.createOrigin === 'dashboard' ? 'Dashboard' : 'Users & roles' }}</button>
  </AdminPageHeading>
  <p v-if="admin.specialtiesError" class="admin-notice error">{{ admin.specialtiesError }}</p>
  <section class="card admin-card admin-create-page-card">
    <form id="createUserForm" class="admin-create-form" @submit.prevent="submit">
      <label>First name<input v-model="form.first_name" class="input" name="first_name" maxlength="50" autocomplete="given-name" required></label>
      <label>Last name<input v-model="form.last_name" class="input" name="last_name" maxlength="50" autocomplete="family-name" required></label>
      <label>Email<input v-model="form.email" class="input" name="email" type="email" maxlength="100" autocomplete="off" required></label>
      <label>Phone number <span>(optional)</span><input v-model="form.phone_number" class="input" name="phone_number" type="tel" maxlength="20" autocomplete="tel"></label>
      <label>Temporary password<input v-model="form.password" class="input" name="password" type="password" minlength="8" autocomplete="new-password" required></label>
      <label>Staff role
        <select id="staffRole" v-model="form.role" class="input" name="role" required>
          <option value="Veterinarian">Doctor</option><option value="Receptionist">Front Desk</option><option value="Pharmacist">Pharmacist</option>
        </select>
      </label>
      <div class="doctor-only-fields" :hidden="!isDoctor">
        <label>Specialty
          <select id="staffSpecialty" v-model="form.specialty_id" class="input" name="specialty_id" :required="isDoctor">
            <option value="">Choose a specialty</option>
            <option v-for="item in admin.specialties" :key="item.specialty_id || item.id" :value="item.specialty_id || item.id">{{ item.name || item.specialty_name || item.title || 'Specialty' }}</option>
          </select>
        </label>
      </div>
      <div class="admin-form-actions">
        <button class="btn outline" type="button" @click="admin.closeCreate()">Cancel</button>
        <button class="btn primary" type="submit" :disabled="busy">Create staff account</button>
      </div>
    </form>
  </section>
</template>

<script setup>
const admin = useAdminStore()
const blank = () => ({ first_name: '', last_name: '', email: '', phone_number: '', password: '', role: 'Veterinarian', specialty_id: '' })
const form = reactive(blank())
const busy = ref(false)
const isDoctor = computed(() => form.role === 'Veterinarian') // only doctors need a specialty

async function submit() {
  busy.value = true
  try {
    await admin.createStaff(form)
    Object.assign(form, blank())
  } catch (error) {
    admin.setNotice(error.message || 'Could not create the staff account.', 'error')
  } finally {
    busy.value = false
  }
}
</script>
