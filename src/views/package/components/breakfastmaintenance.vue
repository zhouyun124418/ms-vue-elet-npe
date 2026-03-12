<template>
  <div class="breakfast-maintenance-index">
    <el-dialog class="dialog" custom-class="ms-dialog standard-dialog" title="早餐维护" width="960px" :visible.sync="itemVisible" :close-on-click-modal="false" @opened="bhkItmOpened" @close="closeDialog" top="5vh" v-el-drag>
      <div class="breakfast-maintenance-index-container">
        <div class="breakfast-maintenance-index-container-search">
          <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent>
            <div style="margin-top:10px">
              <!-- 序号 -->
              <el-form-item
                label-width="75px"
                label="序号"
                prop="num"
                :rules="[
                  {
                    required: true,
                    validator: (rule, value, callback) => {
                      return $msValidate.message(rule, value, callback, '请输入序号')
                    },
                    trigger: ['change', 'blur']
                  }
                ]"
              >
                <el-input class="ms-input" v-model="msForm.num" clearable :disabled="isdisabled"></el-input>
              </el-form-item>
              <!-- 早餐名称 -->
              <el-form-item
                label-width="75px"
                label="早餐名称"
                prop="breakfastName"
                :rules="[
                  {
                    required: true,
                    validator: (rule, value, callback) => {
                      return $msValidate.message(rule, value, callback, '请输入早餐名称')
                    },
                    trigger: ['change', 'blur']
                  }
                ]"
              >
                <el-input class="ms-input" v-model="msForm.breakfastName" clearable :disabled="isdisabled"></el-input>
              </el-form-item>
              <!-- 等级 -->
              <el-form-item
                label-width="52px"
                label="等级"
                prop="breakfastLevel"
                :rules="[
                  {
                    required: false,
                    validator: (rule, value, callback) => {
                      return $msValidate.message(rule, value, callback, '请输入等级')
                    },
                    trigger: ['change', 'blur']
                  },
                  {
                    validator: (rule, value, callback) => {
                      validatorfees(value, callback)
                    },
                    trigger: ['change', 'blur']
                  }
                ]"
              >
                <el-input class="ms-input" v-model="msForm.breakfastLevel" clearable :disabled="isdisabled"></el-input>
              </el-form-item>
            </div>
            <div>
              <!-- 收费项目 -->
              <el-form-item
                label-width="75px"
                label="收费项目"
                prop="chgitmId"
                :rules="[
                  {
                    required: true,
                    validator: (rule, value, callback) => {
                      return $msValidate.message(rule, value, callback, '请选择收费项目')
                    },
                    trigger: ['change', 'blur']
                  }
                ]"
              >
                <ms-select-business :ref="selectBusinessListRef" dataPyxNameFiled="pyxName" dataKeyField="rid" dataLabelField="chgitmName" :disabled="isdisabled" @eventChange="eventChange"></ms-select-business>
              </el-form-item>
              <!-- 停用 -->
              <el-form-item label-width="75px" label="状态">
                <!-- <el-checkbox class="ms-checkbox" v-model="msForm.ifEnable" :disabled="isdisabled"></el-checkbox> -->
                <el-radio-group class="ms-radio-group" v-model="msForm.ifEnable">
                  <el-radio class="ms-radio" :label="true">停用</el-radio>
                  <el-radio class="ms-radio" :label="false">启用</el-radio>
                </el-radio-group>
              </el-form-item>

              <!-- <el-button class="ms-button ms-button-text-icon-28" icon="el-icon-edit" style="margin-left:1px;" @click="addbreakfast">添加</el-button> -->
              <el-button v-if="$msValidate.checkbtns('b5aece25ba28436e')" class="ms-button ms-button-primary-28" type="primary" style="margin-left:204px;" @click="addbreakfast">添加</el-button>
            </div>
          </el-form>
        </div>
        <div class="breakfast-maintenance-index-container-result">
          <el-table class="ms-table" ref="tableref" style="width: 100%;" height="100%" row-key="num" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" @row-click="rowclick" highlight-current-row :row-class-name="tableRowClassName">
            <template slot="empty">
              <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
            </template>
            <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable">
              <template slot-scope="scope" slot="header">
                <span v-if="header.prop === 'breakfastLevel'" style="display:flex;align-items:center;justify-content:center;">
                  <span>{{ header.label }}</span>
                  <el-tooltip :aa="scope" class="item" content="数字越大，等级越高" placement="top-start">
                    <i class="iconfont icon_td-msgwarn-F" style="color:#409eff!important; margin-left:5px;'"></i>
                  </el-tooltip>
                </span>
                <span v-else>{{ header.label }}</span>
              </template>
              <template slot-scope="scope">
                <!-- 操作 -->
                <template v-if="header.prop === 'operation'">
                  <el-button v-if="!scope.row.ifUsed" class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click.native.stop="deleterow(scope)"></el-button>
                </template>
                <!-- 停用 -->
                <template v-else-if="header.prop === 'ifEnable'">
                  <el-checkbox class="ms-checkbox" v-model="scope.row.ifEnable" disabled></el-checkbox>
                </template>
                <template v-else-if="header.prop === 'chgitmId'">
                  {{ scope.row.fkByChgitmId.chgitmName }}
                </template>
                <template v-else>{{ scope.row[header.prop] }}</template>
              </template>
            </el-table-column>
          </el-table>
          <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="bhkItmCancel">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="bhkItmConfirm">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'BreakfastMaintenanceIndex',
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      itemVisible: false,
      itemNameSearch: null,
      selectBusinessListRef: 'selectBusinessList_' + this.$msSystem.uuid(),
      msForm: {
        num: null,
        breakfastName: null,
        breakfastLevel: null,
        chgitmId: null,
        ifEnable: false,
        fkByChgitmId: {
          chgitmName: null
        }
      },
      rules: {},
      // 表格
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'num', label: '序号', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true, initShow: true },
        { prop: 'breakfastName', label: '早餐名称', width: '400', minWidth: '400', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'breakfastLevel', label: '等级', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'chgitmId', label: '收费项目', width: '400', minWidth: '400', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'ifEnable', label: '停用', width: '70', minWidth: '50', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'operation', label: '操作', width: '70', minWidth: '50', headerAlign: 'center', align: 'center', resizable: false }
      ],
      dataList: [],
      currentrow: null,
      isdisabled: false
    }
  },
  components: {},
  // 方法集合
  methods: {
    bhkItmOpened() {},
    showDialog() {
      this.itemVisible = true
      // 表格列选项初始化
      this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
      this.$nextTick(() => {
        this.getChargeList()
        this.getBreakfastList()
      })
    },
    // 添加
    addbreakfast() {
      this.isdisabled = false
      let maxnum = 0
      let maxlevel = 0
      this.$refs[this.selectBusinessListRef].setEchoDataKey()
      this.dataList.forEach(obj => {
        if (obj.num > maxnum) maxnum = obj.num
        if (obj.breakfastLevel > maxlevel) maxlevel = obj.breakfastLevel
      })
      const obj = {
        rid: '',
        num: +maxnum + 1,
        breakfastName: null,
        breakfastLevel: +maxlevel + 1,
        chgitmId: null,
        ifEnable: false,
        fkByChgitmId: {
          chgitmName: null
        }
      }
      this.dataList.push(obj)
      this.msForm = obj
      this.$refs.tableref.setCurrentRow(obj, true)
    },
    eventChange() {
      const obj = this.$refs[this.selectBusinessListRef].getData()
      this.msForm.chgitmId = obj.rid
      this.msForm.fkByChgitmId.chgitmName = obj.chgitmName
    },
    // 获取早餐维护数据
    getBreakfastList() {
      this.$msSystem.get(this.api + '/npe/getAllBreakfastList-1', {}, true, true, this.breakfastListSuccess)
    },
    breakfastListSuccess(data) {
      if (data.type === '00') {
        this.dataList = data.breakfastList
        this.dataList.forEach(obj => {
          obj.ifEnable = !obj.ifEnable
        })
        if (this.dataList.length > 0) {
          this.msForm = this.dataList[0]
          this.$refs.tableref.setCurrentRow(this.dataList[0], true)
        } else {
          this.isdisabled = true
        }
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
    },
    closeDialog() {
      this.msForm = {}
      this.$refs[this.selectBusinessListRef].setEchoDataKey()
      this.dataList = []
      this.$emit('getBreakfastList')
    },
    // 取消
    bhkItmCancel() {
      this.itemVisible = false
    },
    // 确认
    bhkItmConfirm() {
      this.$refs.msForm.validate(val => {
        if (val) {
          this.$store.commit('ROUTER_LOADING', true)
          const breakfastList = JSON.parse(JSON.stringify(this.dataList))
          breakfastList.forEach(obj => {
            obj.ifEnable = !obj.ifEnable
          })
          this.$msSystem.postJson(this.api + '/npe/addOrModifyBreakfastList-1', { breakfastList }, true, true, this.addOrModifyBreakfastListSuccess, this.onError)
        }
      })
    },
    addOrModifyBreakfastListSuccess(data) {
      if (data.type === '00') {
        this.$msSystem.message(data.mess, 'success')
        this.itemVisible = false
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    tableRowClassName({ row, rowIndex }) {
      row.row_index = rowIndex
    },
    rowclick(row) {
      this.msForm = row
      this.$refs.tableref.setCurrentRow(row, true)
    },
    // 删除
    deleterow(scope) {
      this.dataList.splice(scope.$index, 1)
      if (this.msForm.row_index == scope.$index) {
        if (this.dataList.length > 0) {
          this.rowclick(this.dataList[0])
        } else {
          this.msForm = {}
          this.isdisabled = true
          this.$refs[this.selectBusinessListRef].setEchoDataKey()
        }
      }
    },
    // 获取收费项目
    getChargeList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getChgitmAllList-1', {}, true, true, this.setChargeList, this.onError)
    },
    setChargeList(data) {
      if (data.type === '00') {
        this.$store.commit('ROUTER_LOADING', false)
        this.$refs[this.selectBusinessListRef].setDataList(data.chgitmList)
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    validatorfees(val, callback) {
      const arr = []
      this.dataList.forEach(obj => {
        arr.push(+obj.breakfastLevel)
      })
      const newarr = [...new Set(arr)]
      if (newarr.length !== arr.length) {
        return callback(new Error('等级不能重复'))
      }
      callback()
    }
  },
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {
    'msForm.chgitmId': {
      handler(newV) {
        this.$refs[this.selectBusinessListRef].setEchoDataKey(newV)
      }
    }
  },
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {}
}
</script>

<style lang="less" scoped>
.breakfast-maintenance-index {
  &-container {
    width: 100% !important;
    height: 100% !important;
    display: flex;
    flex-direction: column;
    background-color: rgba(242, 247, 249, 1);
    &-search {
      .inputstyle {
        width: 470px !important;
      }
    }
    &-result {
      border-top: 1px solid #d0d5d7;
      width: 100%;
      // flex: 1;
      height: calc(100% - 88px) !important;
      // display: flex;
      /deep/.ms-table {
        .el-table__body tr td:last-child .cell {
          white-space: nowrap !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
        }
        .cell {
          overflow: hidden !important;
          text-overflow: ellipsis !important;
          white-space: nowrap !important;
        }
      }
    }
  }
}
</style>
