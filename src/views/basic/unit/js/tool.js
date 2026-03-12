/**
 * 处理码表数据为children格式
 */
const generateSimpleCodeOptions = function(params) {
  const result = []
  for (const i in params) {
    //判断是否为顶层节点
    if (params[i].codeNo == params[i].codeLevelNo) {
      //转换成el-Cascader可以识别的数据结构
      const parent = {
        label: params[i].codeName,
        value: params[i].codeNo,
        disabled: params[i].disabled
      }
      //获取子节点
      const childrens = getSimpleCodeChilds(params[i].codeLevelNo, params)
      if (verifyIsNotBlank(childrens)) {
        parent.children = childrens
      }
      result.push(parent)
    }
  }
  return result
}
/**
 * 获取码表CodeLevelNo下面的子数据
 */
const getSimpleCodeChilds = function(parentCodeLevelNo, array) {
  const childs = new Array()
  //循环获取子节点
  for (const i in array) {
    const codeLevelNo = parentCodeLevelNo + '.' + array[i].codeNo
    if (array[i].codeLevelNo == codeLevelNo) {
      childs.push({
        label: array[i].codeName,
        value: array[i].codeNo,
        disabled: array[i].disabled
      })
    }
  }
  //获取子节点的子节点
  for (const i in childs) {
    //递归获取子节点
    const newParentCodeLevelNo = parentCodeLevelNo + '.' + childs[i].value
    const childscopy = getSimpleCodeChilds(newParentCodeLevelNo, array)
    if (childscopy.length > 0) {
      childs[i].children = childscopy
    }
  }
  return childs
}

/**
 * 验证值是否为空
 * */
const verifyIsBlank = function(value) {
  if (value === undefined || value === null || value.length === 0 || typeof value === 'undefined') {
    return true
  }
  return false
}
/**
 * 验证值是否不为空
 * */
const verifyIsNotBlank = function(value) {
  return !verifyIsBlank(value)
}

// 获取当前登录人所在机构的地区编码-截取到市
const subZoneCode = (that, users) => {
  const zoneCode = !users.ifSuperAdmin ? (users.fkByUnitId && users.fkByUnitId.fkByZoneId && users.fkByUnitId.fkByZoneId.zoneCode12) || '000000000000' : '000000000000'
  // 截取到市 `${that.$msSystem.subZoneCode12(zoneCode, 1)}0000000000`
  return zoneCode
  //
}

export default { generateSimpleCodeOptions, subZoneCode }
