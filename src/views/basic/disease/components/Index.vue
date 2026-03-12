<template>
  <!-- 项目组合类别 -->
  <div class="insert-index" :style="popoverSelectStyle">
    <el-dropdown class="ms-button-operation-split-32" split-button type="primary" :trigger="trigger" :disabled="disabled" placement="bottom" @command="click">
      插入参数
      <el-dropdown-menu class="ms-button-operation-split-dropdown-32" style="min-width: 120px;" slot="dropdown">
        <el-dropdown-item v-for="item in templateList" :key="item.key" :label="item.value" :command="item.value">{{ item.value }}</el-dropdown-item>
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
      complexRef: 'complex_' + this.$msSystem.uuid(),
      templateList: [
        {
          key: '性别',
          value: '性别'
        },
        {
          key: '年龄',
          value: '年龄'
        },
        {
          key: '婚姻状况',
          value: '婚姻状况'
        }
      ]
    }
  },
  created() {},
  mounted() {},
  computed: {
    popoverSelectStyle() {
      return `width: ${this.innerWidth}px !important;`
    }
  },
  methods: {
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
