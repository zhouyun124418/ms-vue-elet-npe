<template>
  <div class="select-work-state-index">
    <el-select ref="gain" class="ms-select select-work-state-select" popper-class="ms-select-popper select-work-state-select-popper" slot="reference" v-model="peType" filterable placeholder="" :clearable="clearable" :disabled="disabled">
      <el-option v-if="!peTypeList.length" value="">
        <div class="select-work-state-select-list-no">
          <i class="el-icon-warning" />
          未查询到相关记录
        </div>
      </el-option>
      <el-option v-for="item in peTypeList" :key="item.key" :label="item.value" :value="item.key">
        <span style="float: left">{{ item.value }}</span>
      </el-option>
    </el-select>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
export default {
  name: 'SelectMedicalTypeIndex',
  model: {
    prop: 'value',
    event: 'change'
  },
  props: {
    value: { type: Number },
    disabled: {
      type: Boolean,
      default: false
    },
    clearable: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      peTypeList: [],
      peType: this.value
    }
  },
  watch: {
    peType(newValue) {
      this.$emit('change', newValue)
    }
  },
  created() {},
  mounted() {
    Tools.peTypeList(this, data => {
      this.peTypeList = data
    })
  },
  methods: {
    // 设置回显
    setPeType(peType) {
      this.peType = peType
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
