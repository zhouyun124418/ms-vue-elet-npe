<template>
  <!-- 项目组合类别 -->
  <div class="insert-index" :style="popoverSelectStyle">
    <el-dropdown class="ms-button-operation-split-32" split-button type="primary" :trigger="trigger" :disabled="disabled" placement="bottom" @command="click">
      插入变量
      <el-dropdown-menu class="ms-button-operation-split-dropdown-32" style="min-width: 120px;" slot="dropdown">
        <el-dropdown-item v-for="item in templateList" :key="item.code" :label="item.name" :command="item.name">{{ item.name }}</el-dropdown-item>
      </el-dropdown-menu>
    </el-dropdown>
  </div>
</template>

<script>
export default {
  name: 'InsertIndex',
  props: {
    innerWidth: { type: Number, required: false, default: 94 },
    trigger: { type: String, required: false, default: 'hover' },
    disabled: { type: Boolean, required: false, default: false }
  },
  data() {
    return {
      api: this.$store.state.api,
      complexRef: 'complex_' + this.$msSystem.uuid(),
      templateList: []
    }
  },
  created() {
    this.getConstantList()
  },
  mounted() {},
  computed: {
    popoverSelectStyle() {
      return `width: ${this.innerWidth}px !important;`
    }
  },
  methods: {
    getConstantList() {
      this.$msSystem.get(
        this.api + '/npe/getConstantList-1',
        {},
        true,
        true,
        res => {
          if (res.type === '00') {
            this.templateList = res.constants
          }
        },
        this.onError
      )
    },
    click(value) {
      this.$emit('eventChange', value)
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.insert-index {
  display: inline-block;
  .ms-button-operation-split-32.el-dropdown {
    /deep/.el-button--primary:first-of-type {
      padding: 0 12px !important;
    }
  }
}
</style>

<style lang="less"></style>
