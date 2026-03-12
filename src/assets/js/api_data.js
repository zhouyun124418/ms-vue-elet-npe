import { CodeEnum } from './enum'

// 在线参数
const parameterkeyList = []
// 码表类型
const codeTypeCodeList = []

// 赋值key值
for (const key in CodeEnum) {
  if (CodeEnum[key] === undefined || CodeEnum[key].type === undefined) continue
  if (CodeEnum[key].type === 'PARAMETER') {
    if (CodeEnum[key].key === 'PE_TYPE') continue
    parameterkeyList.push(CodeEnum[key].key)
  } else if (CodeEnum[key].type === 'CODE_TYPE') codeTypeCodeList.push(CodeEnum[key].key)
}

// 在线参数
const parameterkeys = parameterkeyList.join(',')
// 码表类型
const codeTypeCodes = codeTypeCodeList.join(',')

// 接口数据缓存
const apiData = that => {
  // 在线参数缓存
  that.$msApiCache.parametersCache(that, parameterkeys)
  // 码表缓存
  that.$msApiCache.simpleCodesCache(that, codeTypeCodes)
  // 等价项目组合列表缓存
  that.$msApiCache.currencyCache(that, '/npe/getAllEquBhkitmcombiList-0', false, CodeEnum.EQU_BHKITMCOMBI.key, 'equBhkitmcombiList')
  // 危害因素类别缓存
  that.$msApiCache.currencyCache(that, '/npe/getBadrsnList-0', false, CodeEnum.HAZARD_FACTORS_TYPE.key, 'badrsnList')
  // 体检项目列表缓存
  that.$msApiCache.currencyCache(that, '/npe/getAllBhkitmList-0', false, CodeEnum.BHKITM_LIST.key, 'bhkitmList')
  // 体检项目列表缓存(带科室)
  that.$msApiCache.currencyCache(that, '/npe/getDeptList-1', true, CodeEnum.BHKITM_DEPT_LIST.key, 'deptList')
  // 项目组合列表（包含收费项目明细）缓存
  that.$msApiCache.currencyCache(that, '/npe/getBhkitmAndChgitmList-1', true, CodeEnum.PROJECT_PORTFOLIO_CHARGE.key, 'bhkitmcombiList')
  // 收费项目（带非明细项目）列表缓存
  that.$msApiCache.currencyCache(that, '/npe/getAllChgitmList-0', false, CodeEnum.CHARGE_PROJECT_NO_DETAIL.key, 'chgitmList')
  // 收费项目（不带非明细项目）列表缓存
  that.$msApiCache.currencyCache(that, '/npe/getChgitmAllList-1', true, CodeEnum.CHARGE_PROJECT.key, 'chgitmList')
  // 疾病列表缓存
  that.$msApiCache.currencyCache(that, '/npe/getAllBasicSicknesList-0', false, CodeEnum.SICKNESSES.key, 'sicknesList')
  // 职业病列表缓存
  that.$msApiCache.currencyCache(that, '/npe/getAllOccudiseList-0', false, CodeEnum.OCCUDISE.key, 'occudiseList')
  // 体检配置采集类型列表缓存
  that.$msApiCache.currencyCache(that, '/npe/getParameterCollList-0', false, CodeEnum.PARAMETER_COLL.key, 'parameterCollList')
  // 体检配置主检结论列表缓存
  that.$msApiCache.currencyCache(that, '/npe/findParameterMhkadvstateList-1', true, CodeEnum.PARAMETER_MHKADV.key, 'parameterMhkadvstate')
  // 体检配置结论模板列表缓存
  that.$msApiCache.currencyCache(that, '/npe/getParameterConcList-1', true, CodeEnum.PARAMETER_CONC.key, 'parameterConcList')
  // 主检放射限制条件模板列表缓存
  that.$msApiCache.currencyCache(that, '/npe/getCacheContemList-1', true, CodeEnum.PARAMETER_CONTEM.key, 'contemList')
  // 人员标签列表缓存
  that.$msApiCache.currencyCache(that, '/npe/getAllLabelParameterList-1', true, CodeEnum.PARAMETER_TAG.key, 'labels')
}

export default { apiData }
