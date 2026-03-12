// 在线参数配置
export const parameterKeys = {
  // 体检类型 默认设置
  REGISTRATION_PE_TYPE: 'PE_TYPE',
  // 人员基本信息联系电话
  REGISTRATION_PHONE: 'IF_PHONE_MUST',
  // 主检判断合格科室结果描述
  QUALIFIED_DEPT_CONCLUSION: 'QUALIFIED_DEPT_CONCLUSION',
}

// 本地磁盘缓存配置
export const storeKeys = {
  // 在线参数本地磁盘缓存
  PARAMETER_KEYS: 'PARAMETER_KEYS',
  // 体检登记信息清空 1(清空页面所有信息)、2(清空人员基本信息)
  EXAMINATION_REGISTRATION: 'EXAMINATION_REGISTRATION',
  // 打印 默认设置 流转单、条形码
  REGISTRATION_PRINT: 'REGISTRATION_PRINT',
  // 部门搜索历史数据缓存
  DEPARTMENT_HISTORY_LIST: 'DEPARTMENT_HISTORY_LIST',
  // 发票号码
  INVOICE_NO: 'INVOICE_NO',
  //通知单在岗状态
  WORK_STATE: 'WORK_STATE',
  // 及时到账CODE_NO
  TIMELY_ARRIVAL: '10160001',
  // 财务收费发票号码
  FINANCE_INVOICE_NO: 'FINANCE_INVOICE_NO',
  // 用户缓存的采集类型
  USER_COLL_TYPE: 'USER_COLL_TYPE',
  // 用户缓存的单科所选的科室
  USER_DEPT_CACHE: 'USER_DEPT_CACHE',
  // 用户缓存的单科复核采集类型
  USER_COLL_REVIEWTYPE: 'USER_COLL_REVIEWTYPE',

  // 提交后打条码
  BARCODE_AFTER_SUBMISSION: 'BARCODE_AFTER_SUBMISSION',
}
