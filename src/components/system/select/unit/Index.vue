<template>
  <div class="select-unit-index">
    <el-select ref="gain" class="ms-select select-unit-select" popper-class="ms-select-popper select-unit-select-popper" slot="reference" v-model="crptId" filterable placeholder="" clearable>
      <el-option v-if="!crptList.length" value="">
        <div class="select-unit-select-list-no">
          <i class="el-icon-warning" />
          未查询到相关记录
        </div>
      </el-option>
      <el-option v-for="item in crptList" :key="item.rid" :label="item.crptName" :value="item.rid">
        <span style="float: left">{{ item.crptName }}</span>
      </el-option>
    </el-select>
  </div>
</template>

<script>
export default {
  name: 'SelectUnitIndex',
  model: {
    prop: 'values',
    event: 'change'
  },
  props: {
    values: { type: String, value: '' }
  },
  data() {
    return {
      api: this.$store.state.api,
      crptList: [],
      crptId: this.values
    }
  },
  watch: {
    crptId(newValue) {
      this.$emit('change', newValue)
    }
  },
  created() {
    this.getCrptList()
  },
  mounted() {},
  methods: {
    getCrptList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getCrptList-1', {}, true, true, this.getCrptListSuccess, this.error)
    },
    getCrptListSuccess(data) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        this.crptList = data.crptList || []
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  }
}
</script>

<style lang="less" scoped>
.select-unit-index {
  white-space: nowrap !important;
  .select-unit-select {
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
.select-unit-select-popper {
  min-width: 340px !important;
  .select-unit-select-list-no {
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
</style>

<style lang="less"></style>
