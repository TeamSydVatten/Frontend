import PageMeta from '@/components/TailAdminComponents/common/PageMeta'
import { useState } from 'react'
import KpiSelector from '@/components/sydvatten/analysis/KpiSelector'
import AnalysisChart from '@/components/sydvatten/analysis/AnalysisChart'
import HistoryCards from '@/components/sydvatten/analysis/HistoryCards'
import { defaultAnalysisSelection } from '@/components/sydvatten/analysis/kpiOptions'
import type { AnalysisSelection } from '@/types/analysis'
import PageBreadcrumb from '@/components/TailAdminComponents/common/PageBreadCrumb'

const Analysvy = () => {
  // Valen ligger här så att diagrammet (issue #11) kan använda samma state
  const [selection, setSelection] = useState<AnalysisSelection>(defaultAnalysisSelection)

  return (
    <div className='grid grid-cols-1 gap-4'>
        <PageMeta title="Analys | Sydvatten" description="Kombineringsvy för KPIer" />
    <PageBreadcrumb pageTitle='Analysvy'/>
    <KpiSelector value={selection} onChange={setSelection} />
    <AnalysisChart selection={selection} />
    <HistoryCards selection={selection} />
    </div>
    
  )
}

export default Analysvy