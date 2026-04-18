import { describe, expect, it } from 'vitest'
// @ts-expect-error Vitest/Vite raw import is used for a static leak regression check.
import loginScreenSource from '../../apps/admin/src/biz/aut/components/LoginScreen.tsx?raw'

describe('admin login screen', () => {
  it('does_not_expose_sample_credentials_when_rendered_for_local_development', () => {
    expect(loginScreenSource).not.toContain('admin@local.dev')
    expect(loginScreenSource).not.toContain('admin1234')
  })
})
