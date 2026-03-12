<template>
  <div class="registration-management-children-index">
    <el-dialog custom-class="ms-dialog ms-dialog-drag standard-dialog" title="批量结果导入" :visible.sync="childrenVisible" top="5vh" v-if="refresh" :close-on-click-modal="false" v-el-drag-dialog width="80%">
      <div class="registration-management-children-index-content">
        <div class="registration-management-children-index-content-contentner">
          <children-import-index ref="childrenImport"></children-import-index>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import ChildrenImportIndex from './import/Index.vue'
import ToolsA from './import/js/toolA'
export default {
  name: 'RegistrationManagementChildrenIndex',
  data() {
    return {
      asignList: [],
      bhkList: [],
      childrenVisible: false,
      refresh: false
    }
  },
  components: { ChildrenImportIndex },
  mounted() {
    ToolsA.setThat(this)
  },
  methods: {
    // 打开弹框
    setShow() {
      this.childrenVisible = true
      this.refresh = true
      this.activeIndex = 0
      this.$refs.childrenImport && this.$refs.childrenImport.setClear()
    }
  }
}
</script>

<style lang="less" scoped>
.registration-management-children-index {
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
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
    font-size: 12px;
    &-step {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 50px;
      border-bottom: 1px solid #c6cfde;
      &-item {
        display: flex;
        align-items: center;
        height: 50px;
        &.default {
          .step-number {
            color: #1ca06a;
          }
          .step-tip {
            color: #007f4c;
          }
        }
        &.active {
          .step-number {
            color: #fff;
            background: #1ca06a;
          }
          .step-tip {
            color: #007f4c;
          }
          .step-line {
            background: #1ca06a;
          }
        }
        .step-number {
          width: 28px;
          height: 28px;
          margin-right: 6px;
          font-family: HelveticaNeue, HelveticaNeue-Bold;
          font-size: 15px;
          font-weight: 700;
          line-height: 26px;
          color: #c6d1e0;
          text-align: center;
          border: 1px solid;
          border-radius: 50%;
        }
        .step-tip {
          font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
          font-size: 14px;
          font-weight: 500;
          color: #99adc5;
        }
        .step-line {
          width: 83px;
          height: 2px;
          margin: 0 6px;
          background: #c6d1e0;
          border-radius: 1px;
        }
      }
    }
    &-contentner {
      flex: 1;
      height: 0;
    }
  }
}
</style>
