<template>
  <el-dialog custom-class="ms-dialog" title="条件配置" width="50%" :visible.sync="dialogVisible" :close-on-click-modal="false" @open="dialogOpen" @close="dialogClose" top="5vh">
    <div class="basic-info">
      <el-checkbox-group v-model="checkArr">
        <div class="basic-info-wrap">
          <div class="basic-info-item" v-for="(item, index) in queryList" :key="index">
            <el-checkbox :disabled="enabledcheckArr.includes(item)" :label="item" class="ms-checkbox">{{ item }}</el-checkbox>
          </div>
        </div>
      </el-checkbox-group>
    </div>
    <span slot="footer" class="dialog-footer">
      <template>
        <el-button class="ms-button ms-button-secondary-28" @click="eventOperationSelect(1)">全选</el-button>
        <el-button class="ms-button ms-button-secondary-28" @click="eventOperationSelect(0)">反选</el-button>
        <!-- <el-button class="ms-button ms-button-secondary-28" @click="eventOperationSelect(1)">反选</el-button> -->
      </template>
      <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
      <!-- <el-button class="ms-button ms-button-primary-28" type="primary" @click="eventExport">导出</el-button> -->
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="eventSure">确认</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: '',
  components: {},
  data() {
    return {
      dialogVisible: false,
      queryList: ['组织机构', '企业名称', '体检编号', '部门', '体检类型', '预约日期', '登记日期', '体检日期', '主检日期', '体检科室', '主检医生', '人员姓名', '证件号码', '体检套餐', '体检项目', '接触危害因素', '登记人员', '人员标签', '性别', '复检登记', '收费方式', '结算状态', '体检状态', '复检类型', '发布状态', '体检结果是否包含阳性', '在岗状态', '流转单是否打印', '是否延期'],
      enabledcheckArr: ['组织机构', '企业名称', '体检编号'],
      checkArr: ['组织机构', '企业名称', '体检编号']
    }
  },
  methods: {
    eventOperationSelect(type) {
      if (type) {
        this.checkArr = [...this.queryList]
      } else {
        const disArr = this.queryList.filter(it => !this.checkArr.includes(it))
        this.checkArr = ['组织机构', '企业名称', '体检编号', ...disArr]
      }
    },
    eventSure() {
      this.$msLocalStorage.addLocalStorage('queryStr', JSON.stringify(this.checkArr))
      this.$parent.setQuery()
      this.dialogVisible = false
    },
    dialogOpen() {
      this.checkArr = this.$msLocalStorage.getLocalStorage('queryStr') ? JSON.parse(this.$msLocalStorage.getLocalStorage('queryStr')) : [...this.queryList]
    },
    dialogClose() {}
  }
}
</script>

<style lang="less" scoped>
.basic-info {
  width: 100%;
  height: 100%;
  padding-bottom: 10px;
  &-item {
    box-sizing: border-box;
    width: 33.3%;
    height: 30px;
    padding-left: 60px;
    // border-bottom: 1px solid rgba(227, 231, 237, 1);
    font-size: 12px;
    line-height: 30px;
  }
}
.basic-info-wrap {
  display: flex;
  flex-wrap: wrap;
  padding-top: 8px;
  .basic-info-item {
    /deep/ .ms-checkbox {
      padding: 0 5px;
    }
    &.active {
      .ms-checkbox {
        border: 1px dashed rgba(2, 114, 250, 0.5);
        border-radius: 5px;
      }
    }
  }
}
</style>
