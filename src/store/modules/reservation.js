// 预约登记
export default {
  state: {
    // 体检类型集合
    reservationPeType: '',
    // 是否转岗
    reservationIfTransfer: false,
    // 监测类型
    registerMoniType: '',
    // 企业
    reservationPerCrpt: null,
    // 套餐收费方式
    reservationSettMethod: 1,
    // 岗位信息
    reservationUserInfo: {
      sex: null,
      // 在岗状态
      workState: '',
      // 危害因素集合
      expoHazardsList: []
    },
    // 转岗
    reservationTransfer: {
      // 转岗前危害因素集合
      beforeExpoHazardsList: [],
      // 转岗后危害因素集合
      afterExpoHazardsList: []
    },

    // 套餐集合
    reservationBhkschList: [],
    // 项目组合
    reservationBhkitmcombi: {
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
    reservationChgitm: {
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
    RESERVATION_PE_TYPE: (state, reservationPeType) => {
      state.reservationPeType = reservationPeType
    },
    // 是否转岗
    RESERVATION_IF_TRANSFER: (state, reservationIfTransfer) => {
      state.reservationIfTransfer = reservationIfTransfer
    },
    // 设置监测类型
    RESERVATION_MONI_TYPE: (state, registerMoniType) => {
      state.registerMoniType = registerMoniType
    },
    // 企业
    RESERVATION_PER_CRPT: (state, reservationPerCrpt) => {
      state.reservationPerCrpt = reservationPerCrpt
    },
    // 套餐收费方式
    RESERVATION_SETT_METHOD: (state, reservationSettMethod) => {
      state.reservationSettMethod = reservationSettMethod
    },
    // 岗位信息
    RESERVATION_USER_INFO: (state, reservationUserInfo) => {
      // 性别
      if (reservationUserInfo.sex !== undefined && reservationUserInfo.sex !== null) state.reservationUserInfo.sex = reservationUserInfo.sex
      // 在岗状态
      if (reservationUserInfo.workState !== undefined && reservationUserInfo.workState !== null) state.reservationUserInfo.workState = reservationUserInfo.workState
      // 危害因素集合
      if (reservationUserInfo.expoHazardsList !== undefined && reservationUserInfo.expoHazardsList !== null) state.reservationUserInfo.expoHazardsList = []
      for (let i = 0, length = reservationUserInfo.expoHazardsList !== undefined && reservationUserInfo.expoHazardsList !== null ? reservationUserInfo.expoHazardsList.length : 0; i < length; i++) {
        state.reservationUserInfo.expoHazardsList.push(reservationUserInfo.expoHazardsList[i])
      }
    },
    // 转岗
    RESERVATION_TRANSFER: (state, registerTransfer) => {
      // 转岗前危害因素集合
      if (registerTransfer.beforeExpoHazardsList !== undefined && registerTransfer.beforeExpoHazardsList !== null) state.reservationTransfer.beforeExpoHazardsList = []
      for (let i = 0, length = registerTransfer.beforeExpoHazardsList !== undefined && registerTransfer.beforeExpoHazardsList !== null ? registerTransfer.beforeExpoHazardsList.length : 0; i < length; i++) {
        state.reservationTransfer.beforeExpoHazardsList.push(registerTransfer.beforeExpoHazardsList[i])
      }
      // 转岗后危害因素集合
      if (registerTransfer.afterExpoHazardsList !== undefined && registerTransfer.afterExpoHazardsList !== null) state.reservationTransfer.afterExpoHazardsList = []
      for (let i = 0, length = registerTransfer.afterExpoHazardsList !== undefined && registerTransfer.afterExpoHazardsList !== null ? registerTransfer.afterExpoHazardsList.length : 0; i < length; i++) {
        state.reservationTransfer.afterExpoHazardsList.push(registerTransfer.afterExpoHazardsList[i])
      }
    },
    // 套餐集合
    RESERVATION_BHKSCH_LIST: (state, reservationBhkschList) => {
      if (reservationBhkschList !== undefined && reservationBhkschList !== null) state.reservationBhkschList = []
      for (let i = 0, length = reservationBhkschList !== undefined && reservationBhkschList !== null ? reservationBhkschList.length : 0; i < length; i++) {
        state.reservationBhkschList.push(reservationBhkschList[i])
      }
    },
    // 项目组合
    RESERVATION_BHKITMCOMBI: (state, reservationBhkitmcombi) => {
      // 套餐中的项目组合集合
      if (reservationBhkitmcombi.bhkschList !== undefined && reservationBhkitmcombi.bhkschList !== null) state.reservationBhkitmcombi.bhkschList = []
      for (let i = 0, length = reservationBhkitmcombi.bhkschList !== undefined && reservationBhkitmcombi.bhkschList !== null ? reservationBhkitmcombi.bhkschList.length : 0; i < length; i++) {
        state.reservationBhkitmcombi.bhkschList.push(reservationBhkitmcombi.bhkschList[i])
      }
      // 危害因素中的项目组合集合
      if (reservationBhkitmcombi.hazardsList !== undefined && reservationBhkitmcombi.hazardsList !== null) state.reservationBhkitmcombi.hazardsList = []
      for (let i = 0, length = reservationBhkitmcombi.hazardsList !== undefined && reservationBhkitmcombi.hazardsList !== null ? reservationBhkitmcombi.hazardsList.length : 0; i < length; i++) {
        state.reservationBhkitmcombi.hazardsList.push(reservationBhkitmcombi.hazardsList[i])
      }
      // 接口获取的所有危害因素集合（男、女）
      if (reservationBhkitmcombi.allHazardsList !== undefined && reservationBhkitmcombi.allHazardsList !== null) state.reservationBhkitmcombi.allHazardsList = []
      for (let i = 0, length = reservationBhkitmcombi.allHazardsList !== undefined && reservationBhkitmcombi.allHazardsList !== null ? reservationBhkitmcombi.allHazardsList.length : 0; i < length; i++) {
        state.registrationBhkitmcombi.allHazardsList.push(reservationBhkitmcombi.allHazardsList[i])
      }
      // 后加的项目组合集合
      if (reservationBhkitmcombi.afterList !== undefined && reservationBhkitmcombi.afterList !== null) state.reservationBhkitmcombi.afterList = []
      for (let i = 0, length = reservationBhkitmcombi.afterList !== undefined && reservationBhkitmcombi.afterList !== null ? reservationBhkitmcombi.afterList.length : 0; i < length; i++) {
        state.reservationBhkitmcombi.afterList.push(reservationBhkitmcombi.afterList[i])
      }
      // 去重之后的业务项目组合集合
      if (reservationBhkitmcombi.duplicateList !== undefined && reservationBhkitmcombi.duplicateList !== null) state.reservationBhkitmcombi.duplicateList = []
      for (let i = 0, length = reservationBhkitmcombi.duplicateList !== undefined && reservationBhkitmcombi.duplicateList !== null ? reservationBhkitmcombi.duplicateList.length : 0; i < length; i++) {
        state.reservationBhkitmcombi.duplicateList.push(reservationBhkitmcombi.duplicateList[i])
      }
    },
    // 收费项目
    RESERVATION_CHGITM: (state, reservationChgitm) => {
      // 套餐中的收费项目集合
      if (reservationChgitm.bhkchgList !== undefined && reservationChgitm.bhkchgList !== null) state.reservationChgitm.bhkchgList = []
      for (let i = 0, length = reservationChgitm.bhkchgList !== undefined && reservationChgitm.bhkchgList !== null ? reservationChgitm.bhkchgList.length : 0; i < length; i++) {
        state.reservationChgitm.bhkchgList.push(reservationChgitm.bhkchgList[i])
      }
      // 后加的收费项目集合
      if (reservationChgitm.afterList !== undefined && reservationChgitm.afterList !== null) state.reservationChgitm.afterList = []
      for (let i = 0, length = reservationChgitm.afterList !== undefined && reservationChgitm.afterList !== null ? reservationChgitm.afterList.length : 0; i < length; i++) {
        state.reservationChgitm.afterList.push(reservationChgitm.afterList[i])
      }
      // 非体检费
      if (reservationChgitm.nonMiffeList !== undefined && reservationChgitm.nonMiffeList !== null) state.reservationChgitm.nonMiffeList = []
      for (let i = 0, length = reservationChgitm.nonMiffeList !== undefined && reservationChgitm.nonMiffeList !== null ? reservationChgitm.nonMiffeList.length : 0; i < length; i++) {
        state.reservationChgitm.nonMiffeList.push(reservationChgitm.nonMiffeList[i])
      }
      // 原始数据
      if (reservationChgitm.originalMiffeList !== undefined && reservationChgitm.originalMiffeList !== null) state.reservationChgitm.originalMiffeList = []
      for (let i = 0, length = reservationChgitm.originalMiffeList !== undefined && reservationChgitm.originalMiffeList !== null ? reservationChgitm.originalMiffeList.length : 0; i < length; i++) {
        state.reservationChgitm.originalMiffeList.push(reservationChgitm.originalMiffeList[i])
      }
    }
  },
  actions: {}
}
