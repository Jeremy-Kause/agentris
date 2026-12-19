import Emphasis from '@/components/panduan/Emphasis'
import GuideExamples from '@/Presentation/Panduan/components/GuideExamples'
import GuideSection from '@/Presentation/Panduan/components/GuideSection'
import { usePanduanPage } from '../hooks/usePanduanPage'
import { TROUBLESHOOTING } from '../utils/guideContent'
import { TROUBLESHOOTING_SECTION } from '../utils/panduanPageConfig'

// Isi tab Panduan di halaman Akun.
function PanduanContent() {
  const { sections } = usePanduanPage()

  return (
    <div className="flex max-w-4xl flex-col gap-3">
      {sections.map((section, index) => (
        <GuideSection key={section.id} section={section} defaultOpen={index === 0}>
          {section.withExamples && <GuideExamples />}
        </GuideSection>
      ))}

      <GuideSection section={TROUBLESHOOTING_SECTION}>
        <dl className="space-y-4">
          {TROUBLESHOOTING.map(({ problem, solution }) => (
            <div key={problem}>
              <dt className="text-base font-semibold text-foreground">{problem}</dt>
              <dd className="mt-0.5 text-base leading-relaxed text-muted-foreground">
                <Emphasis text={solution} />
              </dd>
            </div>
          ))}
        </dl>
      </GuideSection>
    </div>
  )
}

export default PanduanContent
