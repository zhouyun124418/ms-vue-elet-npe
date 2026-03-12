import CommonJS from '@/views/medical/js/common.js'
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })

// 非套餐内的项目组合中的收费方式变化-设置vuex中对应的收费方式变化
const setVuexBhkcombiList = that => {
  if (!that.bhkitmcombiList || !that.bhkitmcombiList.length) return
  that.bhkitmcombiList.map(item => {
    // 危害因素
    that.hazardsList.map(e => {
      if (item.bhkitmcombiCode === e.bhkitmcombiCode) {
        e.settMethod = item.settMethod
      }
    })
    // 后加的项目组合集合
    that.afterList.map(e => {
      if (item.bhkitmcombiCode === e.bhkitmcombiCode) {
        e.settMethod = item.settMethod
      }
    })
  })
}

// 获取修改后的收费方式与vuex中的数据相比较
const portfolioSame = that => {
  let flag = false
  // 判断长度
  if (that.basicBhkitmcombiList.length !== that.bhkitmcombiList.length) return flag
  // 排序后，比较md5
  const sortBhkschList = [...that.bhkitmcombiList]
  const sortRegisterBhkschList = [...that.basicBhkitmcombiList]
  if (that.$msSm.md5(JSON.stringify(sortBhkschList.sort(CommonJS.compare('rid')))) === that.$msSm.md5(JSON.stringify(sortRegisterBhkschList.sort(CommonJS.compare('rid'))))) {
    flag = true
  }
  return flag
}

export default { setVuexBhkcombiList, portfolioSame }
