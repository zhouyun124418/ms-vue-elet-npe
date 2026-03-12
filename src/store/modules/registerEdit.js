import { CodeEnum } from '@/assets/js/enum.js'
// 预约登记
export default {
  state: {
    // 接口详情请求
    registerEditIfRequest: false,
    // 1、预约，2、复检，3、今日登
    registerEditDiff: 0,
    // 是否已主检
    registerEditIfDgn: false,
    // 体检类型集合
    registerEditPeTypeList: [],
    // 是否转岗
    registerEditIfTransfer: false,
    // 监测类型
    registerEditMoniType: '',
    // 人员信息
    registerEditUserInfo: {
      // 性别
      sex: '',
      // 在岗状态
      workState: '',
      // 危害因素集合
      expoHazardsList: []
    },
    // 转岗
    registerEditTransfer: {
      // 转岗前危害因素集合
      beforeExpoHazardsList: [],
      // 转岗后危害因素集合
      afterExpoHazardsList: []
    },
    // 套餐收费方式
    registerEditSettMethod: CodeEnum.PAY_AFTER.key,
    // 套餐外收费方式
    registerEditAddSettMethod: CodeEnum.PAY_PREPAID.key,
    // 套餐集合
    registerEditBhkschList: [],
    // 项目组合
    registerEditBhkitmcombi: {
      // 套餐中的项目组合集合
      bhkschList: [],
      // 替换的项目组合集合
      replaceList: [],
      // 套餐中等价项目组合替换集合
      equList: [],
      // 复检的项目组合集合
      rhkList: [],
      // 危害因素项目组合集合（男、女）
      allHazardsList: [],
      // 展示危害因素中的项目组合集合
      hazardsList: [],
      // 后加的项目组合集合
      afterList: [],
      // 去重之后的业务项目组合集合
      duplicateList: []
    },
    // 收费项目
    registerEditChgitm: {
      // 套餐中的收费项目集合
      bhkchgList: [],
      // 后加的收费项目集合
      afterList: [],
      // 预约、复检、今日登记详情回显的收费项目（非体检费）
      nonMiffeList: [],
      // 修改原始数据
      originalMiffeList: []
    },
    registerEditConditions: {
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
    // 是否请求
    REGISTER_EDIT_IF_REQUEST: (state, registerEditIfRequest) => {
      state.registerEditIfRequest = registerEditIfRequest
    },
    // 是否复检
    REGISTER_EDIT_DIFF: (state, registerEditDiff) => {
      state.registerEditDiff = registerEditDiff
    },
    // 是否已主检
    REGISTER_EDIT_IF_DGN: (state, registerEditIfDgn) => {
      state.registerEditIfDgn = registerEditIfDgn
    },
    // 体检类型
    REGISTER_EDIT_PE_TYPE_LIST: (state, registerEditPeTypeList) => {
      if (registerEditPeTypeList !== undefined && registerEditPeTypeList !== null) state.registerEditPeTypeList = []
      for (let i = 0, length = registerEditPeTypeList !== undefined && registerEditPeTypeList !== null ? registerEditPeTypeList.length : 0; i < length; i++) {
        state.registerEditPeTypeList.push(registerEditPeTypeList[i])
      }
    },
    // 是否转岗
    REGISTER_EDIT_IF_TRANSFER: (state, registerEditIfTransfer) => {
      state.registerEditIfTransfer = registerEditIfTransfer
    },
    // 设置监测类型
    REGISTER_EDIT_MONI_TYPE: (state, registerEditMoniType) => {
      state.registerEditMoniType = registerEditMoniType
    },
    // 人员信息
    REGISTER_EDIT_USER_INFO: (state, registerEditUserInfo) => {
      // 性别
      if (registerEditUserInfo.sex !== undefined && registerEditUserInfo.sex !== null) state.registerEditUserInfo.sex = registerEditUserInfo.sex
      // 在岗状态
      if (registerEditUserInfo.workState !== undefined && registerEditUserInfo.workState !== null) state.registerEditUserInfo.workState = registerEditUserInfo.workState
      // 显示危害因素集合
      if (registerEditUserInfo.expoHazardsList !== undefined && registerEditUserInfo.expoHazardsList !== null) state.registerEditUserInfo.expoHazardsList = []
      for (let i = 0, length = registerEditUserInfo.expoHazardsList !== undefined && registerEditUserInfo.expoHazardsList !== null ? registerEditUserInfo.expoHazardsList.length : 0; i < length; i++) {
        state.registerEditUserInfo.expoHazardsList.push(registerEditUserInfo.expoHazardsList[i])
      }
    },
    // 转岗
    REGISTER_EDIT_TRANSFER: (state, registerEditTransfer) => {
      // 转岗前危害因素集合
      if (registerEditTransfer.beforeExpoHazardsList !== undefined && registerEditTransfer.beforeExpoHazardsList !== null) state.registerEditTransfer.beforeExpoHazardsList = []
      for (let i = 0, length = registerEditTransfer.beforeExpoHazardsList !== undefined && registerEditTransfer.beforeExpoHazardsList !== null ? registerEditTransfer.beforeExpoHazardsList.length : 0; i < length; i++) {
        state.registerEditTransfer.beforeExpoHazardsList.push(registerEditTransfer.beforeExpoHazardsList[i])
      }
      // 转岗后危害因素集合
      if (registerEditTransfer.afterExpoHazardsList !== undefined && registerEditTransfer.afterExpoHazardsList !== null) state.registerEditTransfer.afterExpoHazardsList = []
      for (let i = 0, length = registerEditTransfer.afterExpoHazardsList !== undefined && registerEditTransfer.afterExpoHazardsList !== null ? registerEditTransfer.afterExpoHazardsList.length : 0; i < length; i++) {
        state.registerEditTransfer.afterExpoHazardsList.push(registerEditTransfer.afterExpoHazardsList[i])
      }
    },
    // 套餐收费方式
    REGISTER_EDIT_SETT_METHOD: (state, registerEditSettMethod) => {
      state.registerEditSettMethod = registerEditSettMethod
    },
    // 套餐外收费方式
    REGISTER_EDIT_ADD_SETT_METHOD: (state, registerEditAddSettMethod) => {
      state.registerEditAddSettMethod = registerEditAddSettMethod
    },
    // 套餐集合
    REGISTER_EDIT_BHKSCH_LIST: (state, registerEditBhkschList) => {
      if (registerEditBhkschList !== undefined && registerEditBhkschList !== null) state.registerEditBhkschList = []
      for (let i = 0, length = registerEditBhkschList !== undefined && registerEditBhkschList !== null ? registerEditBhkschList.length : 0; i < length; i++) {
        state.registerEditBhkschList.push(registerEditBhkschList[i])
      }
    },
    // 项目组合
    REGISTER_EDIT_BHKITMCOMBI: (state, registerEditBhkitmcombi) => {
      // 套餐中的项目组合集合
      if (registerEditBhkitmcombi.bhkschList !== undefined && registerEditBhkitmcombi.bhkschList !== null) state.registerEditBhkitmcombi.bhkschList = []
      for (let i = 0, length = registerEditBhkitmcombi.bhkschList !== undefined && registerEditBhkitmcombi.bhkschList !== null ? registerEditBhkitmcombi.bhkschList.length : 0; i < length; i++) {
        state.registerEditBhkitmcombi.bhkschList.push(registerEditBhkitmcombi.bhkschList[i])
      }
      // 替换的项目组合集合
      if (registerEditBhkitmcombi.replaceList !== undefined && registerEditBhkitmcombi.replaceList !== null) state.registerEditBhkitmcombi.replaceList = []
      for (let i = 0, length = registerEditBhkitmcombi.replaceList !== undefined && registerEditBhkitmcombi.replaceList !== null ? registerEditBhkitmcombi.replaceList.length : 0; i < length; i++) {
        state.registerEditBhkitmcombi.replaceList.push(registerEditBhkitmcombi.replaceList[i])
      }
      // 套餐中等价项目组合替换的集合
      if (registerEditBhkitmcombi.equList !== undefined && registerEditBhkitmcombi.equList !== null) state.registerEditBhkitmcombi.equList = []
      for (let i = 0, length = registerEditBhkitmcombi.equList !== undefined && registerEditBhkitmcombi.equList !== null ? registerEditBhkitmcombi.equList.length : 0; i < length; i++) {
        state.registerEditBhkitmcombi.equList.push(registerEditBhkitmcombi.equList[i])
      }
      // 复检的项目组合集合
      if (registerEditBhkitmcombi.rhkList !== undefined && registerEditBhkitmcombi.rhkList !== null) state.registerEditBhkitmcombi.rhkList = []
      for (let i = 0, length = registerEditBhkitmcombi.rhkList !== undefined && registerEditBhkitmcombi.rhkList !== null ? registerEditBhkitmcombi.rhkList.length : 0; i < length; i++) {
        state.registerEditBhkitmcombi.rhkList.push(registerEditBhkitmcombi.rhkList[i])
      }
      // 接口获取的所有危害因素集合（男、女）
      if (registerEditBhkitmcombi.allHazardsList !== undefined && registerEditBhkitmcombi.allHazardsList !== null) state.registerEditBhkitmcombi.allHazardsList = []
      for (let i = 0, length = registerEditBhkitmcombi.allHazardsList !== undefined && registerEditBhkitmcombi.allHazardsList !== null ? registerEditBhkitmcombi.allHazardsList.length : 0; i < length; i++) {
        state.registerEditBhkitmcombi.allHazardsList.push(registerEditBhkitmcombi.allHazardsList[i])
      }
      // 危害因素中的项目组合集合（展示）
      if (registerEditBhkitmcombi.hazardsList !== undefined && registerEditBhkitmcombi.hazardsList !== null) state.registerEditBhkitmcombi.hazardsList = []
      for (let i = 0, length = registerEditBhkitmcombi.hazardsList !== undefined && registerEditBhkitmcombi.hazardsList !== null ? registerEditBhkitmcombi.hazardsList.length : 0; i < length; i++) {
        state.registerEditBhkitmcombi.hazardsList.push(registerEditBhkitmcombi.hazardsList[i])
      }
      // 后加的项目组合集合
      if (registerEditBhkitmcombi.afterList !== undefined && registerEditBhkitmcombi.afterList !== null) state.registerEditBhkitmcombi.afterList = []
      for (let i = 0, length = registerEditBhkitmcombi.afterList !== undefined && registerEditBhkitmcombi.afterList !== null ? registerEditBhkitmcombi.afterList.length : 0; i < length; i++) {
        state.registerEditBhkitmcombi.afterList.push(registerEditBhkitmcombi.afterList[i])
      }
      // 去重之后的业务项目组合集合
      if (registerEditBhkitmcombi.duplicateList !== undefined && registerEditBhkitmcombi.duplicateList !== null) state.registerEditBhkitmcombi.duplicateList = []
      for (let i = 0, length = registerEditBhkitmcombi.duplicateList !== undefined && registerEditBhkitmcombi.duplicateList !== null ? registerEditBhkitmcombi.duplicateList.length : 0; i < length; i++) {
        state.registerEditBhkitmcombi.duplicateList.push(registerEditBhkitmcombi.duplicateList[i])
      }
    },
    // 收费项目
    REGISTER_EDIT_CHGITM: (state, registerEditChgitm) => {
      // 套餐中的收费项目集合
      if (registerEditChgitm.bhkchgList !== undefined && registerEditChgitm.bhkchgList !== null) state.registerEditChgitm.bhkchgList = []
      for (let i = 0, length = registerEditChgitm.bhkchgList !== undefined && registerEditChgitm.bhkchgList !== null ? registerEditChgitm.bhkchgList.length : 0; i < length; i++) {
        state.registerEditChgitm.bhkchgList.push(registerEditChgitm.bhkchgList[i])
      }
      // 后加的收费项目集合
      if (registerEditChgitm.afterList !== undefined && registerEditChgitm.afterList !== null) state.registerEditChgitm.afterList = []
      for (let i = 0, length = registerEditChgitm.afterList !== undefined && registerEditChgitm.afterList !== null ? registerEditChgitm.afterList.length : 0; i < length; i++) {
        state.registerEditChgitm.afterList.push(registerEditChgitm.afterList[i])
      }
      // 非体检费的收费项目集合
      if (registerEditChgitm.nonMiffeList !== undefined && registerEditChgitm.nonMiffeList !== null) state.registerEditChgitm.nonMiffeList = []
      for (let i = 0, length = registerEditChgitm.nonMiffeList !== undefined && registerEditChgitm.nonMiffeList !== null ? registerEditChgitm.nonMiffeList.length : 0; i < length; i++) {
        state.registerEditChgitm.nonMiffeList.push(registerEditChgitm.nonMiffeList[i])
      }
      // 非体检费的收费项目集合
      if (registerEditChgitm.originalMiffeList !== undefined && registerEditChgitm.originalMiffeList !== null) state.registerEditChgitm.originalMiffeList = []
      for (let i = 0, length = registerEditChgitm.originalMiffeList !== undefined && registerEditChgitm.originalMiffeList !== null ? registerEditChgitm.originalMiffeList.length : 0; i < length; i++) {
        state.registerEditChgitm.originalMiffeList.push(registerEditChgitm.originalMiffeList[i])
      }
    },
    // 项目组合条件
    REGISTER_EDIT_CONDITIONS: (state, registerEditConditions) => {
      // 是否收费
      if (registerEditConditions.registerIfSett !== undefined && registerEditConditions.registerIfSett !== null) state.registerEditConditions.registerIfSett = registerEditConditions.registerIfSett
      // 是否合成通知单
      if (registerEditConditions.registerIfChgdhx !== undefined && registerEditConditions.registerIfChgdhx !== null) state.registerEditConditions.registerIfChgdhx = registerEditConditions.registerIfChgdhx
      // 是否单科录入
      if (registerEditConditions.registerIfExve !== undefined && registerEditConditions.registerIfExve !== null) state.registerEditConditions.registerIfExve = registerEditConditions.registerIfExve
      // 是否前置完成
      if (registerEditConditions.registerIfCollection !== undefined && registerEditConditions.registerIfCollection !== null) state.registerEditConditions.registerIfCollection = registerEditConditions.registerIfCollection
    }
  },
  actions: {}
}
