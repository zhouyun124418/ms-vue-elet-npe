import { MsRouter } from 'ms-vue-elet'

// 默认路由地址
const plugRoutes = [
  {
    path: '/',
    redirect: '/login'
  }
]

// 一个菜单对应一个父级路由
// 一个父级路由下面不允许存在多级children
// noRequireAuth：表示不需要进行登录验证，也不需要进行菜单权限验证
// menuRoute：表示需要进行登录验证，也需要进行菜单权限验证，但是路由切换不会再次校验登录信息
// noMenuRoute：表示需要进行登录验证，但不需要进行菜单权限验证，路由切换会再次校验登录信息
// 无：表示不需要进行登录验证，也不需要进行菜单权限验证，也表示该页面不能直接打开，需要通过路由跳转
// ifShowMenu：是否显示菜单
// jumpValidate: 是否支持默认跳转，有些路由不是菜单，只是页面页面，所以在后端菜单管理里面没有,设置为true，则跳过权限校验
const views = plugRoutes.concat([
  {
    path: '/login',
    name: 'MsLogin',
    component: () => import(/* webpackChunkName: "login" */ '../views/login/Index.vue'),
    meta: { noRequireAuth: true }
  },
  {
    path: '/head',
    name: 'HeadIndex',
    component: () => import(/* webpackChunkName: "head" */ '../views/head/Index.vue'),
    meta: { noMenuRoute: true }
  },
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/home',
        name: 'HomeIndex',
        component: () => import(/* webpackChunkName: "home" */ '../views/home/Index.vue'),
        meta: { noMenuRoute: true }
      }
    ]
  },
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/menu',
        name: 'MenuIndex',
        component: () => import(/* webpackChunkName: "menu" */ '../views/layout/menu/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/role',
        name: 'RoleIndex',
        component: () => import(/* webpackChunkName: "role" */ '../views/layout/role/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/code',
        name: 'CodeIndex',
        component: () => import(/* webpackChunkName: "code" */ '../views/layout/code/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/release',
        name: 'Release',
        component: () => import(/* webpackChunkName: "code" */ '../views/layout/release/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/promotion',
        name: 'Promotion',
        component: () => import(/* webpackChunkName: "code" */ '../views/layout/promotion/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/parameter',
        name: 'ParameterIndex',
        component: () => import(/* webpackChunkName: "parameter" */ '../views/layout/parameter/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/out',
        name: 'OutIndex',
        component: () => import(/* webpackChunkName: "OutIndex" */ '../views/layout/out/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/notice',
        name: 'NoticeIndex',
        component: () => import(/* webpackChunkName: "OutIndex" */ '../views/layout/notice/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/noticerelease',
        name: 'NoticeReleaseIndex',
        component: () => import(/* webpackChunkName: "OutIndex" */ '../views/layout/noticerelease/Index.vue'),
        meta: { menuRoute: true }
      }
    ]
  },
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/register',
        name: 'RegisterIndex',
        component: () => import(/* webpackChunkName: "register" */ '../views/medical/register/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/registrationManagement',
        name: 'RegistrationManagementIndex',
        component: () => import(/* webpackChunkName: "registrationManagement" */ '../views/medical/registration/management/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/reservation',
        name: 'ReservationIndex',
        component: () => import(/* webpackChunkName: "reservation" */ '../views/medical/reservation/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/delay',
        name: 'MedicalDelayIndex',
        component: () => import(/* webpackChunkName: "delay" */ '../views/medical/delay/Index.vue'),
        meta: { menuRoute: true }
      }
    ]
  },
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/inquiry',
        name: 'InquiryIndex',
        component: () => import(/* webpackChunkName: "inquiry" */ '../views/inquiry/Index.vue'),
        meta: { menuRoute: true }
      }
    ]
  },
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/publicInquiry',
        name: 'PublicInquiryIndex',
        component: () => import(/* webpackChunkName: "publicInquiry" */ '../views/public/inquiry/Index.vue'),
        meta: { menuRoute: true }
      }
    ]
  },
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/sampling',
        name: 'SamplingIndex',
        component: () => import(/* webpackChunkName: "sampling" */ '../views/dept_exam/sampling/Index.vue'),
        meta: { menuRoute: true }
      }
    ]
  },
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/normalResult',
        name: 'NormalResultIndex',
        component: () => import(/* webpackChunkName: "normalResult" */ '../views/dept_exam/normal_result/Index.vue'),
        meta: { menuRoute: true }
      }
    ]
  },
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/graphicResult',
        name: 'GraphicResultIndex',
        component: () => import(/* webpackChunkName: "graphicResult" */ '../views/dept_exam/graphic_result/Index.vue'),
        meta: { menuRoute: true }
      }
    ]
  },
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/electroAudiometer',
        name: 'ElectroAudiometerIndex',
        component: () => import(/* webpackChunkName: "electroAudiometer" */ '../views/dept_exam/electro_audiometer/Index.vue'),
        meta: { menuRoute: true }
      }
    ]
  },
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/retrieveForm',
        name: 'RetrieveFormIndex',
        component: () => import(/* webpackChunkName: "retrieveForm" */ '../views/dept_exam/retrieve_form/Index.vue'),
        meta: { menuRoute: true }
      }
    ]
  },
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/reviewBatch',
        name: 'ReviewBatchIndex',
        component: () => import(/* webpackChunkName: "reviewBatch" */ '../views/dept_exam/batch/Index.vue'),
        meta: { menuRoute: true }
      }
    ]
  },
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/questionnaireFill',
        name: 'QuestionnaireFill',
        component: () => import(/* webpackChunkName: "questionnaireFill" */ '../views/dept_exam/questionnaire_fill/Index.vue'),
        meta: { menuRoute: true }
      }
    ]
  },
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/financeCharges',
        name: 'FinanceChargesIndex',
        component: () => import(/* webpackChunkName: "financeCharges" */ '../views/finance/charges/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/storeDetailInquiry',
        name: 'StoreDetailInquiry',
        component: () => import(/* webpackChunkName: "storeDetailInquiry" */ '../views/storeDetailInquiry/Index.vue'),
        meta: { menuRoute: true }
      }
    ]
  },
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/storedValueManagement',
        name: 'StoredValueManagement',
        component: () => import(/* webpackChunkName: "storedValueManagement" */ '../views/storedValueManagement/Index.vue'),
        meta: { menuRoute: true }
      }
    ]
  },
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/reviewBranch',
        name: 'ReviewBranchIndex',
        component: () => import(/* webpackChunkName: "reviewBranch" */ '../views/review/branch/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/reviewElectric',
        name: 'ReviewElectricIndex',
        component: () => import(/* webpackChunkName: "reviewElectric" */ '../views/review/electric/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/reviewGraphic',
        name: 'ReviewGraphicIndex',
        component: () => import(/* webpackChunkName: "reviewGraphic" */ '../views/review/graphic/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/reviewDepart',
        name: 'ReviewDepartIndex',
        component: () => import(/* webpackChunkName: "reviewDepart" */ '../views/review/depart/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/reviewRead',
        name: 'ReviewReadIndex',
        component: () => import(/* webpackChunkName: "reviewRead" */ '../views/review/read/Index.vue'),
        meta: { menuRoute: true }
      }
    ]
  },
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/noticeManagement',
        name: 'NoticeManagementIndex',
        component: () => import(/* webpackChunkName: "noticeManagement" */ '../views/notice/management/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/noticeManagementDetail',
        name: 'NoticeManagementDetailIndex',
        component: () => import(/* webpackChunkName: "noticeManagementDetail" */ '../views/notice/management/detail/Index.vue'),
        meta: { noRequireAuth: true }
      }
    ]
  },
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/creditManagement',
        name: 'CreditManagementIndex',
        component: () => import(/* webpackChunkName: "creditManagement" */ '../views/credit/management/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/auditManagement',
        name: 'AuditManagementIndex',
        component: () => import(/* webpackChunkName: "auditManagement" */ '../views/audit/management/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/instrumentManagement',
        name: 'InstrumentManagementIndex',
        component: () => import(/* webpackChunkName: "instrumentManagement" */ '../views/instrument/management/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/paragraphManagement',
        name: 'ParagraphManagementIndex',
        component: () => import(/* webpackChunkName: "paragraphManagement" */ '../views/paragraph/management/Index.vue'),
        meta: { menuRoute: true }
      }
    ]
  },

  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/inspectionOccu',
        name: 'InspectionOccuIndex',
        component: () => import(/* webpackChunkName: "inspectionOccu" */ '../views/inspection/occu/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/inspectionWelfare',
        name: 'InspectionWelfareIndex',
        component: () => import(/* webpackChunkName: "inspectionWelfare" */ '../views/inspection/welfare/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/inspectionPublic',
        name: 'InspectionPublicIndex',
        component: () => import(/* webpackChunkName: "inspectionPublic" */ '../views/inspection/public/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/inspectionHire',
        name: 'InspectionHireIndex',
        component: () => import(/* webpackChunkName: "inspectionHire" */ '../views/inspection/hire/Index.vue'),
        meta: { menuRoute: true }
      },
      //初审
      {
        path: '/inspectionOccuFirstReview',
        name: 'InspectionOccuFirstReviewIndex',
        component: () => import(/* webpackChunkName: "inspectionOccuFirstReview" */ '../views/inspection/review/firstoccu/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/inspectionOccuReview',
        name: 'InspectionOccuReviewIndex',
        component: () => import(/* webpackChunkName: "inspectionReview" */ '../views/inspection/review/occu/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/inspectionWelfareReview',
        name: 'InspectionWelfareReviewIndex',
        component: () => import(/* webpackChunkName: "inspectionReview" */ '../views/inspection/review/welfare/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/inspectionPublicReview',
        name: 'InspectionPublicReviewIndex',
        component: () => import(/* webpackChunkName: "inspectionPublicReview" */ '../views/inspection/review/public/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/inspectionLacuna',
        name: 'InspectionLacunaIndex',
        component: () => import(/* webpackChunkName: "inspectionReview" */ '../views/inspection/lacuna/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/inspectionAllocation',
        name: 'InspectionAllocationIndex',
        component: () => import(/* webpackChunkName: "inspectionAllocation" */ '../views/inspection/allocation/Index.vue'),
        meta: { menuRoute: true }
      }
    ]
  },
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/basicMaintenance',
        name: 'BasicMaintenanceIndex',
        component: () => import(/* webpackChunkName: "basicMaintenance" */ '../views/basic/maintenance/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/basicMaininspection',
        name: 'BasicMaininspection',
        component: () => import(/* webpackChunkName: "basicMaininspection" */ '../views/basic/maininspection/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/basicInterfacestandard',
        name: 'basicInterfacestandard',
        component: () => import(/* webpackChunkName: "basicInterfacestandard" */ '../views/basic/interfacestandard/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/basicPerson',
        name: 'BasicPersonIndex',
        component: () => import(/* webpackChunkName: "basicPerson" */ '../views/basic/person/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/basicDept',
        name: 'BasicDeptIndex',
        component: () => import(/* webpackChunkName: "basicDept" */ '../views/basic/dept/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/basicOrgan',
        name: 'BasicOrganIndex',
        component: () => import(/* webpackChunkName: "basicOrgan" */ '../views/basic/organ/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/basicCharge',
        name: 'BasicChargeIndex',
        component: () => import(/* webpackChunkName: "basicCharge" */ '../views/basic/charge/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/basicBarcode',
        name: 'BasicBarcodeIndex',
        component: () => import(/* webpackChunkName: "basicBarcode" */ '../views/basic/barcode/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/portfolio',
        name: 'PortfolioIndex',
        component: () => import(/* webpackChunkName: "portfolio" */ '../views/portfolio/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/package',
        name: 'PackageIndex',
        component: () => import(/* webpackChunkName: "package" */ '../views/package/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/packageBatch',
        name: 'PackageBatch',
        component: () => import(/* webpackChunkName: "PackageBatch" */ '../views/package/packageBatch/Index.vue'),
        meta: { menuRoute: true, jumpValidate: true }
      },
      {
        path: '/basicConclusion',
        name: 'BasicConclusionIndex',
        component: () => import(/* webpackChunkName: "basicConclusion" */ '../views/basic/conclusion/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/basicElectric',
        name: 'BasicElectricIndex',
        component: () => import(/* webpackChunkName: "basicElectric" */ '../views/basic/electric/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/basicQuali',
        name: 'BasicQualiIndex',
        component: () => import(/* webpackChunkName: "basicQuali" */ '../views/basic/quali/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/basicInspectionAdvice',
        name: 'BasicInspectionAdviceIndex',
        component: () => import(/* webpackChunkName: "basicInspectionAdvice" */ '../views/basic/inspection/advice/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/basicUnit',
        name: 'BasicUnitIndex',
        component: () => import(/* webpackChunkName: "basicUnit" */ '../views/basic/unit/Index.vue'),
        meta: { menuRoute: true }
      },

      {
        path: '/basicDisease',
        name: 'BasiceDiseaseIndex',
        component: () => import(/* webpackChunkName: "basicDisease" */ '../views/basic/disease/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/basicInstrument',
        name: 'BasicInstrumentIndex',
        component: () => import(/* webpackChunkName: "basicInstrument" */ '../views/basic/instrument/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/basicDiagnosticCriteria',
        name: 'BasicDiagnosticCriteria',
        component: () => import(/* webpackChunkName: "basicDiagnosticCriteria" */ '../views/basic/diagnosticcriteria/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/basicOccupationalMaintenance',
        name: 'BasicOccupationalMaintenance',
        component: () => import(/* webpackChunkName: "basicOccupationalMaintenance" */ '../views/basic/occupational/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/basicCodingRules',
        name: 'BasicCodingRules',
        component: () => import(/* webpackChunkName: "BasicCodingRules" */ '../views/basic/codingrules/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/basicPrintModelSet',
        name: 'BasicPrintModelSet',
        component: () => import(/* webpackChunkName: "BasicPrintModelSet" */ '../views/basic/printmodel/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/basicTag',
        name: 'BasicTag',
        component: () => import(/* webpackChunkName: "BasicTag" */ '../views/basic/tag/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/basicDecorate',
        name: 'BasicDecorate',
        component: () => import(/* webpackChunkName: "basicDecorate" */ '../views/basic/decorate/Index.vue'),
        meta: { menuRoute: true, ifShowMenu: true }
      },
      {
        path: '/activeMonitoring',
        name: 'ActiveMonitoring',
        component: () => import(/* webpackChunkName: "basicDecorate" */ '../views/basic/activemonitoring/Index.vue'),
        meta: { menuRoute: true, ifShowMenu: true }
      },
      {
        path: '/selfMachine',
        name: 'SelfMachine',
        component: () => import(/* webpackChunkName: "selfMachine" */ '../views/basic/selfMachine/Index.vue'),
        meta: { menuRoute: true, ifShowMenu: true }
      },
      {
        path: '/basicMessNotice',
        name: 'BasicMessNotice',
        component: () => import(/* webpackChunkName: "BasicMessNotice" */ '../views/basic/basicmessnotice/Index.vue'),
        meta: { menuRoute: true, ifShowMenu: true }
      },
      {
        path: '/noticeInspection',
        name: 'NoticeInspection',
        component: () => import(/* webpackChunkName: "selfMachine" */ '../views/basic/noticeinspection/Index.vue'),
        meta: { menuRoute: true, ifShowMenu: true }
      },
      {
        path: '/oldDataMove',
        name: 'OldDataMove',
        component: () => import(/* webpackChunkName: "selfMachine" */ '../views/basic/oldDataMove/Index.vue'),
        meta: { menuRoute: true, ifShowMenu: true }
      },
      {
        path: '/basicQuestionnaire',
        name: 'BasicQuestionnaire',
        component: () => import(/* webpackChunkName: "BasicQuestionnaire" */ '../views/basic/basicQuestionnaire/Index.vue'),
        meta: { menuRoute: true, ifShowMenu: true }
      },
      {
        path: '/basicQuestionRules',
        name: 'BasicQuestionRules',
        component: () => import(/* webpackChunkName: "BasicQuestionRules" */ '../views/basic/basicQuestionRules/Index.vue'),
        meta: { menuRoute: true, ifShowMenu: true }
      },
      {
        path: '/basicPecards',
        name: 'BasicPecards',
        component: () => import(/* webpackChunkName: "BasicPecards" */ '../views/basic/pecards/Index.vue'),
        meta: { menuRoute: true, ifShowMenu: true }
      },
      {
        path: '/basicPecardsExpense',
        name: 'BasicPecardsExpense',
        component: () => import(/* webpackChunkName: "BasicPecardsExpense" */ '../views/basic/pecardsExpense/Index.vue'),
        meta: { menuRoute: true, ifShowMenu: true }
      },
      {
        path: '/publicRule',
        name: 'PublicRule',
        component: () => import(/* webpackChunkName: "publicRule" */ '../views/basic/publicRule/Index.vue'),
        meta: { menuRoute: true, ifShowMenu: true }
      }
    ]
  },
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/statisRecheck',
        name: 'StatisRecheckIndex',
        component: () => import(/* webpackChunkName: "StatisRecheckIndex" */ '../views/statis/recheck/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/statisBusiness',
        name: 'StatisBusinessIndex',
        component: () => import(/* webpackChunkName: "StatisBusinessIndex" */ '../views/statis/business/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/statisFinance',
        name: 'StatisFinanceIndex',
        component: () => import(/* webpackChunkName: "StatisFinanceIndex" */ '../views/statis/finance/Index.vue'),
        meta: { menuRoute: true }
      },

      {
        path: '/statisWorkload',
        name: 'StatisWorkloadIndex',
        component: () => import(/* webpackChunkName: "StatisWorkloadIndex" */ '../views/statis/workload/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/statisProfession',
        name: 'StatisProfessionIndex',
        component: () => import(/* webpackChunkName: "StatisProfessionIndex" */ '../views/statis/profession/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/statisLog',
        name: 'StatisLogIndex',
        component: () => import(/* webpackChunkName: "StatisLogIndex" */ '../views/statis/log/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/statisCondition',
        name: 'StaticConditionIndex',
        component: () => import(/* webpackChunkName: "StaticConditionIndex" */ '../views/statis/condition/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/statisExport',
        name: 'StaticExportIndex',
        component: () => import(/* webpackChunkName: "StaticExportIndex" */ '../views/statis/export/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/statisCharge',
        name: 'StaticChargeIndex',
        component: () => import(/* webpackChunkName: "StaticChargeIndex" */ '../views/statis/charge/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/statisBreaks',
        name: 'StaticBreaksIndex',
        component: () => import(/* webpackChunkName: "StaticBreaksIndex" */ '../views/statis/breaks/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/statisDoctors',
        name: 'StatisDoctorsIndex',
        component: () => import(/* webpackChunkName: "StatisDoctorsIndex" */ '../views/statis/doctors/Index.vue'),
        meta: { menuRoute: true }
      },
      //企业毒害健康统计
      {
        path: '/statisPoison',
        name: 'StatisPoison',
        component: () => import(/* webpackChunkName: "StatisPoison" */ '../views/statis/statisPoison/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/statisMedical',
        name: 'StatisMedicalIndex',
        component: () => import(/* webpackChunkName: "StatisMedicalIndex" */ '../views/statis/medical/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/statisDepartment',
        name: 'StatisDepartmentIndex',
        component: () => import(/* webpackChunkName: "StatisDepartmentIndex" */ '../views/statis/department/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/statisSettlement',
        name: 'StatisSettlementIndex',
        component: () => import(/* webpackChunkName: "StatisSettlementIndex" */ '../views/statis/settlement/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/statisAbnormal',
        name: 'StatisAbnormalIndex',
        component: () => import(/* webpackChunkName: "StatisAbnormalIndex" */ '../views/statis/abnormal/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/statisEmployment',
        name: 'StatisEmploymentIndex',
        component: () => import(/* webpackChunkName: "StatisEmploymentIndex" */ '../views/statis/employment/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/statisCompanyQuery',
        name: 'StatisCompanyQuery',
        component: () => import(/* webpackChunkName: "StatisCompanyQuery" */ '../views/statis/company/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/statisDockinglogquery',
        name: 'StatisDockinglogquery',
        component: () => import(/* webpackChunkName: "StatisDockinglogquery" */ '../views/statis/dockinglogquery/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/statisPersonal',
        name: 'StatisersonalIndex',
        component: () => import(/* webpackChunkName: "StatisersonalIndex" */ '../views/filequery/personal/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/statisPersonalDetail',
        name: 'StatisersonalDetailIndex',
        component: () => import(/* webpackChunkName: "StatisersonalDetailIndex" */ '../views/filequery/personal/detail/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/statisPersonalInfo',
        name: 'StatisPersonalInfo',
        component: () => import(/* webpackChunkName: "StatisPersonalInfo" */ '../views/filequery/personal/detail/PersonInfo.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/statisUploadDataProcessing',
        name: 'StatisUploadDataProcessing',
        component: () => import(/* webpackChunkName: "StatisUploadDataProcessing" */ '../views/statis/uploaddataprocessing/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/outExam',
        name: 'OutExamIndex',
        component: () => import(/* webpackChunkName: "OutExamIndex" */ '../views/statis/outexam/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/statisOccuHealth',
        name: 'StatisOccuHealth',
        component: () => import(/* webpackChunkName: "OutExamIndex" */ '../views/statis/occu_health/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/statisPayment',
        name: 'StatisPayment',
        component: () => import(/* webpackChunkName: "OutExamIndex" */ '../views/statis/payment/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/statisSickness',
        name: 'StatisSickness',
        component: () => import(/* webpackChunkName: "OutExamIndex" */ '../views/statis/sickness/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/staticDepartSet',
        name: 'StaticDepartSet',
        component: () => import(/* webpackChunkName: "StaticDepartSet" */ '../views/statis/staticDepartSet/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/staticAddWork',
        name: 'StaticAddWork',
        component: () => import(/* webpackChunkName: "StaticAddWork" */ '../views/statis/addwork/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/staticOccuCharge',
        name: 'StaticOccuCharge',
        component: () => import(/* webpackChunkName: "StaticOccuCharge" */ '../views/statis/occuCharge/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/staticCirculationForm',
        name: 'StaticCirculationForm',
        component: () => import(/* webpackChunkName: "StaticDepartSet" */ '../views/statis/circulationform/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/staticMajorAbnormalPerson',
        name: 'StaticMajorAbnormalPerson',
        component: () => import(/* webpackChunkName: "StaticMajorAbnormalPerson" */ '../views/statis/majorabnormalperson/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/statisguardiancard',
        name: 'Statisguardiancard',
        component: () => import(/* webpackChunkName: "Statisguardiancard" */ '../views/statis/statisguardiancard/Index.vue'),
        meta: { menuRoute: true }
      }
    ]
  },
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/reportCompile',
        name: 'ReportCompileIndex',
        component: () => import(/* webpackChunkName: "reportCompile" */ '../views/report/compile/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/reportAudit',
        name: 'ReportAuditIndex',
        component: () => import(/* webpackChunkName: "reportAudit" */ '../views/report/audit/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/reportIssuance',
        name: 'ReportIssuanceIndex',
        component: () => import(/* webpackChunkName: "reportIssuance" */ '../views/report/issuance/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/reportPrint',
        name: 'ReportPrintIndex',
        component: () => import(/* webpackChunkName: "reportPrint" */ '../views/report/print/Index.vue'),
        meta: { menuRoute: true }
      }
    ]
  },

  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/managementNotice',
        name: 'ManagementNoticeIndex',
        component: () => import(/* webpackChunkName: "managementNotice" */ '../views/management/notice/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/managementMedical',
        name: 'ManagementMedicalIndex',
        component: () => import(/* webpackChunkName: "managementMedical" */ '../views/management/medical/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/managementBranch',
        name: 'ManagementBranchIndex',
        component: () => import(/* webpackChunkName: "managementBranch" */ '../views/management/branch/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/managementSend',
        name: 'ManagementSendIndex',
        component: () => import(/* webpackChunkName: "managementSend" */ '../views/management/send/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/managementHealth',
        name: 'ManagementHealthIndex',
        component: () => import(/* webpackChunkName: "managementHealth" */ '../views/management/health/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/managementPublish',
        name: 'ManagementPublishIndex',
        component: () => import(/* webpackChunkName: "managementPublish" */ '../views/management/publish/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/managementCareer',
        name: 'ManagementCareerIndex',
        component: () => import(/* webpackChunkName: "managementCareer" */ '../views/management/career/Index.vue'),
        meta: { menuRoute: true }
      }
    ]
  },
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/childrenReport',
        name: 'ChildrenReportIndex',
        component: () => import(/* webpackChunkName: "childrenReport" */ '../views/children/report/Index.vue'),
        meta: { noMenuRoute: true }
      }
    ]
  },
  // 委托协议管理
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/trust',
        name: 'Trust',
        component: () => import(/* webpackChunkName: "trust" */ '../views/layout/trust/Index.vue'),
        meta: { menuRoute: true }
      }
    ]
  },
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/groupReport',
        name: 'GroupReport',
        component: () => import(/* webpackChunkName: "groupReport" */ '../views/groupReport/organization/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/groupReportChild',
        name: 'GroupReportChild',
        component: () => import(/* webpackChunkName: "GroupReportChild" */ '../views/groupReport/organization/child/Index.vue'),
        meta: { menuRoute: true, jumpValidate: true }
      },
      {
        path: '/groupReportExam',
        name: 'GroupReportExam',
        component: () => import(/* webpackChunkName: "GroupReportExam" */ '../views/groupReport/groupReportExam/Index.vue'),
        meta: { menuRoute: true }
      }
    ]
  },
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/summaryReport',
        name: 'SummaryReport',
        component: () => import(/* webpackChunkName: "SummaryReport" */ '../views/summaryreport/compile/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/summaryReportChild',
        name: 'SummaryReportChild',
        component: () => import(/* webpackChunkName: "SummaryReportChild" */ '../views/summaryreport/compile/child/Index.vue'),
        meta: { menuRoute: true, jumpValidate: true }
      },
      {
        path: '/summaryReportExam',
        name: 'SummaryReportExam',
        component: () => import(/* webpackChunkName: "SummaryReportExam" */ '../views/summaryreport/audit/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/summaryReportSign',
        name: 'SummaryReportSign',
        component: () => import(/* webpackChunkName: "SummaryReportSign" */ '../views/summaryreport/issuance/Index.vue'),
        meta: { menuRoute: true }
      },
      {
        path: '/summaryReportPrint',
        name: 'SummaryReportPrint',
        component: () => import(/* webpackChunkName: "SummaryReportPrint" */ '../views/summaryreport/print/Index.vue')
      }
    ]
  },

  // 随访管理
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/postInspectionManagement',
        name: 'PostInspectionManagement',
        component: () => import(/* webpackChunkName: "postInspectionManagement" */ '../views/postInspectionManagement/Index.vue'),
        meta: { menuRoute: true }
      }
    ]
  },
  {
    path: '/',
    component: MsRouter,
    children: [
      {
        path: '/serviceEvaluation',
        name: 'ServiceEvaluation',
        component: () => import(/* webpackChunkName: "serviceEvaluation" */ '../views/serviceEvaluation/Index.vue'),
        meta: { menuRoute: true }
      }
    ]
  }
])

export default views
