import { CodeEnum } from '@/assets/js/enum.js'

// 预约登记
export default {
  state: {
    // 数据来源：美年系统
    registerIfMeinian: false,
    // 微信扫码登记
    registerWxScanCode: '',
    // 微信扫码登记套餐
    registerWxScanCodeBhksch: null,
    // 接口是否正在请求
    registerIfRequest: false,
    // 1、预约，2、复检，3、今日登
    registerDiff: 0,
    // 原始详情是否有套餐
    registerPackage: false,
    // 是否已主检
    registerIfDgn: false,
    // 体检类型复检是否需要收费
    registerPeTypeCharge: [],
    // 体检类型集合
    registerPeTypeList: [],
    // 是否转岗
    registerIfTransfer: false,
    // 监测类型
    registerMoniType: '',
    // 人员信息
    registerUserInfo: {
      // 性别
      sex: '',
      // 在岗状态
      workState: '',
      // 危害因素集合
      expoHazardsList: []
    },
    // 转岗
    registerTransfer: {
      // 转岗前危害因素集合
      beforeExpoHazardsList: [],
      // 转岗后危害因素集合
      afterExpoHazardsList: []
    },
    // 套餐收费方式
    registerSettMethod: CodeEnum.PAY_AFTER.key,
    // 套餐外收费方式
    registerAddSettMethod: CodeEnum.PAY_PREPAID.key,
    // 套餐集合
    registerBhkschList: [],
    // 项目组合
    registerBhkitmcombi: {
      // 套餐中的项目组合集合
      bhkschList: [],
      // 替换的项目组合集合
      replaceList: [],
      // 套餐中等价项目组合替换的集合
      equList: [],
      // 复检的项目组合集合
      rhkList: [],
      // 危害因素项目组合集合（男、女）
      allHazardsList: [],
      // 展示危害因素中的项目组合集合
      hazardsList: [],
      // 已收费的危害因素中的项目组合集合
      chargeHazardsList: [],
      // 后加的项目组合集合
      afterList: [],
      // 去重之后的业务项目组合集合
      duplicateList: []
    },
    // 收费项目
    registerChgitm: {
      // 套餐中的收费项目集合
      bhkchgList: [],
      // 后加的收费项目集合
      afterList: [],
      // 预约、复检、今日登记详情回显的收费项目（非体检费）
      nonMiffeList: [],
      // 修改原始数据
      originalMiffeList: [],
      // 合并之后的收费项目集合
      duplicateList: []
    },
    registerConditions: {
      // 是否收费
      registerIfSett: false,
      // 是否合成通知单
      registerIfChgdhx: false,
      // 是否单科录入
      registerIfExve: false,
      // 是否前置完成
      registerIfCollection: false
    }
  },
  mutations: {
    // 数据来源：美年系统
    REGISTER_IF_MEINIAN: (state, registerIfMeinian) => {
      state.registerIfMeinian = registerIfMeinian
    },
    // 微信扫码登记
    REGISTER_WX_SCANCODE: (state, registerWxScanCode) => {
      state.registerWxScanCode = registerWxScanCode
    },
    // 微信扫码登记套餐存储
    REGISTER_WX_SCANCODE_BHKSCH: (state, registerWxScanCodeBhksch) => {
      state.registerWxScanCodeBhksch = registerWxScanCodeBhksch
    },
    // 是否请求
    REGISTER_IF_REQUEST: (state, registerIfRequest) => {
      state.registerIfRequest = registerIfRequest
    },
    // 是否复检
    REGISTER_DIFF: (state, registerDiff) => {
      state.registerDiff = registerDiff
    },
    // 详情是否有套餐
    REGISTER_PACKAGE: (state, registerPackage) => {
      state.registerPackage = registerPackage
    },
    // 是否已主检
    REGISTER_IF_DGN: (state, registerIfDgn) => {
      state.registerIfDgn = registerIfDgn
    },
    // 体检类型复检是否需要收费
    REGISTER_PE_TYPE_CHARGE: (state, registerPeTypeCharge) => {
      if (registerPeTypeCharge !== undefined && registerPeTypeCharge !== null) state.registerPeTypeCharge = []
      for (let i = 0, length = registerPeTypeCharge !== undefined && registerPeTypeCharge !== null ? registerPeTypeCharge.length : 0; i < length; i++) {
        state.registerPeTypeCharge.push(registerPeTypeCharge[i])
      }
    },
    // 体检类型
    REGISTER_PE_TYPE_LIST: (state, registerPeTypeList) => {
      if (registerPeTypeList !== undefined && registerPeTypeList !== null) state.registerPeTypeList = []
      for (let i = 0, length = registerPeTypeList !== undefined && registerPeTypeList !== null ? registerPeTypeList.length : 0; i < length; i++) {
        state.registerPeTypeList.push(registerPeTypeList[i])
      }
    },
    // 是否转岗
    REGISTER_IF_TRANSFER: (state, registerIfTransfer) => {
      state.registerIfTransfer = registerIfTransfer
    },
    // 设置监测类型
    REGISTER_MONI_TYPE: (state, registerMoniType) => {
      state.registerMoniType = registerMoniType
    },
    // 人员信息
    REGISTER_USER_INFO: (state, registerUserInfo) => {
      // 性别
      if (registerUserInfo.sex !== undefined && registerUserInfo.sex !== null) state.registerUserInfo.sex = registerUserInfo.sex
      // 在岗状态
      if (registerUserInfo.workState !== undefined && registerUserInfo.workState !== null) state.registerUserInfo.workState = registerUserInfo.workState
      // 显示危害因素集合
      if (registerUserInfo.expoHazardsList !== undefined && registerUserInfo.expoHazardsList !== null) state.registerUserInfo.expoHazardsList = []
      for (let i = 0, length = registerUserInfo.expoHazardsList !== undefined && registerUserInfo.expoHazardsList !== null ? registerUserInfo.expoHazardsList.length : 0; i < length; i++) {
        state.registerUserInfo.expoHazardsList.push(registerUserInfo.expoHazardsList[i])
      }
    },
    // 转岗
    REGISTER_TRANSFER: (state, registerTransfer) => {
      // 转岗前危害因素集合
      if (registerTransfer.beforeExpoHazardsList !== undefined && registerTransfer.beforeExpoHazardsList !== null) state.registerTransfer.beforeExpoHazardsList = []
      for (let i = 0, length = registerTransfer.beforeExpoHazardsList !== undefined && registerTransfer.beforeExpoHazardsList !== null ? registerTransfer.beforeExpoHazardsList.length : 0; i < length; i++) {
        state.registerTransfer.beforeExpoHazardsList.push(registerTransfer.beforeExpoHazardsList[i])
      }
      // 转岗后危害因素集合
      if (registerTransfer.afterExpoHazardsList !== undefined && registerTransfer.afterExpoHazardsList !== null) state.registerTransfer.afterExpoHazardsList = []
      for (let i = 0, length = registerTransfer.afterExpoHazardsList !== undefined && registerTransfer.afterExpoHazardsList !== null ? registerTransfer.afterExpoHazardsList.length : 0; i < length; i++) {
        state.registerTransfer.afterExpoHazardsList.push(registerTransfer.afterExpoHazardsList[i])
      }
    },
    // 套餐收费方式
    REGISTER_SETT_METHOD: (state, registerSettMethod) => {
      state.registerSettMethod = registerSettMethod
    },
    // 套餐外收费方式
    REGISTER_ADD_SETT_METHOD: (state, registerAddSettMethod) => {
      state.registerAddSettMethod = registerAddSettMethod
    },
    // 套餐集合
    REGISTER_BHKSCH_LIST: (state, registerBhkschList) => {
      if (registerBhkschList !== undefined && registerBhkschList !== null) state.registerBhkschList = []
      for (let i = 0, length = registerBhkschList !== undefined && registerBhkschList !== null ? registerBhkschList.length : 0; i < length; i++) {
        state.registerBhkschList.push(registerBhkschList[i])
      }
    },
    // 项目组合
    REGISTER_BHKITMCOMBI: (state, registerBhkitmcombi) => {
      // 套餐中的项目组合集合
      if (registerBhkitmcombi.bhkschList !== undefined && registerBhkitmcombi.bhkschList !== null) state.registerBhkitmcombi.bhkschList = []
      for (let i = 0, length = registerBhkitmcombi.bhkschList !== undefined && registerBhkitmcombi.bhkschList !== null ? registerBhkitmcombi.bhkschList.length : 0; i < length; i++) {
        state.registerBhkitmcombi.bhkschList.push(registerBhkitmcombi.bhkschList[i])
      }
      // 替换的项目组合集合
      if (registerBhkitmcombi.replaceList !== undefined && registerBhkitmcombi.replaceList !== null) state.registerBhkitmcombi.replaceList = []
      for (let i = 0, length = registerBhkitmcombi.replaceList !== undefined && registerBhkitmcombi.replaceList !== null ? registerBhkitmcombi.replaceList.length : 0; i < length; i++) {
        state.registerBhkitmcombi.replaceList.push(registerBhkitmcombi.replaceList[i])
      }
      // 套餐中等价项目组合替换的集合
      if (registerBhkitmcombi.equList !== undefined && registerBhkitmcombi.equList !== null) state.registerBhkitmcombi.equList = []
      for (let i = 0, length = registerBhkitmcombi.equList !== undefined && registerBhkitmcombi.equList !== null ? registerBhkitmcombi.equList.length : 0; i < length; i++) {
        state.registerBhkitmcombi.equList.push(registerBhkitmcombi.equList[i])
      }
      // 复检的项目组合集合
      if (registerBhkitmcombi.rhkList !== undefined && registerBhkitmcombi.rhkList !== null) state.registerBhkitmcombi.rhkList = []
      for (let i = 0, length = registerBhkitmcombi.rhkList !== undefined && registerBhkitmcombi.rhkList !== null ? registerBhkitmcombi.rhkList.length : 0; i < length; i++) {
        state.registerBhkitmcombi.rhkList.push(registerBhkitmcombi.rhkList[i])
      }
      // 接口获取的所有危害因素集合（男、女）
      if (registerBhkitmcombi.allHazardsList !== undefined && registerBhkitmcombi.allHazardsList !== null) state.registerBhkitmcombi.allHazardsList = []
      for (let i = 0, length = registerBhkitmcombi.allHazardsList !== undefined && registerBhkitmcombi.allHazardsList !== null ? registerBhkitmcombi.allHazardsList.length : 0; i < length; i++) {
        state.registerBhkitmcombi.allHazardsList.push(registerBhkitmcombi.allHazardsList[i])
      }
      // 危害因素中的项目组合集合（展示）
      if (registerBhkitmcombi.hazardsList !== undefined && registerBhkitmcombi.hazardsList !== null) state.registerBhkitmcombi.hazardsList = []
      for (let i = 0, length = registerBhkitmcombi.hazardsList !== undefined && registerBhkitmcombi.hazardsList !== null ? registerBhkitmcombi.hazardsList.length : 0; i < length; i++) {
        state.registerBhkitmcombi.hazardsList.push(registerBhkitmcombi.hazardsList[i])
      }
      // 危害因素中的已收费的项目组合集合
      if (registerBhkitmcombi.chargeHazardsList !== undefined && registerBhkitmcombi.chargeHazardsList !== null) state.registerBhkitmcombi.chargeHazardsList = []
      for (let i = 0, length = registerBhkitmcombi.chargeHazardsList !== undefined && registerBhkitmcombi.chargeHazardsList !== null ? registerBhkitmcombi.chargeHazardsList.length : 0; i < length; i++) {
        state.registerBhkitmcombi.chargeHazardsList.push(registerBhkitmcombi.chargeHazardsList[i])
      }
      // 后加的项目组合集合
      if (registerBhkitmcombi.afterList !== undefined && registerBhkitmcombi.afterList !== null) state.registerBhkitmcombi.afterList = []
      for (let i = 0, length = registerBhkitmcombi.afterList !== undefined && registerBhkitmcombi.afterList !== null ? registerBhkitmcombi.afterList.length : 0; i < length; i++) {
        state.registerBhkitmcombi.afterList.push(registerBhkitmcombi.afterList[i])
      }
      // 去重之后的业务项目组合集合
      if (registerBhkitmcombi.duplicateList !== undefined && registerBhkitmcombi.duplicateList !== null) state.registerBhkitmcombi.duplicateList = []
      for (let i = 0, length = registerBhkitmcombi.duplicateList !== undefined && registerBhkitmcombi.duplicateList !== null ? registerBhkitmcombi.duplicateList.length : 0; i < length; i++) {
        state.registerBhkitmcombi.duplicateList.push(registerBhkitmcombi.duplicateList[i])
      }
    },
    // 收费项目
    REGISTER_CHGITM: (state, registerChgitm) => {
      // 套餐中的收费项目集合
      if (registerChgitm.bhkchgList !== undefined && registerChgitm.bhkchgList !== null) state.registerChgitm.bhkchgList = []
      for (let i = 0, length = registerChgitm.bhkchgList !== undefined && registerChgitm.bhkchgList !== null ? registerChgitm.bhkchgList.length : 0; i < length; i++) {
        state.registerChgitm.bhkchgList.push(registerChgitm.bhkchgList[i])
      }
      // 后加的收费项目集合
      if (registerChgitm.afterList !== undefined && registerChgitm.afterList !== null) state.registerChgitm.afterList = []
      for (let i = 0, length = registerChgitm.afterList !== undefined && registerChgitm.afterList !== null ? registerChgitm.afterList.length : 0; i < length; i++) {
        state.registerChgitm.afterList.push(registerChgitm.afterList[i])
      }
      // 非体检费的收费项目集合
      if (registerChgitm.nonMiffeList !== undefined && registerChgitm.nonMiffeList !== null) state.registerChgitm.nonMiffeList = []
      for (let i = 0, length = registerChgitm.nonMiffeList !== undefined && registerChgitm.nonMiffeList !== null ? registerChgitm.nonMiffeList.length : 0; i < length; i++) {
        state.registerChgitm.nonMiffeList.push(registerChgitm.nonMiffeList[i])
      }
      // 非体检费的收费项目集合
      if (registerChgitm.originalMiffeList !== undefined && registerChgitm.originalMiffeList !== null) state.registerChgitm.originalMiffeList = []
      for (let i = 0, length = registerChgitm.originalMiffeList !== undefined && registerChgitm.originalMiffeList !== null ? registerChgitm.originalMiffeList.length : 0; i < length; i++) {
        state.registerChgitm.originalMiffeList.push(registerChgitm.originalMiffeList[i])
      }
      // 去重合并之后的所有收费项目集合
      if (registerChgitm.duplicateList !== undefined && registerChgitm.duplicateList !== null) state.registerChgitm.duplicateList = []
      for (let i = 0, length = registerChgitm.duplicateList !== undefined && registerChgitm.duplicateList !== null ? registerChgitm.duplicateList.length : 0; i < length; i++) {
        state.registerChgitm.duplicateList.push(registerChgitm.duplicateList[i])
      }
    },
    // 项目组合条件
    REGISTER_CONDITIONS: (state, registerConditions) => {
      // 是否收费
      if (registerConditions.registerIfSett !== undefined && registerConditions.registerIfSett !== null) state.registerConditions.registerIfSett = registerConditions.registerIfSett
      // 是否合成通知单
      if (registerConditions.registerIfChgdhx !== undefined && registerConditions.registerIfChgdhx !== null) state.registerConditions.registerIfChgdhx = registerConditions.registerIfChgdhx
      // 是否单科录入
      if (registerConditions.registerIfExve !== undefined && registerConditions.registerIfExve !== null) state.registerConditions.registerIfExve = registerConditions.registerIfExve
      // 是否前置完成
      if (registerConditions.registerIfCollection !== undefined && registerConditions.registerIfCollection !== null) state.registerConditions.registerIfCollection = registerConditions.registerIfCollection
    }
  },
  actions: {
    REGISTER_WX_SCANCODE_ASYNC: ({ commit }, registerWxScanCode) => {
      commit('REGISTER_WX_SCANCODE', registerWxScanCode)
    }
  }
}
