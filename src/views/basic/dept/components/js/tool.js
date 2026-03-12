/**
 * 处理码表数据为children格式
 */
const generateSimpleCodeOptions = function(params) {
  const result = []
  for (const i in params) {
    //判断是否为顶层节点
    if (params[i].codeLevelNo == '' || params[i].codeLevelNo == undefined || params[i].codeLevelNo == params[i].codeNo) {
      //转换成el-Cascader可以识别的数据结构
      const parent = {
        label: params[i].codeName,
        value: params[i].codeNo
      }
      //获取子节点
      const childrens = getSimpleCodeChilds(params[i].codeNo, params)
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
const getSimpleCodeChilds = function(parentCodeLevelNo, params1) {
  const childs = []
  //循环获取子节点
  for (const m in params1) {
    const codeLevelNo = parentCodeLevelNo + '.' + params1[m].codeNo
    if (params1[m].codeLevelNo == codeLevelNo) {
      const child1 = {
        label: params1[m].codeName,
        value: params1[m].codeNo
      }
      //获取子节点
      const childrens = getSimpleCodeChilds(params1[m].codeNo, params1)
      if (verifyIsNotBlank(childrens)) {
        child1.children = childrens
      }
      childs.push(child1)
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

// 获取科室树形列表
const getTreeDataList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  return new Promise(resolve => {
    that.$msSystem.get(that.api + '/npe/getDeptLeftList-1', {}, true, true, res => {
      that.$store.commit('ROUTER_LOADING', false)
      if (res.type !== '00') return that.$msSystem.message(res.mess, 'error')
      const arr = addTreeOnlyKey(that, res.deptList)
      resolve(arr)
    })
  })
}

export default { generateSimpleCodeOptions, getTreeDataList }

// 添加唯一值
const addTreeOnlyKey = (that, data) => {
  for (const i in data) {
    if (!data[i].uid) {
      data[i].uid = that.parentUid + data[i].rid
    } else {
      that.parentUid = data[i].uid
    }
    if (data[i].children) {
      addTreeOnlyKey(that, data[i].children)
    }
  }
  return data
}
