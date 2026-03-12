<template>
  <!-- 医生工作量统计 -->
  <div class="statis-doctors-index">
    <!-- 顶部操作栏布局 -->
    <action-index ref="actionIndex" :layoutActionList="layoutActionList" :layoutList="[2]" @cx="cx" @dc="dc" @eventExit="eventExit"></action-index>
    <div class="statis-doctors-index-search">
      <ms-headline title="查询条件"></ms-headline>
      <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-width="70px" label-position="right">
        <el-row style="display:flex;flex-wrap:wrap;width:100%;">
          <!-- 统计模式 -->
          <el-col style="width:396px!important;">
            <el-form-item label="统计模式" style="width:100%;">
              <el-radio-group class="ms-radio-group" style="min-width:322px!important;" v-model="msForm.doctorType">
                <el-radio class="ms-radio" :label="1" border>科室</el-radio>
                <el-radio class="ms-radio" :label="2" border>科室+项目组合</el-radio>
                <el-radio class="ms-radio" :label="3" border>科室+体检项目</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <!-- 体检机构 -->
          <el-col :span="6">
            <el-form-item label="体检机构" style="width:100%;">
              <el-select class="ms-select ms-full-row-select" popper-class="ms-select-popper" v-model="msForm.insUnitUid" placeholder="请选择" style="width:100% !important">
                <el-option v-for="item in physicalDepartmentList" :key="item.uid" :label="item.unitName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <!-- 企业名称-->
          <el-col :span="6">
            <el-form-item label="企业名称" style="width:100%;">
              <!-- <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.crptIdList" placeholder="请选择" multiple>
                <el-option v-for="item in chgTypeList" :key="item.rid" :label="item.crptName" :value="item.rid"></el-option>
              </el-select> -->
              <ms-complex ref="complexRef" dataPyxNameFiled="pyxName" dataNameFiled="crptName" dataCodeFiled="rid" dataUpCodeFiled="upRid" innerWidth="100%" :ifCanSelectAll="true" :ifStrictly="true" @eventConfirm="getCheckDataList"></ms-complex>
            </el-form-item>
          </el-col>
          <el-col style="width:160px!important;">
            <el-form-item label="" label-width="20px">
              <el-checkbox-group v-model="ifExcludeList" @change="checkChange">
                <el-checkbox class="ms-checkbox" label="0">排除检验类工作量</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row style="width:100%;">
          <!-- 检查日期 -->
          <el-col style="width:396px!important;">
            <el-form-item label="检查日期">
              <ms-date-range ref="eventDateChange" innerWidth="47%" @eventDateChange="eventDateChange"></ms-date-range>
            </el-form-item>
          </el-col>
          <!-- 检查医生 -->
          <el-col :span="6">
            <el-form-item label="检查医生" style="width:100%;">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.recUserUidList" placeholder="请选择" multiple>
                <el-option v-for="item in doctorList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <!-- 体检科室-->
          <el-col :span="6">
            <el-form-item label="体检科室" style="width:100%;">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.deptNameList" placeholder="请选择" multiple>
                <el-option v-for="(item, index) in deptList" :key="index" :label="item" :value="item"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <div class="statis-doctors-index-result">
      <ms-headline title="查询结果"></ms-headline>
      <div class="statis-doctors-index-result-table">
        <div class="tableBox">
          <el-table class="ms-table" ref="tableref" style="width: 100%;" height="100%" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
            <template slot="empty">
              <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
            </template>
            <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
              <template slot-scope="scope">
                <template v-if="header.prop === 'userNo'">{{ scope.row.userNo }}</template>
                <template v-if="header.prop === 'requestIp'">{{ scope.row.requestIp }}</template>
                <template v-else>{{ scope.row[header.prop] }}</template>
              </template>
            </el-table-column>
          </el-table>
          <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: '',
  // 定义属性
  data() {
    return {
      menuCode: 'b6cfb0474bc9e72a',
      api: this.$store.state.api,
      users: this.$store.state.users,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'dc', disabled: false, btncode: '7a0d7c9e1ebdc5e0' }
      ],
      msForm: { doctorType: 1, insUnitUid: '', crptIdList: [], recUserUidList: [], rcdDateStart: '', rcdDateEnd: '', deptNameList: [], ifExclude: false },
      rules: {},
      physicalDepartmentList: [],
      chgTypeList: [],
      doctorList: [],
      // 表格
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'name', label: '科室', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, initShow: true },
        { prop: 'doctorName', label: '医生', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'userNum', label: '检查人数', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      // 行数组
      dataList: [],
      deptList: [],
      ifExcludeList: []
    }
  },
  // 方法集合
  methods: {
    checkChange(v) {
      if (v.length === 0) {
        this.msForm.ifExclude = false
      } else {
        this.msForm.ifExclude = true
      }
    },
    getDeptList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getDeptAllList-1', {}, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)

        if (data.type !== '00') {
          return this.$msSystem.message(data.mess, 'error')
        }
        this.deptList = data.deptList
      })
    },
    // 查询
    cx() {
      this.$store.commit('ROUTER_LOADING', true)

      this.$msSystem.postJson(this.api + '/npe/statisDoctors-1', this.msForm, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)

        if (data.type !== '00') {
          return this.$msSystem.message(data.mess, 'error')
        }
        this.dataList = data.bhkList
      })
    },
    // 导出
    dc() {
      const exportarr = []
      const headarr = []
      const headarrprop = []
      this.tableHeaderList.forEach(obj => {
        headarr.push(obj.label)
        headarrprop.push(obj.prop)
      })
      exportarr.push(headarr)
      this.dataList.map(obj => {
        const arr = []
        headarrprop.forEach(item => {
          if (obj[item] == null || obj[item] == undefined) {
            arr.push('无')
          } else {
            arr.push(obj[item])
          }
        })
        exportarr.push(arr)
      })
      this.$msSystem.excelAoaTo(`医生工作量统计${this.$msSystem.formatDate(new Date(), 'MMDD')}.xlsx`, 'sheetName', exportarr, [], [], true, 0, 0)
    },
    // 退出
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    // 检查日期
    eventDateChange() {
      this.msForm.rcdDateStart = this.$refs.eventDateChange.getDateStart()
      this.msForm.rcdDateEnd = this.$refs.eventDateChange.getDateEnd()
    },
    // 获取体检机构
    getPhysicalDepartmentList() {
      this.$msSystem.get(this.api + '/npe/getChildUnitList-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.physicalDepartmentList = res.unitList
        this.physicalDepartmentList.forEach(obj => {
          if (this.users.fkByUnitId?.uid == obj.uid) {
            this.msForm.insUnitUid = obj.uid
          }
        })
        // 获取检查医生
        this.getRecUserList()
      })
    },
    // 获取企业名称
    getCrptList() {
      this.$msSystem.get(this.api + '/npe/getCrptList-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.chgTypeList = res.crptList
        this.$nextTick(() => {
          const crptList = res.crptList.map(e => {
            e.upRid = (e.fkByUpCrptId && e.fkByUpCrptId.rid) || e.rid
            return e
          })
          this.$refs.complexRef?.setLinearDataList(crptList)
        })
      })
    },
    getCheckDataList() {
      this.msForm.crptIdList = []
      const list = this.$refs.complexRef.getCheckDataList()
      if (list.length > 0) {
        list.forEach(obj => {
          this.msForm.crptIdList.push(obj.rid)
        })
      }
    },
    // 获取检查医生
    getRecUserList() {
      this.$msSystem.get(
        this.api + '/npe/getRecUserList-1',
        { menuCode: '03eb158f3e75ef8d,42e5f817c9021787,23f38de4df9d7dbf,ebb31bd29b422bdc,e394f35853187f47,d551a3b5b9a20242,97bd8d436b5ec47e,cfd3b746fe37b7d6,0ada811620b62857,4bc9a7a28d87fde1,3750ea7f686567ae,c00b0092a068f47f,f75559e66277c831,b34fc7c262b12d2f,4b5f3b8c65160feb,b748663818962e2d' },
        true,
        true,
        data => {
          this.doctorList = data.userInfoList
          const userObj = this.doctorList.find(obj => obj.userName == this.users.userName)
          this.msForm.recUserUidList.push(userObj.uid)
          this.cx()
        },
        this.onError
      )
    }
  },
  components: {},
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {
    dataList: {
      handler(newV) {
        if (newV.length > 0) {
          this.layoutActionList[1].disabled = false
        } else {
          this.layoutActionList[1].disabled = true
        }
      }
    },
    'msForm.doctorType': {
      handler(newV) {
        this.cx()
        switch (newV) {
          case 1:
            this.tableHeaderList = [
              { prop: 'name', label: '科室', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, initShow: true },
              { prop: 'doctorName', label: '医生', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
              { prop: 'userNum', label: '检查人数', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
            ]
            break
          case 2:
            this.tableHeaderList = [
              { prop: 'name', label: '科室', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, initShow: true },
              { prop: 'bhkitmName', label: '项目组合', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
              { prop: 'doctorName', label: '医生', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
              { prop: 'userNum', label: '检查人数', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
            ]
            break
          case 3:
            this.tableHeaderList = [
              { prop: 'name', label: '科室', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
              { prop: 'bhkitmName', label: '体检项目', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
              { prop: 'doctorName', label: '医生', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
              { prop: 'userNum', label: '检查人数', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
            ]
            break
        }
        // 表格列选项初始化
        this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
      }
    }
  },
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))

    this.$refs.eventDateChange.setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD HH:mm:ss', 0, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD HH:mm:ss'))
    this.eventDateChange()
    // 获取体检机构
    this.getPhysicalDepartmentList()
    // 获取企业名称
    this.getCrptList()
    // 获取体检科室列表
    this.getDeptList()
  },
  beforeUpdate() {
    this.$nextTick(() => {
      this.$refs.tableref.doLayout()
    })
  }
}
</script>

<style lang="less" scoped>
.statis-doctors-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-search {
    .formstyle {
      padding-top: 10px;
      .ms-input {
        width: 100% !important;
      }
      .ms-date-picker {
        width: 100% !important;
      }
      .ms-select {
        width: 100% !important;
      }
    }
  }
  &-result {
    display: flex !important;
    flex: 1;
    flex-direction: column !important;
    &-table {
      position: relative;
      flex: 1;
      height: 0;
      .tableBox {
        position: absolute;
        width: 100%;
        height: 100%;
      }
    }
  }
}
</style>
