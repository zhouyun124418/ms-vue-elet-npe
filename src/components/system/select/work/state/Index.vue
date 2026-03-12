<template>
  <div class="select-work-state-index">
    <el-select ref="gain" class="ms-select select-work-state-select" popper-class="ms-select-popper select-work-state-select-popper" slot="reference" v-model="workState" filterable placeholder="" clearable>
      <el-option v-if="!wrkstaList.length" value="">
        <div class="select-work-state-select-list-no">
          <i class="el-icon-warning" />
          未查询到相关记录
        </div>
      </el-option>
      <el-option v-for="item in wrkstaList" :key="item.rid" :label="item.wrksta" :value="item.wrkstaCode">
        <span style="float: left">{{ item.wrksta }}</span>
      </el-option>
    </el-select>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'SelectWorkStateIndex',
  model: {
    prop: 'value',
    event: 'change'
  },
  props: {
    value: { type: String, value: '' }
  },
  data() {
    return {
      api: this.$store.state.api,
      wrkstaList: [],
      workState: this.value
    }
  },
  watch: {
    workState(newValue) {
      this.$emit('change', newValue)
    }
  },
  async created() {
    let wrkstaListStr = await this.$msJsStore.getJsStore(CodeEnum.WORK_STATE.key)
    if (!this.verifyIsBlank(wrkstaListStr)) {
      this.wrkstaList = JSON.parse(wrkstaListStr)
    } else {
      this.getAllWrkstaList()
    }
  },
  mounted() {},
  methods: {
    getAllWrkstaList() {
      this.$store.commit('ROUTER_LOADING', true)
      let data = {}
      this.$msSystem.get(this.api + '/npe/getAllWrkstaList-1', data, true, true, this.getAllWrkstaListSuccess, this.error)
    },
    async getAllWrkstaListSuccess(data) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        this.wrkstaList = data.wrkstaList || []
        await this.$msJsStore.addJsStore([{ key: CodeEnum.WORK_STATE.key, value: JSON.stringify(data.wrkstaList) }])
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    // 验证值是否为空
    verifyIsBlank: function(value) {
      if (value === undefined || value === null || value.length === 0 || typeof value === 'undefined') {
        return true
      }
      return false
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  }
}
</script>

<style lang="less" scoped>
.select-work-state-index {
  white-space: nowrap !important;
  .select-work-state-select {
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
.select-work-state-select-popper {
  min-width: 340px !important;
  .select-work-state-select-list-no {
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
