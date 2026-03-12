<template>
  <el-dialog custom-class="ms-dialog standard-dialog" v-el-drag-dialog title="总结报告编制" width="80%" :visible.sync="dialogVisible" :close-on-click-modal="false" top="5vh" @close="closeDialog">
    <div class="child-window-index">
      <div class="child-window-index-content">
        <cpmponents-index ref="cpmponentsIndexRef" @closeDialog="closeDialog" :sign="sign" :rid="rid" v-on="$listeners" />
      </div>
    </div>
  </el-dialog>
</template>

<script>
import CpmponentsIndex from '@/views/report/compile/components/index.vue'
export default {
  name: 'ChildrenReportIndex',
  components: { CpmponentsIndex },
  data() {
    return {
      dialogVisible: false,
      sign: false,
      rid: ''
    }
  },
  beforeCreate() {},
  mounted() {},
  methods: {
    closeDialog() {
      this.dialogVisibl = false
      this.$parent.isShow = false
      if (this.$refs.cpmponentsIndexRef.flage) {
        this.$emit('eventSearch')
      }
      this.$refs.cpmponentsIndexRef.flage = false
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
/deep/.ms-dialog {
  min-width: 915px;
}
.child-window-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  // -webkit-app-region: drag !important;
  &-tip {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 34px;
    padding: 0 12px;
    background: #22548c;
    .title {
      font-size: 14px;
      color: #fff;
    }
  }
  &-content {
    flex: 1;
    width: 100%;
    height: 0;
    // -webkit-app-region: no-drag !important;
  }
}
</style>
