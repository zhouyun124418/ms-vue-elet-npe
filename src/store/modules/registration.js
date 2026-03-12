// 预约登记
export default {
  state: {
    // 体检类型集合
    registrationPeType: '',
    // 是否转岗
    registrationIfTransfer: false,
    // 企业
    registrationPerCrpt: null,
    // 套餐收费方式
    registrationSettMethod: 1,
    // 岗位信息
    registrationUserInfo: {
      sex: null,
      // 在岗状态
      workState: '',
      // 危害因素集合
      expoHazardsList: []
    },
    // 转岗
    registrationTransfer: {
      // 转岗前危害因素集合
      beforeExpoHazardsList: [],
      // 转岗后危害因素集合
      afterExpoHazardsList: []
    },
    // 套餐集合
    registrationBhkschList: [],
    // 项目组合
    registrationBhkitmcombi: {
      // 套餐中的项目组合集合
      bhkschList: [],
      // 危害因素中的项目组合集合
      hazardsList: [],
      // 危害因素项目组合集合（男、女）
      allHazardsList: [],
      // 后加的项目组合集合
      afterList: [],
      // 去重之后的业务项目组合集合
      duplicateList: []
    },
    // 收费项目
    registrationChgitm: {
      // 套餐中的收费项目集合
      bhkchgList: [],
      // 后加的收费项目集合
      afterList: [],
      // 非体检费
      nonMiffeList: [],
      // 原始数据
      originalMiffeList: []
    }
  },
  mutations: {
    // 体检类型
    REGISTRATION_PE_TYPE: (state, registrationPeType) => {
      state.registrationPeType = registrationPeType
    },
    // 是否转岗
    REGISTRATION_IF_TRANSFER: (state, registrationIfTransfer) => {
      state.registrationIfTransfer = registrationIfTransfer
    },
    // 企业
    REGISTRATION_PER_CRPT: (state, registrationPerCrpt) => {
      state.registrationPerCrpt = registrationPerCrpt
    },
    // 套餐收费方式
    REGISTRATION_SETT_METHOD: (state, registrationSettMethod) => {
      state.registrationSettMethod = registrationSettMethod
    },
    // 岗位信息
    REGISTRATION_USER_INFO: (state, registrationUserInfo) => {
      // 性别
      if (registrationUserInfo.sex !== undefined && registrationUserInfo.sex !== null) state.registrationUserInfo.sex = registrationUserInfo.sex
      // 在岗状态
      if (registrationUserInfo.workState !== undefined && registrationUserInfo.workState !== null) state.registrationUserInfo.workState = registrationUserInfo.workState
      // 危害因素集合
      if (registrationUserInfo.expoHazardsList !== undefined && registrationUserInfo.expoHazardsList !== null) state.registrationUserInfo.expoHazardsList = []
      for (let i = 0, length = registrationUserInfo.expoHazardsList !== undefined && registrationUserInfo.expoHazardsList !== null ? registrationUserInfo.expoHazardsList.length : 0; i < length; i++) {
        state.registrationUserInfo.expoHazardsList.push(registrationUserInfo.expoHazardsList[i])
      }
    },
    // 转岗
    REGISTRATION_TRANSFER: (state, registerTransfer) => {
      // 转岗前危害因素集合
      if (registerTransfer.beforeExpoHazardsList !== undefined && registerTransfer.beforeExpoHazardsList !== null) state.registrationTransfer.beforeExpoHazardsList = []
      for (let i = 0, length = registerTransfer.beforeExpoHazardsList !== undefined && registerTransfer.beforeExpoHazardsList !== null ? registerTransfer.beforeExpoHazardsList.length : 0; i < length; i++) {
        state.registrationTransfer.beforeExpoHazardsList.push(registerTransfer.beforeExpoHazardsList[i])
      }
      // 转岗后危害因素集合
      if (registerTransfer.afterExpoHazardsList !== undefined && registerTransfer.afterExpoHazardsList !== null) state.registrationTransfer.afterExpoHazardsList = []
      for (let i = 0, length = registerTransfer.afterExpoHazardsList !== undefined && registerTransfer.afterExpoHazardsList !== null ? registerTransfer.afterExpoHazardsList.length : 0; i < length; i++) {
        state.registrationTransfer.afterExpoHazardsList.push(registerTransfer.afterExpoHazardsList[i])
      }
    },
    // 套餐集合
    REGISTRATION_BHKSCH_LIST: (state, registrationBhkschList) => {
      if (registrationBhkschList !== undefined && registrationBhkschList !== null) state.registrationBhkschList = []
      for (let i = 0, length = registrationBhkschList !== undefined && registrationBhkschList !== null ? registrationBhkschList.length : 0; i < length; i++) {
        state.registrationBhkschList.push(registrationBhkschList[i])
      }
    },
    // 项目组合
    REGISTRATION_BHKITMCOMBI: (state, registrationBhkitmcombi) => {
      // 套餐中的项目组合集合
      if (registrationBhkitmcombi.bhkschList !== undefined && registrationBhkitmcombi.bhkschList !== null) state.registrationBhkitmcombi.bhkschList = []
      for (let i = 0, length = registrationBhkitmcombi.bhkschList !== undefined && registrationBhkitmcombi.bhkschList !== null ? registrationBhkitmcombi.bhkschList.length : 0; i < length; i++) {
        state.registrationBhkitmcombi.bhkschList.push(registrationBhkitmcombi.bhkschList[i])
      }
      // 危害因素中的项目组合集合
      if (registrationBhkitmcombi.hazardsList !== undefined && registrationBhkitmcombi.hazardsList !== null) state.registrationBhkitmcombi.hazardsList = []
      for (let i = 0, length = registrationBhkitmcombi.hazardsList !== undefined && registrationBhkitmcombi.hazardsList !== null ? registrationBhkitmcombi.hazardsList.length : 0; i < length; i++) {
        state.registrationBhkitmcombi.hazardsList.push(registrationBhkitmcombi.hazardsList[i])
      }
      // 接口获取的所有危害因素集合（男、女）
      if (registrationBhkitmcombi.allHazardsList !== undefined && registrationBhkitmcombi.allHazardsList !== null) state.registrationBhkitmcombi.allHazardsList = []
      for (let i = 0, length = registrationBhkitmcombi.allHazardsList !== undefined && registrationBhkitmcombi.allHazardsList !== null ? registrationBhkitmcombi.allHazardsList.length : 0; i < length; i++) {
        state.registrationBhkitmcombi.allHazardsList.push(registrationBhkitmcombi.allHazardsList[i])
      }
      // 后加的项目组合集合
      if (registrationBhkitmcombi.afterList !== undefined && registrationBhkitmcombi.afterList !== null) state.registrationBhkitmcombi.afterList = []
      for (let i = 0, length = registrationBhkitmcombi.afterList !== undefined && registrationBhkitmcombi.afterList !== null ? registrationBhkitmcombi.afterList.length : 0; i < length; i++) {
        state.registrationBhkitmcombi.afterList.push(registrationBhkitmcombi.afterList[i])
      }
      // 去重之后的业务项目组合集合
      if (registrationBhkitmcombi.duplicateList !== undefined && registrationBhkitmcombi.duplicateList !== null) state.registrationBhkitmcombi.duplicateList = []
      for (let i = 0, length = registrationBhkitmcombi.duplicateList !== undefined && registrationBhkitmcombi.duplicateList !== null ? registrationBhkitmcombi.duplicateList.length : 0; i < length; i++) {
        state.registrationBhkitmcombi.duplicateList.push(registrationBhkitmcombi.duplicateList[i])
      }
    },
    // 收费项目
    REGISTRATION_CHGITM: (state, registrationChgitm) => {
      // 套餐中的收费项目集合
      if (registrationChgitm.bhkchgList !== undefined && registrationChgitm.bhkchgList !== null) state.registrationChgitm.bhkchgList = []
      for (let i = 0, length = registrationChgitm.bhkchgList !== undefined && registrationChgitm.bhkchgList !== null ? registrationChgitm.bhkchgList.length : 0; i < length; i++) {
        state.registrationChgitm.bhkchgList.push(registrationChgitm.bhkchgList[i])
      }
      // 后加的收费项目集合
      if (registrationChgitm.afterList !== undefined && registrationChgitm.afterList !== null) state.registrationChgitm.afterList = []
      for (let i = 0, length = registrationChgitm.afterList !== undefined && registrationChgitm.afterList !== null ? registrationChgitm.afterList.length : 0; i < length; i++) {
        state.registrationChgitm.afterList.push(registrationChgitm.afterList[i])
      }
      // 非体检费
      if (registrationChgitm.nonMiffeList !== undefined && registrationChgitm.nonMiffeList !== null) state.registrationChgitm.nonMiffeList = []
      for (let i = 0, length = registrationChgitm.nonMiffeList !== undefined && registrationChgitm.nonMiffeList !== null ? registrationChgitm.nonMiffeList.length : 0; i < length; i++) {
        state.registrationChgitm.nonMiffeList.push(registrationChgitm.nonMiffeList[i])
      }
      // 原始数据
      if (registrationChgitm.originalMiffeList !== undefined && registrationChgitm.originalMiffeList !== null) state.registrationChgitm.originalMiffeList = []
      for (let i = 0, length = registrationChgitm.originalMiffeList !== undefined && registrationChgitm.originalMiffeList !== null ? registrationChgitm.originalMiffeList.length : 0; i < length; i++) {
        state.registrationChgitm.originalMiffeList.push(registrationChgitm.originalMiffeList[i])
      }
    }
  },
  actions: {}
}
