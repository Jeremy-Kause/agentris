import PageHeader from '@/components/common/PageHeader'
import PageLayout from '@/components/layout/PageLayout'
import Emphasis from '@/components/panduan/Emphasis'
import GuideExamples from '@/Presentation/Panduan/components/GuideExamples'
import GuideSection from '@/Presentation/Panduan/components/GuideSection'
import { usePanduanPage } from '../hooks/usePanduanPage'
import { TROUBLESHOOTING } from '../utils/guideContent'
import { TROUBLESHOOTING_SECTION } from '../utils/panduanPageConfig'

function PanduanPage() {
  const { sections } = usePanduanPage()

  return (
    <PageLayout>
      <PageHeader title="Panduan">
        <p className="text-sm text-muted-foreground sm:text-base">
          Cara singkat memakai Agentris. Ketuk topik untuk melihat langkah-langkahnya.
        </p>
      </PageHeader>

      <div className="flex flex-col gap-3">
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
    </PageLayout>
  )
}

export default PanduanPage
