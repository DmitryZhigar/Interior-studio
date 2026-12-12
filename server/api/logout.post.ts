export default defineEventHandler((event) => {
  clearAdminCookie(event)

  return {
    success: true
  }
})
