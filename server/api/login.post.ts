export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const config = useRuntimeConfig()

  const adminLogin = String(process.env.ADMIN_LOGIN || config.adminLogin || '')
  const adminPassword = String(process.env.ADMIN_PASSWORD || config.adminPassword || '')

  if (!adminLogin || !adminPassword) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Admin credentials are not configured'
    })
  }

  const login = typeof body?.login === 'string' ? body.login : ''
  const password = typeof body?.password === 'string' ? body.password : ''

  if (!safeEqualString(login, adminLogin) || !safeEqualString(password, adminPassword)) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Invalid credentials'
    })
  }

  setAdminCookie(event)

  return {
    success: true
  }
})
