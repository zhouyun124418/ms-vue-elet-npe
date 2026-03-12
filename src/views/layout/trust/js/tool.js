// 新增/修改委托协议方法
const addOrModifyCrptentagreeup = (
  params = {
    ...that.msFrom
  },
  that
) => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.postJson(that.api + '/npe/addOrModifyCrptentagree-1', params, true, true, addOrModifyCrptentagree, that.error, { that })
}
const addOrModifyCrptentagree = (data, { that }) => {
  if (data.type === '00') {
    that.$msSystem.message(data.mess, 'success')
    that.dialogVisible = false
    that.eventSearch()
  } else if (data.type === '99') {
    that.$msSystem.notify('错误', data.mess, 'error')
  } else {
    that.$msSystem.notify('错误', data.mess, 'error')
  }
  that.$store.commit('ROUTER_LOADING', true)
}
export default {
  // 新增/修改委托协议
  addOrModifyCrptentagreeup
}
