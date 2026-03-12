import { CodeEnum } from '@/assets/js/enum.js'

// 点击体检类型赋值
const setPeTypeList = (type, selectList) => {
  let arr = []
  const slectListArr = [...selectList]
  // 体检类型取消勾选
  if (slectListArr.indexOf(type) !== -1) {
    const index = slectListArr.findIndex(item => item === type)
    if (slectListArr.length > 1) {
      slectListArr.splice(index, 1)
    }
    arr = [...slectListArr]
  } else {
    arr = [...slectListArr, type]
  }

  return [...new Set(arr)]
}

// 判断转岗按钮是否显示
const transferVisibel = that => {
  that.peTypeList.map(item => {
    if (item.key === CodeEnum.PE_PROFESSIONAL.key) {
      // 有职业体检类型 显示转岗按钮
      that.visible = true
    }
  })
}

// 设置本地磁盘缓存，存储上一次勾选的体检类型（不包含转岗）
const setDefaultPeTypeList = async that => {
  // 设置磁盘缓存
  await that.$msJsStore.addJsStore([{ key: CodeEnum.PE_CONFIG.key, value: JSON.stringify(that.peSeleckedList) }])
}

// 获取磁盘缓存,默认勾选体检类型
const DefaultPeTypeList = async that => {
  // 获取本地磁盘缓存
  const arr = await that.$msJsStore.getJsStore(CodeEnum.PE_CONFIG.key)
  // 体检类型默认勾选
  that.DefaultpeSeleckedList = !arr ? (that.peTypeList.length ? [that.peTypeList[0].key] : []) : JSON.parse(arr) || []
  that.peSeleckedList = []
  // 根据体检类型过滤默认勾选缓存
  if (that.DefaultpeSeleckedList && that.DefaultpeSeleckedList.length) {
    that.DefaultpeSeleckedList.map(item => {
      const index = that.peTypeList.findIndex(e => e.key === item)
      if (index !== -1) {
        that.peSeleckedList.push(item)
      }
    })
  }
  if (!that.peSeleckedList.length) {
    that.peSeleckedList = that.peTypeList.length && [that.peTypeList[0].key]
  }
  if (that.$msSm.md5(JSON.stringify(that.DefaultpeSeleckedList)) !== that.$msSm.md5(JSON.stringify(that.peSeleckedList))) {
    // 重新设置本地磁盘缓存
    setDefaultPeTypeList(that)
  }
  that.peTypeListChange()
}

// 替换项目组合处理
const handlerReplaceList = that => {
  // 任一替换的项目组合
  that.replaceIfExve = false
  that.replaceIfCollection = false
  if (that.replaceList.length) {
    for (let i = 0, len = that.replaceList.length; i < len; i++) {
      if (that.replaceIfExve && that.replaceIfCollection) {
        break
      }
      // 是否单科录入
      if (that.replaceList[i].ifExve) {
        that.replaceIfExve = true
      }
      // 是否前置完成
      if (that.replaceList[i].ifCollection) {
        that.replaceIfCollection = true
      }
    }
  }
}

// 项目组合处理(非替换)
const handlerExceptDuplicateList = (that, type) => {
  // 获取项目组合（替换除外）
  that.exceptDuplicateList = that.duplicateList.filter(item => !item.ifReplace)
  // 对应体检类型的任一非替换项目组合存在关联的收费项目全部结算或已合成通知单或所属体检流程已录入（是否前置）完成
  that.beReplacedIfSett = false
  that.beReplacedIfChgdhx = false
  that.beReplacedIfExve = false
  that.beReplacedIfCollection = false
  if (that.exceptDuplicateList.length) {
    for (let i = 0, len = that.exceptDuplicateList.length; i < len; i++) {
      const peTpeList = that.exceptDuplicateList[i].workInfoList.map(e => e.peType)
      const index = peTpeList.indexOf(type)
      const containsIndex = that.peSeleckedList.indexOf(type)
      // 是否收费
      if (that.wxScancodeBhksch?.rid != that.exceptDuplicateList[i].bhkschRid && that.exceptDuplicateList[i].ifSett && ((index === -1 && containsIndex === -1) || (index !== -1 && containsIndex !== -1))) {
        that.beReplacedIfSett = true
        break
      }
      // 是否合成通知单
      if (that.exceptDuplicateList[i].ifChgdhx && ((index === -1 && containsIndex === -1) || (index !== -1 && containsIndex !== -1))) {
        that.beReplacedIfChgdhx = true
        break
      }
      // 是否单科录入
      if (that.exceptDuplicateList[i].ifExve && ((index === -1 && containsIndex === -1) || (index !== -1 && containsIndex !== -1))) {
        that.beReplacedIfExve = true
        break
      }
      // 是否前置完成
      if (that.exceptDuplicateList[i].ifCollection && ((index === -1 && containsIndex === -1) || (index !== -1 && containsIndex !== -1))) {
        that.beReplacedIfCollection = true
        break
      }
    }
  }
}

// 左侧按钮移动
const scrollLeftClick = that => {
  const horizontalContent = document.getElementsByClassName('register-pe-index-wrap')[0]
  that.scrollLeftWidth = horizontalContent.scrollLeft
  if (that.scrollLeftWidth === 0) return
  if (that.scrollLeftWidth - that.horizontalWidth < 0) return horizontalContent.scrollTo(0, 0), (that.scrollLeftWidth = 0)
  horizontalContent.scrollTo(that.scrollLeftWidth - that.horizontalWidth, 0)
  that.scrollLeftWidth = horizontalContent.scrollLeft
}
// 右侧按钮移动
const scrollRightClick = that => {
  const horizontalContent = document.getElementsByClassName('register-pe-index-wrap')[0]
  that.scrollLeftWidth = horizontalContent.scrollLeft
  if (that.scrollLeftWidth + that.horizontalWidth === that.horizontalScrollWidth) return
  if (that.scrollLeftWidth + that.horizontalWidth > that.horizontalScrollWidth) return horizontalContent.scrollTo(that.horizontalScrollWidth - that.horizontalWidth, 0)
  horizontalContent.scrollTo(that.scrollLeftWidth + that.horizontalWidth, 0)
  that.scrollLeftWidth = horizontalContent.scrollLeft
}

export default { setPeTypeList, transferVisibel, setDefaultPeTypeList, DefaultPeTypeList, handlerReplaceList, handlerExceptDuplicateList, scrollLeftClick, scrollRightClick }

// 判断体检类型是否互斥
// 公卫
// 职业+放射
// 福利+职业
// 福利+放射
// 福利+职业+放射
// 福利+从业
// 福利+招工
const mutexList = [[CodeEnum.PE_PUBLIC.key], [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key], [CodeEnum.PE_WELFARE.key, CodeEnum.PE_PROFESSIONAL.key], [CodeEnum.PE_WELFARE.key, CodeEnum.PE_RADIATION.key], [CodeEnum.PE_WELFARE.key, CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key], [CodeEnum.PE_WELFARE.key, CodeEnum.PE_EMPLOYED.key], [CodeEnum.PE_WELFARE.key, CodeEnum.PE_HIRE.key]]

// 获取点击的体检类型对应的关系列表
const peTypeListRelation = type => {
  return mutexList.filter(item => item.indexOf(type) !== -1)
}

// 体检类型互斥
const setMutextPeTypeList = (arr, slectListArr, type) => {
  const peTypeList = [...slectListArr, type]
  const fliterList = peTypeListRelation(type)
  for (let i = 0, len = peTypeList.length; i < len; i++) {
    for (let k = 0, len1 = fliterList.length; k < len1; k++) {
      for (let j = 0, len2 = fliterList[k].length; j < len2; j++) {
        if (fliterList[k][j] === peTypeList[i]) {
          arr.push(peTypeList[i])
          break
        }
      }
    }
  }
}
