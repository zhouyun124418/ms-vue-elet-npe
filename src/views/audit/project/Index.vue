<template>
  <div class="audit-management-project-index">
    <div class="audit-management-project-index-top">
      <div class="wake" v-if="reason">
        <i class="el-icon-info"></i>
        <div>驳回原因:{{ reason }}</div>
      </div>
      <div class="audit-management-project-index-info">
        <div class="info-row">
          <span class="info-row-label" v-if="$parent.tab === '2'">缴费单位</span>
          <span class="info-row-value" v-if="$parent.tab === '2'">{{ payUnit }}</span>
          <span class="info-row-label">减免类别</span>
          <span class="info-row-value">{{ ymType }}</span>
        </div>
        <div class="info-row">
          <span class="info-row-label">协议金额</span>
          <span class="info-row-amount">¥ {{ xyAmount }}</span>
          <el-divider direction="vertical"></el-divider>
          <span class="info-row-label">减免金额</span>
          <span class="info-row-amount">¥ {{ jmAmount }}</span>
          <el-divider direction="vertical"></el-divider>
          <span class="info-row-label">应收金额</span>
          <span class="info-row-amount">¥ {{ ysAmount }}</span>
        </div>
        <div class="info-row">
          <span class="info-row-label">备注</span>
          <span class="info-row-value">{{ rmk }}</span>
        </div>
      </div>
    </div>
    <div class="ms-assembly">
      <ms-subtitle title="待减免项目"></ms-subtitle>
    </div>
    <div class="audit-management-project-index-table">
      <el-table class="ms-table" row-key="rid" height="100%" :data="showChgsubList" border stripe>
        <template slot="empty">
          <empty-index style="margin-top: 50px !important;" :type="2"></empty-index>
        </template>
        <el-table-column prop="chgitmName" header-align="center" align="left" label="收费项目"></el-table-column>
        <el-table-column prop="benchPrice" width="100" header-align="center" align="center" label="单价"></el-table-column>
        <el-table-column prop="cnum" width="100" header-align="center" align="center" label="数量"></el-table-column>
        <el-table-column prop="progAgreeAmount" width="100" header-align="center" align="center" label="协议金额"></el-table-column>
        <el-table-column prop="reduDiscnt" width="100" header-align="center" align="center" label="折扣率(%)">
          <template slot-scope="scope">
            <div class="ms-content">{{ scope.row.reduDiscnt }}</div>
            <el-input style="display:none;width:100% !important" class="ms-input" placeholder="请输入" v-model="scope.row.reduDiscnt" @blur="eventInputBlur(scope.row, 1, $event)" @input="EventInputChange(scope.row, 1)" @keyup.enter="eventInputBlur(scope.row, 1, $event)"></el-input>
          </template>
        </el-table-column>
        <el-table-column prop="reduAmount" width="100" header-align="center" align="center" label="减免金额">
          <template slot-scope="scope">
            <div class="ms-content">{{ scope.row.reduAmount }}</div>
            <el-input style="display:none;width:100% !important" class="ms-input" placeholder="请输入" v-model="scope.row.reduAmount" @input="EventInputChange(scope.row, 2)" @blur="eventInputBlur(scope.row, 2, $event)" @keyup.enter="eventInputBlur(scope.row, 2, $event)"></el-input>
          </template>
        </el-table-column>
        <el-table-column prop="amoutReceivable" width="100" header-align="center" align="center" label="应收金额">
          <template slot-scope="scope">
            <div class="ms-content">{{ scope.row.amoutReceivable }}</div>
            <el-input style="display:none;width:100% !important" class="ms-input" placeholder="请输入" v-model="scope.row.amoutReceivable" @blur="eventInputBlur(scope.row, 3, $event)" @input="EventInputChange(scope.row, 3)" @keyup.enter="eventInputBlur(scope.row, 3, $event)"></el-input>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script>
import BigNumber from 'bignumber.js'
export default {
  name: 'CreditManagementProjectIndex',
  props: {
    checkedInfo: { type: Object, default: () => {} }
  },
  data() {
    return {
      api: this.$store.state.api,
      jmAmount: '0.00',
      ysAmount: '0.00',
      xyAmount: '0.00',
      ymType: '',
      rmk: '',
      payUnit: '',
      reason: '',
      showChgsubList: []
    }
  },
  watch: {
    checkedInfo: {
      handler(newVal) {
        this.showChg(newVal)
      },
      deep: true
    }
  },
  mounted() {},
  methods: {
    // 个人收费
    showChg(obj) {
      obj = JSON.parse(JSON.stringify(obj))
      this.jmAmount = obj.reduAmountTotal ? obj.reduAmountTotal : '0.00'
      this.ysAmount = obj.amoutReceivableTotal ? obj.amoutReceivableTotal : '0.00'
      this.xyAmount = obj.progAgreeAmountTotal ? obj.progAgreeAmountTotal : '0.00'
      this.ymType = obj.drtsrtName ? obj.drtsrtName : ''
      this.rmk = obj.rmk ? obj.rmk : ''
      this.reason = obj.backReason ? obj.backReason : ''
      this.payUnit = obj.payUnit ? obj.payUnit : ''
      this.showChgsubList = obj.reduceTjBhkchgList ? obj.reduceTjBhkchgList : []
      this.showChgsubList.forEach(item => {
        item.reduDiscnt = new BigNumber(item.reduDiscnt).times(100).toFixed(2)
      })
    }
  }
}
</script>

<style lang="less" scoped>
.audit-management-project-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-top {
    padding: 0 0 8px;
    background: var(--pageBackGroundColor);
    border-bottom: 1px solid #c6cfde;
    .wake {
      display: flex;
      align-items: center;
      padding: 7px 12px;
      background: #f4f9ff;
      box-shadow: 0 1px 8px 0 rgba(195, 212, 231, 0.7);
      i {
        font-size: 16px;
        color: #0060ff;
      }
      div {
        margin-left: 6px;
        font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
        font-size: 12px;
        font-weight: 400;
        line-height: 16px;
        color: #004bc7;
      }
    }
    &-fee {
      font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
      font-size: 16px;
      font-weight: 500;
      line-height: 12px;
      color: #5068a1;
    }
    &-unit {
      font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
      font-size: 12px;
      font-weight: 600;
      line-height: 12px;
      color: #22548c;
      text-align: left;
    }
    &-normal {
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
      font-size: 12px;
      line-height: 12px;
      text-align: left;
    }
    .el-divider el-divider--vertical {
      margin: 0 12px;
    }
  }
  &-info {
    box-sizing: border-box;
    min-height: 70px;
    padding: 0 12px;
    margin-top: 10px;
    font-size: 12px;
    .info-row {
      display: flex;
      align-items: center;
      line-height: 24px;
      .info-row-label {
        margin-right: 10px;
      }
      .info-row-value {
        margin-right: 20px;
        color: #22548c;
      }
      .info-row-amount {
        color: #de4b4b;
      }
    }
  }
  &-title {
    height: 30px;
    padding: 0 12px;
    font-size: 12px;
    line-height: 30px;
    background: #fff;
    box-shadow: 0 2px 4px 0 rgba(0, 0, 0, 0.1), 0 -1px 0 0 #d3dce6 inset;
    &-span {
      font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
      font-weight: 500;
      color: #3953b3;
    }
  }
  &-table {
    flex: 1;
    height: 0;
  }
}
.show-amount-row {
  padding-left: 20px;
  .tip {
    margin-right: 6px;
    color: #22548c;
  }
  .label {
    color: #de4b4b;
  }
}
.select-crpt-select {
  width: 374px !important;
  &-popper {
    min-width: 340px !important;
    .select-crpt-select-list-no {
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
}
.select-payType-select {
  width: 123px !important;
  &-popper {
    min-width: 123px !important;
    .el-select-dropdown__list .el-select-dropdown__item.hover {
      color: #3953b3 !important;
      background: #e9f3ff !important;
    }
  }
}
</style>

<style lang="less">
.el-input-group__append .el-button span {
  font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
  font-size: 12px;
  color: #202937;
}
.calculator-amount {
  width: 32px;
  height: 12px;
  font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
  font-size: 16px;
  font-weight: 500;
  line-height: 12px;
  color: #5068a1;
  text-align: right;
}
.el-divider--vertical {
  margin: 0 12px;
}
.ms-button-operation-32 {
  height: 28px !important;
  margin-left: 3px;
}
</style>
