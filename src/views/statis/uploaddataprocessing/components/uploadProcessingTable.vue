<template>
  <div style="height:100%;">
    <el-table class="ms-table upload-table" ref="tableSortRef" style="width: 100%;" height="100%" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" :cell-class-name="cellstyle" @current-change="rowclick" highlight-current-row>
      <template slot="empty">
        <empty-index :type="2"></empty-index>
      </template>
      <el-table-column v-if="isshowcheckbox" label="操作" width="48" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })" :resizable="false">
        <template slot-scope="scope">
          <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
        </template>
      </el-table-column>
      <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
        <template slot-scope="scope">
          <template v-if="header.prop === 'bhkCode'">
            <span>{{ scope.row.bhkCode }}</span>
            <!-- <ms-sign style="line-height: 16px;margin-left:5px" innerBgColor="#1F83FB" v-if="scope.row.queueState === 1">待上传</ms-sign>
            <ms-sign style="line-height: 16px;margin-left:5px" innerBgColor="#41b678" v-if="scope.row.queueState === 2">成功</ms-sign>
            <ms-sign style="line-height: 16px;margin-left:5px" innerBgColor="#e75d55" v-if="scope.row.queueState === 3">失败</ms-sign> -->
          </template>
          <template v-else-if="header.prop === 'queueState'">
            <span>{{ scope.row.queueState === 1 ? '待上传' : scope.row.queueState === 2 ? '成功' : '失败' }}</span>
          </template>
          <template v-else-if="header.prop === 'opType'">
            {{ opTypeName(scope.row.opType) }}
          </template>
          <template v-else-if="header.prop === 'sex'">
            <span>{{ setSex(scope) }}</span>
          </template>
          <!-- 行业分类 -->
          <template v-else-if="header.prop === 'induClas'">
            <span>{{ setshowname(scope.row[header.prop], 1) }}</span>
          </template>
          <!-- 企业规模 -->
          <template v-else-if="header.prop === 'enteScale'">
            <span>{{ setshowname(scope.row[header.prop], 2) }}</span>
          </template>
          <!-- 经济类型 -->
          <template v-else-if="header.prop === 'econType'">
            <span>{{ setshowname(scope.row[header.prop], 3) }}</span>
          </template>
          <template v-else-if="header.prop === 'recordTime'">
            <span>{{ scope.row[header.prop] && scope.row[header.prop].substring(0, 10) }}</span>
          </template>
          <template v-else>{{ scope.row[header.prop] }}</template>
        </template>
      </el-table-column>
    </el-table>
    <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
    <el-pagination class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
      <span>查询到 {{ total }} 条记录</span>
    </el-pagination>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'

export default {
  name: 'uploaddataprocessingtable',
  props: {
    params: { type: Object }
  },
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      // 表格
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      isshowcheckbox: false,
      tableHeaderList: [],
      tableHeaderListcopy: [
        { prop: 'bhkCode', label: '体检编号', width: '150', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true, initShow: true, ifSourceShow: true },
        { prop: 'busUnq', label: '唯一值', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true, initShow: true, ifSourceShow: true },
        { prop: 'opType', label: '操作类别', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true, initShow: true, ifSourceShow: true },
        { prop: 'queueState', label: '状态', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true, initShow: true, ifSourceShow: true },
        { prop: 'recordTime', label: '上传日期', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true, initShow: true, ifSourceShow: true },
        { prop: 'failureReason', label: '失败原因', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, initShow: true, ifSourceShow: true },
        { prop: 'perCrptName', label: '企业名称', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true, initShow: true, ifSourceShow: true },
        { prop: 'peTypes', label: '体检类型', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true, initShow: true, ifSourceShow: true },
        { prop: 'personName', label: '人员姓名', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true, initShow: true, ifSourceShow: true },
        { prop: 'sex', label: '性别', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true, initShow: true, ifSourceShow: true },
        { prop: 'age', label: '年龄', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true, initShow: true, ifSourceShow: true },
        { prop: 'orgName', label: '部门', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, initShow: true, ifSourceShow: true },
        { prop: 'workNum', label: '工号', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true, initShow: true, ifSourceShow: true },
        { prop: 'familyAddr', label: '现住址', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, initShow: true, ifSourceShow: true },
        // { prop: 'expoHazards', label: '在岗状态', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, initShow: true,ifSourceShow:true },
        { prop: 'progNames', label: '体检套餐', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true, initShow: true, ifSourceShow: true },
        { prop: 'deptName', label: '科室名称', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true, initShow: true, ifSourceShow: true },
        { prop: 'socialCode', label: '社会信用代码', width: '200', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true, initShow: true, ifSourceShow: true },
        { prop: 'induClas', label: '行业分类', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true, initShow: true, ifSourceShow: true },
        { prop: 'enteScale', label: '企业规模', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true, initShow: true, ifSourceShow: true },
        { prop: 'econType', label: '经济类型', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, initShow: true, ifSourceShow: true },
        { prop: 'crptZone12', label: '所属地区', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true, initShow: true, ifSourceShow: true },
        { prop: 'crptAddr', label: '企业地址', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, initShow: true, ifSourceShow: true },
        { prop: 'reInspectionNames', label: '复检项目组合', width: '200', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true, initShow: true, ifSourceShow: true },
        { prop: 'bhkitmcombiNames', label: '项目组合', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true, initShow: true, ifSourceShow: true },
        { prop: 'checkupTypeName', label: '体检单类型', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true, initShow: true, ifSourceShow: true }
      ],
      dataList: [],
      currentPage: 1,
      pageSize: 18,
      total: 0,
      codeTypeEconList: [], //经济类型
      codeTypeGategoryList: [], //行业类别
      codeTypeEntescaleList: [], //企业规模
      selectArr: [],
      selectObj: {}
    }
  },
  // 方法集合
  methods: {
    opTypeName(opType) {
      let name = ''
      if (opType == 1) {
        name = '新增'
      } else if (opType == 2) {
        name = '修改'
      } else {
        name = '删除'
      }
      return name
    },
    // 删除方法
    async deletion(row) {
      const res = await this.$msSystem
        .windowTop()
        .vm.$confirm('是否删除？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .catch(err => err)
      if (res !== 'confirm') return
      const obj = {
        rid: row.rid,
        busType: row.busType,
        dockpfUid: row.dockpfUid
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.post(this.api + '/npe/deleteDocking-1', { ...obj }, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type == '00') {
          this.$msSystem.message(res.mess, 'success')
          this.cx(1)
        }
        this.$msSystem.message(res.mess, 'error')
        this.cx(1)
      })
    },
    rowclick(row) {
      this.selectObj = row
    },
    // 设置表格显示列
    setTableHeaderList(list) {
      this.tableHeaderList = JSON.parse(JSON.stringify(this.tableHeaderListcopy))
      this.tableHeaderList.forEach(obj => {
        if (
          list.findIndex(item => {
            return item === obj.prop
          }) !== -1
        ) {
          obj.ifSourceShow = true
        } else {
          obj.ifSourceShow = false
        }
      })
      this.updatetable()
    },
    cellstyle({ row, column, rowIndex, columnIndex }) {
      if (column.label === '体检编号') {
        return 'bhkCodestyle'
      }
    },
    updatetable() {
      // 表格列选项初始化
      this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
      this.$nextTick(() => {
        this.$refs.tableSortRef?.doLayout()
      })
    },
    // 行checkbox点击改变选中事件
    checkboxChange(row, checked) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setRowCheckboxChange(row, checked)
      this.getCheckDataList()
    },
    // 头部checkbox点击改变选中事件
    eventCheckboxChange(checkType) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.dataList, checkType)
      this.getCheckDataList()
    },
    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.searchAllTableList()
    },
    // 获取指定页码的数据集合
    currentChange(currentPage) {
      this.searchTableList(currentPage, false)
    },
    // clear表示是否重新查询
    searchTableList(currentPage, clear) {
      if ([2, 3, 5, 7, 9, 10, 50].includes(this.params.busType)) {
        this.params.rcdDateStart = ''
        this.params.rcdDateEnd = ''
        this.params.peDateStart = ''
        this.params.peDateEnd = ''
      }
      if (this.params.busType != '998') {
        this.params.unitUid = ''
      }

      if (this.params.queueState !== '2' && this.params.queueState !== '3') {
        this.params.queryDateStart = ''
        this.params.queryDateEnd = ''
      }

      if (this.params.queueState !== '3') {
        this.params.failureReason = ''
      }
      this.currentPage = currentPage
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getDockingList-1', { currentPage: this.currentPage, ...this.params }, true, true, this.searchTableListSuccess, this.error, { clear })
    },
    searchTableListSuccess(data, { clear }) {
      if (data.type === '00') {
        this.$store.commit('ROUTER_LOADING', false)
        if (clear) {
          this.setTableHeaderList(data.columnList || [])
        }
        this.$nextTick(() => {
          if (this.isshowcheckbox) {
            this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, data.dataList, data.totalCount, clear)
          } else {
            this.dataList = data.dataList
          }
          this.$nextTick(() => {
            this.$refs.tableSortRef.setCurrentRow({})
          })
          this.total = data.totalCount
        })
      } else {
        this.$msSystem.message(data.mess, 'error')
        this.$store.commit('ROUTER_LOADING', false)
      }
    },
    // 获取所有符合条件的数据集合（只包含rid字段）
    searchAllTableList() {
      this.$msSystem.get(this.api + '/npe/getDockingList-1', { ...this.params }, true, true, this.searchAllTableListSuccess, this.error)
    },
    searchAllTableListSuccess(data) {
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.dataList)
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      // this.$store.commit('ROUTER_LOADING', false)
    },
    // 获取选中数据集合
    getCheckDataList() {
      this.selectArr = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
    },
    error() {
      this.$msSystem.message('错误，网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  components: {},
  // 计算属性，会监听依赖属性值随之变化
  computed: {
    setSex() {
      return scope => {
        return CodeEnum.CODE_SEX_MAN.key === scope.row.sex ? '男' : '女'
      }
    },
    setshowname() {
      return (name, type) => {
        let str = ''
        switch (type) {
          case 1:
            str = this.codeTypeGategoryList.filter(obj => {
              return obj.codeLevelNo.indexOf(name) !== -1
            })[0]?.codeName
            break
          case 2:
            str = this.codeTypeEntescaleList.filter(obj => {
              return obj.codeLevelNo.indexOf(name) !== -1
            })[0]?.codeName
            break
          case 3:
            str = this.codeTypeEconList.filter(obj => {
              return obj.codeLevelNo.indexOf(name) !== -1
            })[0]?.codeName
            break
        }
        return str
      }
    }
  },
  // 监控data中的数据变化
  watch: {
    selectArr: {
      handler(v) {
        this.$emit('getcheckArr', v)
      },
      deep: true
    },
    selectObj: {
      handler(v) {
        this.$emit('getcheckrid', v)
      },
      deep: true
    }
  },
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {
    // 获取行业类别
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_CATEGORY.key, success => {
      this.codeTypeGategoryList = success
    })
    // 获取企业规模
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_ENTESCALE_TYPE.key, success => {
      this.codeTypeEntescaleList = success
    })
    // 获取经济类型
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_ECON_TYPE.key, success => {
      this.codeTypeEconList = success
    })
    this.tableHeaderList = JSON.parse(JSON.stringify(this.tableHeaderListcopy))
  },
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    this.updatetable()
  },
  beforeCreate() {}, // 生命周期 - 创建之前
  beforeMount() {}, // 生命周期 - 挂载之前
  beforeUpdate() {
    this.$nextTick(() => {
      if (this.$refs.tableref) {
        this.$refs.tableref.doLayout()
        this.$refs.tableref.bodyWrapper.scrollTop = 0
      }
    })
  }, // 生命周期 - 更新之前
  updated() {}, // 生命周期 - 更新之后
  beforeDestroy() {}, // 生命周期 - 销毁之前
  destroyed() {}, // 生命周期 - 销毁完成
  activated() {} // 如果页面有keep-alive缓存功能，这个函数会触发
}
</script>

<style lang="less" scoped>
.ms-button {
  color: #409eff;
}
/deep/.ms-table {
  thead tr th:nth-last-child(2) {
    border-right: none !important;
  }
  .cell {
    overflow: hidden !important;
    text-overflow: ellipsis !important;
    white-space: nowrap !important;
  }
}
/deep/.upload-table {
  .el-table__body tr:last-of-type td {
    // border-bottom: 1px solid #e3e7ed !important;
  }
  .el-table__empty-block {
    display: block !important;
  }
  .el-table__body {
    overflow: hidden !important;
  }
  .el-table__body tr td:last-child .cell {
    overflow: hidden !important;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .el-table__body tr > .bhkCodestyle .cell {
    display: flex !important;
    align-items: center !important;
  }
}
</style>
