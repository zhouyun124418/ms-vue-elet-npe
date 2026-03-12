export default {
  state: {
    simpleCodeInfo: {},
  },
  mutations: {
    SET_SIMPLE_CODE_LIST: (state, data) => {
      const obj = {}
      data.codeTypeCodes.split(',').map(value => {
        obj[`s${value}`] = []
        data.simpleCodeList.map(item => {
          if (item.codeTypeCode === value) {
            obj[`s${value}`].push(item)
          }
        })
      })
      state.simpleCodeInfo = obj
    },
  },
  actions: {
    simpleCodeList({ commit }, codeTypeCodes) {
      this._vm.$msSystem.get(process.env.VUE_APP_API + '/systematic/getSimpleCodeListByCodeTypeCodes-0', { codeTypeCodes }, false, true, data => {
        commit('SET_SIMPLE_CODE_LIST', { simpleCodeList: data.simpleCodeList || [], codeTypeCodes })
      })
    },
  },
}
