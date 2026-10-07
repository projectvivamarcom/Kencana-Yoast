export const useNavbarState = () => {
  const isNavbarVisible = useState<boolean>('navbar_is_visible', () => true)

  return {
    isNavbarVisible
  }
}
