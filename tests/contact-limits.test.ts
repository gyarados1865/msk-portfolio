import { expect, it } from 'vitest'
import { contactLimits, validateContact } from '../src/lib/content'

it('limits the length of every contact answer', () => {
  const values = {
    name: 'Test',
    email: 'test@example.com',
    organization: '',
    subject: 'Hello',
    message: 'A long enough message.',
  }
  expect(validateContact(values)).toEqual({})
  for (const [field, limit] of Object.entries(contactLimits))
    expect(
      validateContact({ ...values, [field]: 'a'.repeat(limit + 1) }),
    ).toHaveProperty(field)
})
