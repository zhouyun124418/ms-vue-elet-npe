<template>
  <div class="select-medical-plan-index">
    <el-select ref="gain" class="ms-select select-medical-plan-select" popper-class="ms-select-popper select-medical-plan-popper" slot="reference" v-model="packageRid" filterable :placeholder="placeholder" clearable multiple collapse-tags>
      <el-option v-if="!packgeList.length" value="">
        <div class="select-medical-plan-select-list-no">
          <i class="el-icon-warning" />
          未查询到相关记录
        </div>
      </el-option>
      <el-option v-for="item in packgeList" :key="item.rid" :label="item.progName" :value="item.rid">
        <span style="float: left">{{ item.progName }}</span>
      </el-option>
    </el-select>
  </div>
</template>

<script>
export default {
  name: 'SelectMedicalPlanIndex',
  model: {
    prop: 'values',
    event: 'change'
  },
  props: {
    placeholder: {
      type: String,
      default: '请选择'
    },
    ginsengInfo: {
      type: Object,
      default: () => ({})
    },
    values: { type: Array, default: () => {} }
  },
  data() {
    return {
      api: this.$store.state.api,
      packageRid: this.values,
      packgeList: []
    }
  },
  watch: {
    packageRid: {
      handler(v) {
        this.$emit('change', v)
      },
      deep: true,
      immediate: true
    },
    ginsengInfo: {
      handler(v) {
        // if (!v?.crptId && (!v?.peType || (v?.peType && !v?.peType.length))) return
        this.getCrptAndCurrencyBhkSchList()
      },
      deep: true,
      immediate: true
    }
  },
  created() {},
  mounted() {},
  methods: {
    // 获取套餐列表
    getCrptAndCurrencyBhkSchList() {
      this.$store.commit('ROUTER_LOADING', true)
      const data = JSON.parse(JSON.stringify(this.ginsengInfo))
      if (data.peType) {
        data.peTypeList = data.peType
        delete data.peType
      }
      delete data.bhkCode
      if (data.peTypeList && data.peTypeList.length) {
        data.peTypeList = data.peTypeList.join(',')
      }
      this.$msSystem.get(this.api + '/npe/getCrptAndCurrencyBhkSchList-1', data, true, true, this.getCrptAndCurrencyBhkSchListSuccess, this.error)
    },
    getCrptAndCurrencyBhkSchListSuccess(data) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        const crpSchList = data.crpSchList || []
        const currencySchList = data.currencySchList || []
        this.packgeList = crpSchList.concat(currencySchList)
        this.dealList()
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    // 数据处理
    dealList() {
      if (this.verifyIsBlank(this.packgeList) || this.verifyIsBlank(this.packageRid)) {
        this.packageRid = []
      }
      const arr = []
      this.packageRid.forEach(item => {
        const index = this.packgeList.findIndex(pa => {
          return pa.rid === item
        })
        if (index < 0) {
          arr.push(item)
        }
      })
      this.packageRid = this.packageRid.filter(it => !arr.includes(it))
      this.packgeList.forEach(item => {
        item.progName = item.progName + (item.workStateName ? '/' + item.workStateName : '')
      })
    },
    // 验证值是否为空
    verifyIsBlank: function(value) {
      if (value === undefined || value === null || value.length === 0 || typeof value === 'undefined') {
        return true
      }
      return false
    },
    // 设置回显
    setPackageRid(rids) {
      this.packageRid = rids
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  }
}
</script>

<style lang="less" scoped>
.select-medical-plan-index {
  white-space: nowrap !important;
  .select-medical-plan-select {
    width: 256px !important;
    .el-input {
      .el-input__inner {
        width: 256px !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
        border-top-right-radius: 0 !important;
        border-bottom-right-radius: 0 !important;
      }
    }
  }
}
.select-medical-plan-popper {
  min-width: 340px !important;
  .select-medical-plan-select-list-no {
    font-weight: 400;
    line-height: 30px;
    color: #999;
    text-align: center !important;
    text-align: left;
    .el-icon-warning {
      color: #faad14;
    }
  }
  .el-select-dropdown__list .el-select-dropdown__item.hover {
    color: #3953b3 !important;
    background: #e9f3ff !important;
  }
}
/deep/.el-select__tags {
  max-width: unset !important;
}
/deep/.el-select .el-tag {
  max-width: 185px;
}
</style>

<style lang="less"></style>
