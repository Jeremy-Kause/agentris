import { useAuth } from '@/hooks/useAuth'
import { GUIDE_SECTIONS } from '../utils/guideContent'

export function usePanduanPage() {
  const { user } = useAuth()

  return {
    sections: GUIDE_SECTIONS.filter((section) => !section.ownerOnly || user?.role === 'owner'),
  }
}
