export default {
  methods: {
    dealDefaultDate() {
      // DEPT_DEFAULT_PE_DATE 科室查询默认体检日期
      // DEPT_DEFAULT_RCD_DATE 科室查询默认登记日期
      return new Promise((resolve, reject) => {
        this.$msApiCache.parameterCacheValue(this, 'DEPT_DEFAULT_PE_DATE', parameterValue => {
          if (parameterValue == '' || parameterValue == undefined) return this.$refs['peDateRef'].setDate(undefined, undefined)
          this.$refs['peDateRef'].setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', this.minday[parameterValue], 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
        })
        this.$msApiCache.parameterCacheValue(this, 'DEPT_DEFAULT_RCD_DATE', parameterValue => {
          if (parameterValue == '') {
            this.$refs['rcdDateRef'].setDate(undefined, undefined)
          } else {
            this.$refs['rcdDateRef'].setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', this.minday[parameterValue], 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
          }
          resolve()
        })
      })
    }
  },
  data() {
    return {
      minday: {
        '1': 0,
        '2': 7,
        '3': 30
      }
    }
  }
}
