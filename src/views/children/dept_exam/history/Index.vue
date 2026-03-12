<template>
  <div class="children-history-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="详细信息" width="960px" :visible.sync="dialogVisible" :close-on-click-modal="false" v-el-drag-dialog top="5vh" @close="modelClose">
      <div class="info-detail-index-content">
        <div class="info-detail-index-content-box">
          <div class="tab-box">
            <div class="tab-box-btn" v-show="isShowTabOne" :class="{ _active: tabType === 0 }" @click="tabTypeChange(0)">历史问诊</div>
            <div class="tab-box-btn" v-show="isShowTabTwo" :class="{ _active: tabType === 1 }" @click="tabTypeChange(1)">历史检查</div>
            <div class="tab-box-btn" v-show="isShowTabThree" :class="{ _active: tabType === 2 }" @click="tabTypeChange(2)">历史主检</div>
          </div>
          <history-bhk-record-index ref="bhkRecord" :empId="empId" v-if="tabType === 0"></history-bhk-record-index>
          <history-dept-record-index ref="deptRecord" :empId="empId" v-if="tabType === 1" v-bind="$attrs" v-on="$listeners" @setClose="setClose"></history-dept-record-index>
          <history-inspe-record-index ref="inspeRecord" :empId="empId" v-if="tabType === 2"></history-inspe-record-index>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import HistoryBhkRecordIndex from '@/views/dept_exam/components/history_bhk_record/Index.vue'
import HistoryDeptRecordIndex from '@/views/dept_exam/components/history_dept_record/Index.vue'
import HistoryInspeRecordIndex from '@/views/dept_exam/components/history_inspe_record/Index.vue'
export default {
  name: 'ChildrenHistoryIndex',
  components: {
    HistoryBhkRecordIndex,
    HistoryDeptRecordIndex,
    HistoryInspeRecordIndex
  },
  props: {
    isShowTabOne: {
      type: Boolean,
      default: true
    },
    isShowTabTwo: {
      type: Boolean,
      default: true
    },
    isShowTabThree: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      dialogVisible: false,
      tabType: 0,
      empId: ''
    }
  },
  beforeCreate() {},
  mounted() {},
  methods: {
    // 打开问诊|历史弹框
    setShow(tabType, empId) {
      this.dialogVisible = true
      this.tabType = tabType || 0
      this.empId = empId || ''
    },
    // tab切换
    tabTypeChange(type) {
      this.tabType = type
    },
    // 关闭
    modelClose() {
      this.tabType = ''
      // this.$refs.deptRecord && this.$refs.deptRecord.clearSelect()
    },
    setClose() {
      this.dialogVisible = false
    }
  }
}
</script>

<style lang="less" scoped>
.children-history-index {
  //display: flex;
  //flex-direction: column;
  //width: 100%;
  //height: 100%;
  .info-detail-index-content {
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    padding: 20px 12px 12px;
    &-box {
      position: relative;
      display: flex;
      width: 100%;
      height: 100%;
      border: 1px solid rgba(198, 207, 222, 1);
      border-radius: 3px;
      .tab-box {
        position: absolute;
        left: 50%;
        z-index: 99;
        display: flex;
        padding: 2px;
        font-size: 12px;
        background: rgba(237, 240, 241, 1);
        border: 1px solid rgba(198, 207, 222, 1);
        border-radius: 4px;
        transform: translate(-50%, -50%);
        &-btn {
          width: 75px;
          height: 28px;
          line-height: 28px;
          text-align: center;
          cursor: pointer;
          border: 1px solid transparent;
          &._active {
            color: rgba(57, 83, 179, 1);
            background: linear-gradient(180deg, rgba(255, 255, 255, 1) 0%, rgba(242, 247, 249, 1) 100%);
            border: 1px solid rgba(0, 0, 0, 0.1);
            box-shadow: 0 1px 1px 0 rgba(0, 0, 0, 0.11);
          }
        }
      }
      &-aside {
        display: flex;
        flex-direction: column;
        width: 200px;
        height: 100%;
        border-right: 1px solid #c6cfde;
        /deep/ .ms-table {
          .el-table__row {
            .cell {
              padding: 0 !important;
            }
          }
          .iconfont {
            position: absolute;
            top: -8px;
            left: -2px;
            color: rgba(255, 152, 75, 1);
          }
        }
        > div {
          display: flex;
          flex-direction: column;
          height: 50%;
        }
        .department-name {
          display: flex;
          justify-content: space-between;
          .name {
            flex: 1;
            width: 0;
          }
        }
      }
      &-content {
        flex: 1;
        width: 0;
        height: 100%;
        .wrap {
          box-sizing: border-box;
          width: 100%;
          height: 100%;
          padding-top: 20px;
          background: rgba(242, 247, 249, 1);
        }
      }
    }
  }
}
</style>
