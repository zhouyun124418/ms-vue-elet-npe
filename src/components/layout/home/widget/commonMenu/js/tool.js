// 获取常用菜单集合
const commonlyUsedMenuList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(that.api + '/npe/getUserMenuList-1', {}, true, true, commonlyUsedMenuListSuccess, that.error, that)
}

// 获取权限菜单
const perMenuList = that => {
  const menuList = that.$msSystem.windowTop()['getMenuList']()
  // 处理菜单列表层级
  that.perMenuList = handlerTreeMenuList(that, menuList || []) || []
}

// 常用菜单组件-保存
const commonlyMenuSave = that => {
  if (that.routerLoading) return
  that.$store.commit('ROUTER_LOADING', true)
  const data = {
    commonMenuList: that.confimMenuList.map(item => item.menuCode),
  }
  that.$msSystem.postJson(that.api + '/npe/addOrModifyCommonMenu-1', data, true, true, commonlyMenuSaveSuccess, that.error, that)
}

// 触发监听
const getElementWidth = that => {
  const msMenusHorizontalContent = document.getElementsByClassName('common-menu-index-wrap-menu')[0]
  const msMenuhorizontalScrollWidth = document.getElementsByClassName('common-menu-index-wrap-menu-scroll')[0]
  that.horizontalMenuWidth = msMenusHorizontalContent && msMenusHorizontalContent.offsetWidth
  that.horizontalMenuScrollWidth = msMenuhorizontalScrollWidth && msMenuhorizontalScrollWidth.offsetWidth
  that.scrollLeftMenuWidth = msMenusHorizontalContent && msMenusHorizontalContent.scrollLeft
}

// 左侧按钮移动
const scrollLeftClick = that => {
  const msMenusHorizontalContent = document.getElementsByClassName('common-menu-index-wrap-menu')[0]
  that.scrollLeftMenuWidth = msMenusHorizontalContent.scrollLeft
  if (that.scrollLeftMenuWidth === 0) return
  if (that.scrollLeftMenuWidth - that.horizontalMenuWidth < 0) return msMenusHorizontalContent.scrollTo(0, 0), (that.scrollLeftMenuWidth = 0)
  msMenusHorizontalContent.scrollTo(that.scrollLeftMenuWidth - that.horizontalMenuWidth, 0)
  that.scrollLeftMenuWidth = msMenusHorizontalContent.scrollLeft
}
// 右侧按钮移动
const scrollRightClick = that => {
  const msMenusHorizontalContent = document.getElementsByClassName('common-menu-index-wrap-menu')[0]
  that.scrollLeftMenuWidth = msMenusHorizontalContent.scrollLeft
  if (that.scrollLeftMenuWidth + that.horizontalMenuWidth === that.horizontalMenuScrollWidth) return
  if (that.scrollLeftMenuWidth + that.horizontalMenuWidth > that.horizontalMenuScrollWidth) return false
  msMenusHorizontalContent.scrollTo(that.horizontalMenuScrollWidth - that.horizontalMenuWidth, 0)
  msMenusHorizontalContent.scrollTo(that.scrollLeftMenuWidth + that.horizontalMenuWidth, 0)
  that.scrollLeftMenuWidth = msMenusHorizontalContent.scrollLeft
}

export default { commonlyUsedMenuList, perMenuList, commonlyMenuSave, getElementWidth, scrollLeftClick, scrollRightClick }

// 获取常用菜单集合
const commonlyUsedMenuListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    // 常用菜单、角色菜单，菜单编码
    const menuCodes = data.menuInfo && data.menuInfo.commonMenuList && data.menuInfo.commonMenuList.length ? data.menuInfo.commonMenuList : (data.menuInfo && data.menuInfo.roleMenuList) || []
    that.menuCodeList = that.$msSystem.windowTop()['toMenuList'](menuCodes)
    that.confimMenuList = that.menuCodeList && that.menuCodeList.length ? JSON.parse(JSON.stringify(that.menuCodeList)) : []
    // 获取左右按钮监听
    getElementWidth(that)
    that.timeStamp = new Date().valueOf()
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 递归处理菜单层级
const handlerTreeMenuList = (that, menuList) => {
  if (!menuList.length) return
  let result = []
  for (let i = 0, len = menuList.length; i < len; i++) {
    if (menuList[i].menuNotice && menuList[i].menuNotice.split('.').length === 1) {
      // 一级
      menuList[i].children = []
      menuList[i].pyxName = that.$msBases.pyCamelChars(menuList[i].menuTitle)
      result.push(menuList[i])
    } else if (menuList[i].menuNotice && menuList[i].menuNotice.split('.').length === 2) {
      // 二级
      const index = result.findIndex(e => e.menuNotice === menuList[i].menuNotice.split('.')[0])
      if (index !== -1 && index !== undefined) {
        menuList[i].pyxName = that.$msBases.pyCamelChars(menuList[i].menuTitle)
        if (menuList[i].menuType === 0) {
          menuList[i].children = []
        }
        result[index].children.push(menuList[i])
      }
    } else if (menuList[i].menuNotice && menuList[i].menuNotice.split('.').length === 3) {
      // 三级
      result.map((e, idx) => {
        if (e.children && e.children.length) {
          const index = e.children.findIndex(e1 => {
            const arr = menuList[i].menuNotice.split('.')
            const menuNotice = arr[0] + '.' + arr[1]
            return menuNotice === e1.menuNotice
          })
          if (index !== -1 && index !== undefined) {
            menuList[i].pyxName = that.$msBases.pyCamelChars(menuList[i].menuTitle)
            result[idx].children[index].children.push(menuList[i])
          }
        }
      })
    }
  }
  return result
}

// 保存
const commonlyMenuSaveSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    // that.$msSystem.message(`${data.mess}`, 'success')
    // 刷新常用菜单展示
    commonlyUsedMenuList(that)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}
