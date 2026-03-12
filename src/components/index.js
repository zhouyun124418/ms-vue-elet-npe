import DropdownIndex from '@/components/layout/action/dropdownbtn.vue'
import ActionIndex from './layout/action/Index.vue'
import ConfigSearchIndex from './layout/config/search/Index.vue'
import QuestionnaireSearch from './layout/dept/questionnairesearch/Index.vue'
import DeptSearchIndex from './layout/dept/search/Index.vue'
import DeptSearchIndex1 from './layout/dept/search1/Index.vue'
import DeptSearchIndex10 from './layout/dept/search10/Index.vue'
import DeptSearchIndex1000 from './layout/dept/search1000/Index.vue'
import DeptSearchIndex12 from './layout/dept/search12/Index.vue'
import DeptSearchIndex13 from './layout/dept/search13/Index.vue'
import DeptSearchIndex14 from './layout/dept/search14/Index.vue'
import DeptSearchIndex15 from './layout/dept/search15/Index.vue'
import DeptSearchIndex16 from './layout/dept/search16/Index.vue'
import DeptSearchIndex17 from './layout/dept/search17/Index.vue'
import DeptSearchIndex19 from './layout/dept/search19/Index.vue'
import DeptSearchIndex2 from './layout/dept/search2/Index.vue'
import DeptSearchIndex3 from './layout/dept/search3/Index.vue'
import DeptSearchIndex4 from './layout/dept/search4/Index.vue'
import DeptSearchIndex5 from './layout/dept/search5/Index.vue'
import DeptSearchIndex6 from './layout/dept/search6/Index.vue'
import DeptSearchIndex7 from './layout/dept/search7/Index.vue'
import DeptSearchIndex9 from './layout/dept/search9/Index.vue'
import DeptSearchIndex999 from './layout/dept/search999/Index.vue'
import Frprint from './layout/frprint/Index.vue'
import Chooseprinter from './layout/frprint/chooseprinter.vue'
import NpeIpc from './layout/ipc/Index.vue'
import NpeFastreport from './layout/ipc/fastreport/Index.vue'
import MainActionBarIndex from './layout/main/action/bar/Index.vue'
import PdfPrintIndex from './layout/pdfprint/Index.vue'
import PdfPrinter from './layout/pdfprint/printer.vue'
import PolinfoIndex from './layout/polinfo/Index.vue'
import PollingIndex from './layout/polling/Index.vue'
import SliderCheck from './layout/slider/check/Index.vue'
import CascaderPlanIndex from './system/cascader/plan/Index.vue'
import DentitionIndex from './system/dentition/Index.vue'
import EmptyIndex from './system/empty/Index.vue'
import EnterpriseIndex from './system/enterprise/Index.vue'
import ExposureIndex from './system/exposure/Index.vue'
import FhcsIndex from './system/fhcs/Index.vue'
import HazardIndex from './system/hazard/Index.vue'
import InstIndex from './system/inst/Index.vue'
import InstrumentConnectIndex from './system/instrument/connect/Index.vue'
import MessagePromptIndex from './system/message/prompt/Index.vue'
import MonitorIndex from './system/monitor/Index.vue'
import NoticeTarget from './system/notice/Index.vue'
import OccudiseIndex from './system/occudise/Index.vue'
import OrganIndex from './system/organ/Index.vue'
import PortfoliosIndex from './system/portfolios/Index.vue'
import RefusalIndex from './system/refusal/Index.vue'
import CompreWorkTypeIndex from './system/register/compreWorkType/Index.vue'
import RegisterPortraitIndex from './system/register/portrait/Index.vue'
import RegisterRecruitIndex from './system/register/recruit/Index.vue'
import TagIndex from './system/register/tag/Index.vue'
import RegisterUnitIndex from './system/register/unit/Index.vue'
import WorkTypeIndex from './system/register/work/type/Index.vue'
import SelectMedicalDateIndex from './system/select/medical/date/Index.vue'
import SelectMedicalPlanIndex from './system/select/medical/plan/Index.vue'
import SelectMedicalTypeIndex from './system/select/medical/type/Index.vue'
import SelectUnitIndex from './system/select/unit/Index.vue'
import SelectWorkStateIndex from './system/select/work/state/Index.vue'
import SicknessIndex from './system/sickness/Index.vue'
import SicknessInputIndex from './system/sickness/input/Index.vue'
import TemplateSelect from './system/templateSelect/Index.vue'
import TwoElectroaudiometryIndex from './system/two/electroaudiometry/Index.vue'
import UnitIndex from './system/unit/Index.vue'
import UnitInputIndex from './system/unit/input/Index.vue'
import WrkstaIndex from './system/wrksta/Index.vue'
import CommonPhrasesIndex from './system/commonphrases/Index.vue'
import UnitTreeIndex from './system/unit/tree/Index.vue'
import ExportCompanyIndex from './system/exportCompany/Index.vue'
import HealthPackageChooseIndex from './system/healthPackageChoose/Index.vue'

const components = [
  MainActionBarIndex,
  MessagePromptIndex,
  SelectWorkStateIndex,
  SelectUnitIndex,
  SelectMedicalTypeIndex,
  SelectMedicalPlanIndex,
  SelectMedicalDateIndex,
  MonitorIndex,
  UnitIndex,
  UnitInputIndex,
  OrganIndex,
  WrkstaIndex,
  HazardIndex,
  SicknessIndex,
  SicknessInputIndex,
  ExposureIndex,
  EmptyIndex,
  TwoElectroaudiometryIndex,
  ActionIndex,
  PollingIndex,
  PolinfoIndex,
  DeptSearchIndex,
  ConfigSearchIndex,
  EnterpriseIndex,
  OccudiseIndex,
  FhcsIndex,
  PdfPrintIndex,
  PdfPrinter,
  Frprint,
  DropdownIndex,
  RegisterUnitIndex,
  RegisterRecruitIndex,
  RegisterPortraitIndex,
  DentitionIndex,
  InstIndex,
  InstrumentConnectIndex,
  CascaderPlanIndex,
  WorkTypeIndex,
  CompreWorkTypeIndex,
  TagIndex,
  Chooseprinter,
  DeptSearchIndex1,
  DeptSearchIndex2,
  DeptSearchIndex3,
  DeptSearchIndex4,
  DeptSearchIndex5,
  DeptSearchIndex6,
  DeptSearchIndex7,
  DeptSearchIndex9,
  DeptSearchIndex10,
  DeptSearchIndex12,
  DeptSearchIndex13,
  DeptSearchIndex14,
  DeptSearchIndex15,
  DeptSearchIndex16,
  DeptSearchIndex17,
  DeptSearchIndex19,
  DeptSearchIndex999,
  DeptSearchIndex1000,
  QuestionnaireSearch,
  SliderCheck,
  RefusalIndex,
  NoticeTarget,
  TemplateSelect,
  PortfoliosIndex,
  NpeIpc,
  NpeFastreport,
  CommonPhrasesIndex,
  UnitTreeIndex,
  ExportCompanyIndex,
  HealthPackageChooseIndex
]

export default {
  install(Vue) {
    components.map(component => {
      Vue.component(component.name, component)
    })
  }
}
