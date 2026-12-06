import type { Company, User } from '@/types/domain'

/**
 * Mock people and companies. All names and contacts are fictional. Emails use example.com.
 * Every mock account signs in with the password in MOCK_PASSWORD.
 */
export const MOCK_PASSWORD = 'Password123!'

const created = '2026-09-01T09:00:00+01:00'

export const seedCompanies: Company[] = [
  {
    id: 'cmp_kola',
    name: 'Kola Foods Ltd',
    cacNumber: 'RC 1482736',
    email: 'marketing@kolafoods.example.com',
    phone: '+234 802 555 0141',
    address: '14 Adeola Odeku Street, Victoria Island, Lagos',
    status: 'active',
    createdAt: created,
  },
  {
    id: 'cmp_brightpath',
    name: 'Brightpath Academy',
    cacNumber: null,
    email: 'admissions@brightpath.example.com',
    phone: '+234 803 555 0192',
    address: '7 Isaac John Street, GRA Ikeja, Lagos',
    status: 'active',
    createdAt: created,
  },
  {
    id: 'cmp_lagoon',
    name: 'Lagoon Fitness',
    cacNumber: 'RC 2093117',
    email: 'hello@lagoonfitness.example.com',
    phone: '+234 809 555 0163',
    address: '22 Admiralty Way, Lekki Phase 1, Lagos',
    status: 'active',
    createdAt: created,
  },
]

function user(partial: Partial<User> & Pick<User, 'id' | 'name' | 'email'>): User {
  return {
    phone: '+234 800 555 0100',
    role: 'customer',
    accountType: 'individual',
    companyId: null,
    companyRole: null,
    emailVerified: true,
    status: 'active',
    createdAt: created,
    ...partial,
  }
}

export const seedUsers: User[] = [
  // Individual customers
  user({
    id: 'usr_adaeze',
    name: 'Adaeze Okafor',
    email: 'adaeze@example.com',
    phone: '+234 806 555 0117',
  }),
  user({
    id: 'usr_seun',
    name: 'Seun Ajayi',
    email: 'seun@example.com',
    phone: '+234 807 555 0128',
  }),
  user({
    id: 'usr_halima',
    name: 'Halima Bello',
    email: 'halima@example.com',
    phone: '+234 810 555 0139',
    emailVerified: false,
  }),
  // Kola Foods: owner, manager, member
  user({
    id: 'usr_tunde',
    name: 'Tunde Bakare',
    email: 'tunde@kolafoods.example.com',
    accountType: 'company',
    companyId: 'cmp_kola',
    companyRole: 'owner',
  }),
  user({
    id: 'usr_ngozi',
    name: 'Ngozi Eze',
    email: 'ngozi@kolafoods.example.com',
    accountType: 'company',
    companyId: 'cmp_kola',
    companyRole: 'manager',
  }),
  user({
    id: 'usr_ibrahim',
    name: 'Ibrahim Musa',
    email: 'ibrahim@kolafoods.example.com',
    accountType: 'company',
    companyId: 'cmp_kola',
    companyRole: 'member',
  }),
  user({
    id: 'usr_bola',
    name: 'Bola Adeniran',
    email: 'bola@brightpath.example.com',
    accountType: 'company',
    companyId: 'cmp_brightpath',
    companyRole: 'owner',
  }),
  user({
    id: 'usr_kemi',
    name: 'Kemi Lawal',
    email: 'kemi@lagoonfitness.example.com',
    accountType: 'company',
    companyId: 'cmp_lagoon',
    companyRole: 'owner',
  }),
  // A suspended customer, to test the sign-in error
  user({ id: 'usr_dayo', name: 'Dayo Fashola', email: 'dayo@example.com', status: 'suspended' }),
  // Buhmol staff
  user({
    id: 'usr_funke',
    name: 'Funke Adeyemi',
    email: 'funke@buhmol.example.com',
    role: 'admin',
    accountType: null,
  }),
  user({
    id: 'usr_chinedu',
    name: 'Chinedu Obi',
    email: 'chinedu@buhmol.example.com',
    role: 'super_admin',
    accountType: null,
  }),
]
