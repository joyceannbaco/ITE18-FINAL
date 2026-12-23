// Opens a portal with a full page load. Each portal ships its own global stylesheet,
// so a fresh load keeps the CSS of one portal from leaking into another.
export const usePortalNavigation = () => {
  const { path } = usePawcare()
  return {
    openPortal: (key) => navigateTo(path(PORTALS[key].path) + '?portal-session=1', { external: true }),
    goToLogin: () => navigateTo(path('/'), { external: true, replace: true }),
  }
}
