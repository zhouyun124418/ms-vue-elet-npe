<template>
  <!-- 图片对比 -->
  <div class="reservation-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="复检记录查询" :visible.sync="dialogVisible" width="1100px" @close="dialogClose" @open="dialogOpen" v-el-drag top="5vh">
      <!-- 身份证自动读卡 -->
      <ms-ipc style="height:170px!important" :ref="wsAutoDllIdcRef" @message="idcReadInfo"></ms-ipc>
      <div class="reservation-index-content">
        <el-form class="ms-form query-form" key="msForm" ref="msForm" :model="msForm" label-position="right">
          <!-- <el-form-item label-width="70px" label="检查机构">
            <el-select class="ms-select" style="width:256px !important" v-model="msForm.insUnitUid" placeholder="请选择" popper-class="ms-select-popper" clearable>
              <el-option v-for="item in checkUnitList" :key="item.uid" :label="item.unitName" :value="item.uid"></el-option>
            </el-select>
          </el-form-item> -->
          <el-form-item label-width="70px" label="企业名称">
            <unit-index ref="companySelect" :innerWidth="256" placeholder="请选择" @eventCrptChange="eventCompanySelect"></unit-index>
          </el-form-item>

          <el-form-item label-width="95px" label="体检类型">
            <ms-select-business-multiple ref="selectMedicalType" dataPyxNameFiled="pyxName" dataKeyField="key" dataLabelField="value" :innerWidth="256" clearable @eventChange="eventPetypeChange()"></ms-select-business-multiple>
          </el-form-item>
          <el-form-item label-width="70px" label="证件号码">
            <el-input style="width:256px !important;border-right: none !important;" class="ms-input ms-input-append-button" v-model="msForm.idc" placeholder="请输入" clearable>
              <el-button slot="append" @click="dk">
                <i class="iconfont icon_td-Card-F"></i>
              </el-button>
            </el-input>
          </el-form-item>
          <el-form-item label-width="70px" label="人员姓名">
            <el-input style="width:256px !important;" class="ms-input" v-model="msForm.personNameLike" placeholder="请输入" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="95px" label="计划复检日期">
            <ms-date-range :limitDateNow="false" @eventDateChange="eventRhkChange" ref="rhkDateRange" :innerWidth="120" :ifSeconds="false" type="datetime" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
          </el-form-item>

          <el-button style="width:80px;margin-left: 15px" class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="eventSearch">检索</el-button>
        </el-form>
        <ms-headline title="检索结果"></ms-headline>
        <div class="tablebox">
          <el-table class="ms-table" ref="msTable" style="width: 100% !important;" row-key="rid" :data="tableDataList" border stripe height="100%" @row-dblclick="dbrowClick" @current-change="currentRowChange" highlight-current-row>
            <template slot="empty">
              <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
            </template>
            <el-table-column label="选择" width="55" header-align="center" align="center">
              <template slot-scope="scope">
                <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @click.native.prevent="changeRecheck(scope.row)"></el-checkbox>
              </template>
            </el-table-column>
            <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" :show-overflow-tooltip="header.prop !== 'mobileTel'" :sortable="header.sortable">
              <template slot-scope="scope">
                <template v-if="header.prop === 'appoStats'">
                  <span>{{ ~~scope.row.appoStats === 0 ? '预约' : ~~scope.row.appoStats === 1 ? '已登记' : ~~scope.row.appoStats === 2 ? '已取消' : '--' }}</span>
                </template>
                <template v-else-if="header.prop === 'idc'">
                  <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row.idc)" placement="top-start" :disabled="false">
                    <span>{{ tools.baseIdcDesensitization($msSm.sm4JsDecrypt(scope.row.idc)) }}</span>
                  </el-tooltip>
                  <span class="copyclipboard" @click="copyclipboard($msSm.sm4JsDecrypt(scope.row.idc))" v-if="rid === scope.row.rid">复制</span>
                </template>
                <template v-else-if="header.prop === 'mobileTel'">
                  <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row.mobileTel)" placement="top-start" :disabled="false">
                    <span>{{ tools.baseMobileDesensitization($msSm.sm4JsDecrypt(scope.row.mobileTel)) }}</span>
                  </el-tooltip>
                </template>
                <template v-else-if="header.prop === 'peType'">
                  <span>{{ commonJs.workInfoListFormatter(scope.row.workInfoList) }}</span>
                </template>
                <template v-else-if="header.prop === 'birthday'">
                  <span>{{ $msSystem.formatDate(scope.row.birthday, 'YYYY-MM-DD') }}</span>
                </template>
                <template v-else-if="header.prop === 'rhkDate'">
                  <span>{{ $msSystem.formatDate(scope.row.rhkDate, 'YYYY-MM-DD') }}</span>
                </template>
                <template v-else-if="header.prop === 'appoPeDate'">
                  <span>{{ $msSystem.formatDate(scope.row.appoPeDate, 'YYYY-MM-DD') }}</span>
                </template>
                <template v-else>
                  <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ scope.row[header.prop] }}</div>
                </template>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <el-pagination class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="msForm.currentPage" :total="total">
          <span>查询到 {{ total }} 条记录</span>
        </el-pagination>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="sure">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import CommonJs from '../../../../js/common'
export default {
  name: 'reservationDialog',
  data() {
    return {
      dialogVisible: false,
      wsAutoDllIdcRef: 'wsAutoDllIdcRef' + this.$msSystem.uuid(),
      api: this.$store.state.api,
      users: this.$store.state.users,
      tools: Tools,
      commonJs: CommonJs,
      checkboxRef: 'checkboxTab_' + this.$msSystem.uuid(),
      msForm: {
        currentPage: 1,
        workCrptId: '', //用人单位id
        peTypeList: [], //体检类型
        rhkDateStart: this.$msSystem.formatDate(new Date(new Date().setHours(0, 0, 0)), 'YYYY-MM-DD HH:mm'),
        rhkDateEnd: this.$msSystem.formatDate(new Date(new Date().setHours(23, 59, 59)), 'YYYY-MM-DD HH:mm'),
        personNameLike: '', //人员姓名
        idc: '' //证件号码
      },
      indeterminate: false,
      pageSize: 18,
      total: 0,
      allChecked: false,
      tableDataList: [],
      isShow: false,
      selectedDataList: [],
      ifClose: false,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      selectRow: null,
      rid: '',
      tableHeaderList: [
        { prop: 'personName', label: '人员姓名', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'sex', label: '性别', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'idc', label: '证件号码', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'mobileTel', label: '联系电话', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'rhkDate', label: '复检日期', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peType', label: '体检类型', minWidth: '160', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'maritalStatus', label: '婚姻状况', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'age', label: '年龄', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'birthday', label: '出生日期', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true }
      ]
    }
  },
  watch: {},
  async created() {
    // 获取是否包含微信（本地存储）
  },
  mounted() {},
  methods: {
    changeRecheck(row) {
      this.$set(row, 'checked', !row.checked)
      if (!row.checked) {
        return
      }
      this.tableDataList.forEach(item => {
        if (item.bhkId !== row.bhkId) {
          this.$set(item, 'checked', false)
        }
      })
      // 获取选中的记录（剔除当前row）
      // const checkList =
      // console.log(checkList, 'checkList')
    },
    // 获取体检类型
    eventPetypeChange() {
      const arr = this.$refs.selectMedicalType && this.$refs.selectMedicalType.getDataList()
      this.msForm.peTypeList = arr.map(e => e.key)
    },
    dbrowClick(row) {
      this.dialogVisible = false
      // 定义一个变量differenceType 1: 预约信息bebhkId，2:复检信息rhkId 3:延期信息delayId
      const differenceType = 2
      const recheckInfo = row ? { ...row, differenceType, idcPhotoPath: this.msForm.idcPhotoPath } : { ...this.selectRow, differenceType, idcPhotoPath: this.msForm.idcPhotoPath }
      if (differenceType === 2) {
        let obj = row ? row : this.selectRow
        obj = JSON.parse(JSON.stringify(obj))
        obj.rhkId = obj.rid
        recheckInfo.rhkList = []
        recheckInfo.rhkList.push(obj)
      }
      // console.log(recheckInfo, 'recheckInfo')
      this.$emit('eventRecheck', recheckInfo)
    },
    currentChange(val) {
      this.msForm.currentPage = val
      this.eventSearch()
    },
    currentRowChange(row) {
      this.selectRow = row
    },
    idcReadInfo(result) {
      if (result['state'] !== undefined || result['content'] === undefined) return
      const data = result['content']
      if (data.success != '1') return
      this.msForm.idc = data.IDCard
      this.eventSearchByIdc(data.IDCard)
    },
    dk() {
      this.$refs[`${this.wsAutoDllIdcRef}`] &&
        this.$refs[`${this.wsAutoDllIdcRef}`].send({
          apuType: 'IDC',
          operate: 'readIDC',
          port: '1001'
        })
    },

    sure() {
      let checkList = this.tableDataList.filter(item => item.checked)
      if (checkList && checkList.length > 0) {
        checkList = JSON.parse(JSON.stringify(checkList))
        checkList.forEach(item => {
          item.rhkId = item.rid
        })

        // 定义一个变量differenceType 1: 预约信息bebhkId，2:复检信息rhkId 3:延期信息delayId
        const differenceType = 2
        const row = checkList[0]
        const recheckInfo = { ...row, differenceType }
        if (differenceType === 2) {
          recheckInfo.rhkList = []
          checkList.forEach(item => {
            recheckInfo.rhkList.push(item)
          })
        }
        this.$emit('eventRecheck', recheckInfo)
        this.dialogVisible = false
      } else {
        if (this.selectRow) {
          this.dbrowClick(this.selectRow)
        } else {
          this.$msSystem.message(`请选择一条复检记录`, 'error')
        }
      }
    },
    dialogClose() {},
    dialogOpen() {
      this.$nextTick(() => {
        // 导入日期
        this.$refs.rhkDateRange && this.$refs.rhkDateRange.setDate(this.msForm.rhkDateStart, this.msForm.rhkDateEnd)
        // 获取体检类型
        Tools.peTypeList(this, data => {
          this.$refs.selectMedicalType && this.$refs.selectMedicalType.setDataList(data)
        })
      })
      this.selectRow = null
      this.msForm.currentPage = 1
      this.eventSearch()
    },
    //企业选择
    eventCompanySelect() {
      const obj = this.$refs.companySelect.getCrpt()
      this.msForm.workCrptId = obj ? obj.rid : ''
      if (this.msForm.workCrptId) {
        this.$refs['organSelect'].setCrptId(this.msForm.workCrptId)
      }
    },
    organChange() {
      this.msForm.orgNameLike = this.$refs.organSelect.getInput()
    },

    // 预约日期选择
    eventRhkChange() {
      this.msForm.rhkDateStart = this.$refs.rhkDateRange.getDateStart()
      this.msForm.rhkDateEnd = this.$refs.rhkDateRange.getDateEnd()
    },
    eventSearch() {
      if (this.routerLoading) return
      this.$nextTick(() => {
        this.$refs.msTable.setCurrentRow()
      })
      this.$store.commit('ROUTER_LOADING', true)
      const param = {
        ...this.msForm
      }
      for (const key in param) {
        if (!param[key]) {
          delete param[key]
        }
      }
      this.$msSystem.postJson(this.api + '/npe/getRhkList-1', param, true, true, this.searchSuccess, this.error)
    },
    eventSearchByIdc(idc) {
      if (this.routerLoading) return
      this.msForm.currentPage = 1
      this.$store.commit('ROUTER_LOADING', true)
      const param = {
        idc: idc,
        pagesize: this.msForm.pageSize,
        currentPage: this.msForm.currentPage
      }
      this.$msSystem.postJson(this.api + '/npe/getRhkList-1', param, true, true, this.searchSuccess, this.error)
    },
    searchSuccess(data) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        this.total = data.rhkCount
        this.pageSize = data.pageSize
        // data.rhkList.forEach(e => {
        //   this.$set(e, 'checked', false)
        // })
        this.tableDataList = data.rhkList
        this.tableDataList.forEach(e => {
          this.$set(e, 'checked', false)
        })
        this.selectRow = null
        // if (JSON.stringify(this.selectRow) === 'null') return
        // const res = data.bebhkList.find(e => e.rid === this.selectRow.rid)
        // if (!res) {
        //   this.selectRow = null
        // } else {
        //   this.selectRow = { ...res }
        // }
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    }
  }
}
</script>

<style lang="less" scoped>
.reservation-index-content {
  display: flex;
  flex-direction: column;
  height: calc(100% - 10px);
  padding: 10px 0 0;
  .tablebox {
    flex: 1;
    height: 0;
  }
}
</style>
