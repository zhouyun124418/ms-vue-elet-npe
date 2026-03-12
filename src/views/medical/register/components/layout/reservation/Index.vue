<template>
  <!-- 图片对比 -->
  <div class="reservation-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="预约记录查询" :visible.sync="dialogVisible" width="1100px" @close="dialogClose" @open="dialogOpen" v-el-drag top="5vh">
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

          <el-form-item label-width="70px" label="体检类型">
            <ms-select-business-multiple ref="selectMedicalType" dataPyxNameFiled="pyxName" dataKeyField="key" dataLabelField="value" :innerWidth="256" clearable @eventChange="eventPetypeChange()"></ms-select-business-multiple>
          </el-form-item>
          <el-form-item label-width="70px" label="证件号码">
            <el-input style="width:256px !important;border-right: none !important;" class="ms-input ms-input-append-button" v-model="msForm.idc" placeholder="请输入" clearable>
              <el-button slot="append" @click="dk">
                <i class="iconfont icon_td-Card-F"></i>
              </el-button>
            </el-input>
          </el-form-item>

          <el-form-item label-width="70px" label="体检套餐">
            <cascaderPlanIndex ref="planRef" v-model="msForm.bhkschIds" :ginsengInfo="ginsengInfo"></cascaderPlanIndex>
          </el-form-item>
          <el-form-item label-width="70px" label="人员姓名">
            <el-input style="width:256px !important;" class="ms-input" v-model="msForm.personNameLike" placeholder="请输入" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="70px" label="预约日期">
            <ms-date-range :limitDateNow="false" @eventDateChange="eventRegisterChange" ref="registerDateRange" :innerWidth="120" :ifSeconds="false" type="datetime" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
          </el-form-item>

          <el-form-item label-width="70px" label="手机号码">
            <el-input style="width:256px !important;" class="ms-input" v-model="msForm.mobileTel" placeholder="请输入" clearable></el-input>
          </el-form-item>

          <el-button style="width:80px;margin-left: 15px" class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="eventSearch(true)">检索</el-button>
          <!-- <el-form-item label-width="70px" label="预约状态" style="margin-bottom: 0 !important;">
            <el-checkbox-group v-model="msForm.appoStatss">
              <el-checkbox class="ms-checkbox" label="0">预约</el-checkbox>
              <el-checkbox class="ms-checkbox" label="1">已登记</el-checkbox>
              <el-checkbox class="ms-checkbox" label="2">已取消</el-checkbox>
            </el-checkbox-group>
          </el-form-item> -->
          <!-- <div style="display:flex;justify-content:center">
            
          </div> -->
        </el-form>
        <ms-headline title="检索结果"></ms-headline>
        <div class="tablebox">
          <el-table class="ms-table" ref="msTable" style="width: 100% !important;" row-key="rid" :data="tableDataList" border stripe height="100%" @row-dblclick="dbrowClick" @current-change="currentRowChange" highlight-current-row>
            <template slot="empty">
              <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
            </template>
            <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" :show-overflow-tooltip="header.prop !== 'mobileTel'" :sortable="header.sortable">
              <template slot-scope="scope">
                <template v-if="header.prop === 'appoStats'">
                  <span>{{ ~~scope.row.appoStats === 0 ? '预约' : ~~scope.row.appoStats === 1 ? '已登记' : ~~scope.row.appoStats === 2 ? '已取消' : '--' }}</span>
                </template>
                <template v-else-if="header.prop === 'tmpempMode'">
                  <span>{{ scope.row.tmpempMode === 3 ? '微信' : scope.row.tmpempMode === 2 ? '批量导入预约' : '--' }}</span>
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
      commonJs: CommonJs,
      tools: Tools,
      checkboxRef: 'checkboxTab_' + this.$msSystem.uuid(),
      msForm: {
        currentPage: 1,
        sexCodes: [],
        insUnitUid: '', //检查机构uid
        tmpempMode: [2, 3], //预约方式
        workCrptId: '', //用人单位id
        peTypes: [], //体检类型
        importDateStart: '', //导入开始日期
        importDateEnd: '', //导入结束日期
        appoPeDateStart: this.$msSystem.formatDate(new Date(new Date().setHours(0, 0, 0)), 'YYYY-MM-DD HH:mm'),
        appoPeDateEnd: this.$msSystem.formatDate(new Date(new Date().setHours(23, 59, 59)), 'YYYY-MM-DD HH:mm'),
        personNameLike: '', //人员姓名
        mobileTel: '',
        idc: '', //证件号码
        bhkschIds: [], //体检套餐id
        labelNameLike: '', // 人员标签
        settStatss: [], //结算状态
        appoStatss: ['0'], //预约状态
        orderColumn: '', //排序字段
        orderFlag: '' //排序方式
      },
      indeterminate: false,
      pageSize: 18,
      total: 0,
      allChecked: false,
      tableDataList: [],
      isShow: false,
      checkUnitList: [],
      ginsengInfo: {
        peType: null, //体检类型
        crptId: '' //企业id
      },
      selectedDataList: [],
      ifClose: false,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      selectRow: null,
      rid: '',
      ifWechat: false,
      tableHeaderList: [
        { prop: 'personName', label: '人员姓名', width: '110', minWidth: '110', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'sexName', label: '性别', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'idc', label: '证件号码', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peType', label: '体检类型', width: '160', minWidth: '160', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'appoPeDate', label: '预约日期', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'maritalStatusName', label: '婚姻状况', width: '120', minWidth: '120', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'age', label: '年龄', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'birthday', label: '出生日期', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'bhkSchNames', label: '体检套餐', width: '255', minWidth: '255', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'mobileTel', label: '联系电话', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true }
      ]
    }
  },
  watch: {
    'msForm.peTypes'(newVal) {
      this.ginsengInfo.peType = newVal.join(',')
    },
    'msForm.workCrptId'(newVal) {
      this.ginsengInfo.crptId = newVal
    }
  },
  async created() {
    // 设置_this
    CommonJs.setThat(this)
    // 获取等价项目组合列表（缓存）
    CommonJs.equBhkitmcombiList(this)
    // 获取是否包含微信（本地存储）
    this.ifWechat = await Tools.getIfWechat(this)
  },
  mounted() {
    this.getCheckUnit()
  },
  methods: {
    // 获取体检类型
    eventPetypeChange() {
      const arr = this.$refs.selectMedicalType && this.$refs.selectMedicalType.getDataList()
      this.msForm.peTypes = arr.map(e => e.key)
    },
    dbrowClick(row) {
      this.dialogVisible = false
      // 定义一个变量differenceType 1: 预约信息bebhkId，2:复检信息rhkId 3:延期信息delayId
      const differenceType = row.rhkId ? 2 : row.delayId ? 3 : 1
      const recheckInfo = row ? { ...row, differenceType, idcPhotoPath: this.msForm.idcPhotoPath } : { ...this.selectRow, differenceType, idcPhotoPath: this.msForm.idcPhotoPath }
      if (differenceType === 2) {
        const obj = row ? row : this.selectRow
        recheckInfo.rhkList = []
        recheckInfo.rhkList.push(obj)
      }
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
      if (this.selectRow) {
        this.dbrowClick(this.selectRow)
      } else {
        this.$msSystem.message(`请选择一条预约记录`, 'error')
      }
    },
    dialogClose() {},
    dialogOpen() {
      this.$nextTick(() => {
        // 导入日期
        this.$refs.physicalDateRange && this.$refs.physicalDateRange.setDate(this.msForm.importDateStart, this.msForm.importDateEnd)
        this.$refs.registerDateRange && this.$refs.registerDateRange.setDate(this.msForm.appoPeDateStart, this.msForm.appoPeDateEnd)
        // 获取体检类型
        Tools.peTypeList(this, data => {
          this.$refs.selectMedicalType && this.$refs.selectMedicalType.setDataList(data)
        })
        this.$refs.selectMedicalType && this.$refs.selectMedicalType.setEchoDataKeyList(this.msForm.peTypes)
      })
      this.selectRow = null
      this.msForm.currentPage = 1
      this.eventSearch()
    },
    // 获取检查机构列表
    getCheckUnit() {
      this.$msSystem.get(this.api + '/npe/getChildUnitList-1', {}, true, true, result => {
        this.checkUnitList = result.unitList
        this.msForm.insUnitUid = this.users && this.users.fkByUnitId && this.users.fkByUnitId.uid
        // 搜索
        // this.eventSearch(true)
      })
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
    eventRegisterChange() {
      this.msForm.appoPeDateStart = this.$refs.registerDateRange.getDateStart()
      this.msForm.appoPeDateEnd = this.$refs.registerDateRange.getDateEnd()
    },
    eventSearch(isSearch = false) {
      if (this.routerLoading) return
      this.$nextTick(() => {
        this.$refs.msTable.setCurrentRow()
      })
      this.$store.commit('ROUTER_LOADING', true)
      if (isSearch) {
        this.msForm.currentPage = 1
      }
      const param = {
        ...this.msForm,
        tmpempMode: this.msForm.tmpempMode.length ? this.msForm.tmpempMode.join(',') : '',
        peTypes: this.msForm.peTypes.length ? this.msForm.peTypes.join(',') : '',
        bhkschIds: this.msForm.bhkschIds.length ? this.msForm.bhkschIds.join(',') : '',
        appoStatss: this.msForm.appoStatss.length ? this.msForm.appoStatss.join(',') : '',
        settStatss: this.msForm.settStatss.length ? this.msForm.settStatss.join(',') : '',
        sexCodes: this.msForm.sexCodes.join(',')
      }
      for (const key in param) {
        if (!param[key]) {
          delete param[key]
        }
      }
      this.$msSystem.get(this.api + '/npe/getBebhkList-1', param, true, true, this.searchSuccess, this.error)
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
      this.$msSystem.get(this.api + '/npe/getBebhkList-1', param, true, true, this.searchSuccess, this.error)
    },
    searchSuccess(data) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        this.total = data.bebhkCount
        this.pageSize = data.pageSize
        this.tableDataList = data.bebhkList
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
