<template>
  <el-dialog custom-class="ms-dialog" title="规则" width="440px" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="closeDialog" append-to-body>
    <div>
      <div style="padding: 5px 10px;">
        <el-button class="ms-button ms-button-text-icon-28" icon="el-icon-add" @click="addRule" :disabled="tableData.length >= 7">增加</el-button>
      </div>
      <el-table class="ms-table has-height" style="width: 100%;" ref="tableRef" :data="tableData" border stripe>
        <el-table-column label="" width="100" header-align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            {{ scope.$index == 0 ? '主要关键词' : '次要关键词' }}
          </template>
        </el-table-column>
        <el-table-column label="排序依据" min-width="130" header-align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <el-select class="ms-select" popper-class="ms-select-popper" v-model="scope.row.value" placeholder="请选择" clearable>
              <el-option v-for="item in ruleList" :key="item.value" :label="item.name" :value="item.value" :disabled="selectedList.includes(item.value)"></el-option>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="140" header-align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <div>
              <el-button type="text" size="mini" @click="up(scope.$index)" v-if="scope.$index != 0">上移</el-button>
              <el-button type="text" size="mini" @click="down(scope.$index)" v-if="scope.$index != tableData.length - 1">下移</el-button>
              <el-button type="text" size="mini" @click="deleteRow(scope.$index)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="closeDialog">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm">确认</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: 'OrderRuleIndex',
  data() {
    return {
      dialogVisible: false,
      tableData: [],
      ruleList: [],
      api: this.$store.state.api
    }
  },
  computed: {
    selectedList() {
      const result = []
      this.tableData.forEach(item => {
        if (item.value) {
          result.push(item.value)
        }
      })
      return result
    }
  },
  beforeCreate() {},
  created() {
    this.getRuleList()
  },
  mounted() {},
  methods: {
    getRuleList() {
      this.$msSystem.get(this.api + '/npe/getReportOrderList-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.ruleList = res.orderList
      })
    },
    closeDialog() {
      this.dialogVisible = false
    },
    setShow(val) {
      this.tableData = val
      this.dialogVisible = true
    },
    addRule() {
      this.tableData.push({
        value: ''
      })
    },
    up(index) {
      this.tableData = this.swapFixedArrayElements(this.tableData, index, index - 1)
    },
    down(index) {
      this.tableData = this.swapFixedArrayElements(this.tableData, index, index + 1)
    },
    deleteRow(index) {
      this.tableData.splice(index, 1)
    },
    //交换数组元素
    swapFixedArrayElements(arr, index1, index2) {
      const newArr = [...arr]
      const temp = newArr[index1]
      newArr[index1] = newArr[index2]
      newArr[index2] = temp

      return newArr
    },
    confirm() {
      const result = []
      this.tableData.forEach(item => {
        if (item.value) {
          result.push(item.value)
        }
      })
      this.$emit('getData', result.join(','))
      this.tableData = []
      this.closeDialog()
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped></style>
