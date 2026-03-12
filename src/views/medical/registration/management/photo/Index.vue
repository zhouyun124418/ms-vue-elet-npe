<template>
  <div class="registration-management-photo-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="体检拍照" :visible.sync="photoVisible" top="5vh" v-if="refresh" :close-on-click-modal="false" v-el-drag-dialog @close="closePhoto" width="80%">
      <div class="registration-management-photo-index-content">
        <el-form class="ms-form ms-form-height" key="msForm" ref="msForm" :model="msForm" label-position="right" @submit.native.prevent>
          <div class="register-today-index-search">
            <el-form-item label-width="70px" label="体检编号">
              <el-input class="ms-input" style="width:160px !important;" v-model.trim="msForm.bhkCode" @keyup.enter.native="currentChange(1)" placeholder="" clearable></el-input>
            </el-form-item>
            <el-form-item label-width="70px" label="证件号码" prop="idc">
              <el-input class="ms-input ms-input-append-button ms-input-append-button-style" style="width: 200px !important; text-transform: uppercase" ref="idc" v-model.trim="msForm.idc" clearable @keyup.enter.native="currentChange(1)">
                <el-button slot="append">
                  <i class="iconfont icon_td-Card-F" @click.stop="idcManualReadInfo()"></i>
                </el-button>
              </el-input>
            </el-form-item>
            <el-form-item label-width="70px" label="企业名称">
              <unit-index ref="perCrpt" @eventCrptChange="eventCrptChange" :innerWidth="377"></unit-index>
            </el-form-item>
            <br />
            <el-form-item label-width="70px" label="登记日期">
              <ms-date-range @eventDateChange="eventRegisterChange" ref="registerDates" :innerWidth="120" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
            </el-form-item>
            <el-form-item label-width="70px" label="人员姓名">
              <el-input style="width:104px !important;" class="ms-input" v-model.trim="msForm.personNameLike" @keyup.enter.native="currentChange(1)" placeholder="" clearable></el-input>
            </el-form-item>
            <el-form-item label-width="70px" prop="orgName" label="部门" key="orgName">
              <organ-index ref="afterOrgan" :innerWidth="160" @eventInputContentChange="eventInputContentChange"></organ-index>
            </el-form-item>
            <el-form-item label-width="20px">
              <el-checkbox-group v-model="msForm.ifPhoto">
                <el-checkbox class="ms-checkbox" :label="true">有照片</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="false">无照片</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-button style="margin-left:14px;" class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="currentChange(1)">检索</el-button>
          </div>
        </el-form>
        <div class="registration-management-photo-index-content-contentner">
          <!-- 列表展示 -->
          <div class="registration-management-photo-index-content-contentner-table">
            <div style="flex:1;height:0">
              <el-table class="ms-table" style="width: 100%;" height="100%" row-key="rid" :data="dataList" border stripe :row-class-name="tableRowClassName" @row-click="rowClick" :key="times" @sort-change="sort">
                <!-- 空状态 -->
                <template slot="empty">
                  <empty-index style="margin: 30px auto 30px -70px !important;" v-if="true" :type="1"></empty-index>
                </template>
                <el-table-column prop="num" label="序号" width="80" header-align="center" align="center" :resizable="false" show-overflow-tooltip sortable></el-table-column>
                <el-table-column prop="bhkCode" label="体检编号" width="140" header-align="center" align="center" :resizable="false" show-overflow-tooltip sortable></el-table-column>
                <el-table-column prop="personName" label="人员姓名" width="100" header-align="center" align="center" :resizable="false" show-overflow-tooltip></el-table-column>
                <el-table-column prop="idc" label="证件号码" width="140" header-align="center" align="center" :resizable="false"></el-table-column>
                <el-table-column prop="rcdDate" label="登记日期" width="110" header-align="center" align="center" :resizable="false">
                  <template slot-scope="scope">
                    {{ $msSystem.formatDate(scope.row.rcdDate, 'YYYY-MM-DD') }}
                  </template>
                </el-table-column>
                <el-table-column label="体检类型" min-width="120" header-align="center" align="left" show-overflow-tooltip>
                  <template slot-scope="scope">
                    {{ commonJs.workInfoListFormatter(scope.row.workInfoList) }}
                  </template>
                </el-table-column>
                <el-table-column prop="bhkschNames" label="套餐名称" min-width="150" header-align="center" align="left" show-overflow-tooltip></el-table-column>
                <el-table-column prop="crptName" label="企业名称" min-width="150" header-align="center" align="left" show-overflow-tooltip :resizable="false"></el-table-column>
                <el-table-column prop="orgName" label="部门" min-width="100" width="100" header-align="center" align="left" show-overflow-tooltip :resizable="false"></el-table-column>
              </el-table>
            </div>
            <el-pagination class="ms-pagination" @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
              <span>查询到 {{ total }} 条记录</span>
            </el-pagination>
          </div>
          <!-- 拍照-人像采集 -->
          <div class="registration-portrait-index">
            <register-portrait-index ref="registerPortraitIndex" @takePhotoSuccess="takePhotoSuccess" @success="uploadSuccess"></register-portrait-index>
            <!-- 刷新 -->
            <el-checkbox v-model="ifRefresh" class="ms-checkbox ms-checkbox-margin" :label="true" border>采集完成后刷新</el-checkbox>
          </div>
          <!-- 身份证读卡 -->
          <ms-ipc :ref="wsAutoDllIdcRef" @message="idcReadInfo"></ms-ipc>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import CommonJs from '../../../js/common.js'
import Tool from './js/tool'
export default {
  name: 'RegistrationPhotoIndex',
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      commonJs: CommonJs,
      perCrpt: {},
      ifIdCard: false,
      idcPhotoPath: '',
      livePhotoPath: '',
      idcInfo: {},
      rid: '',
      wsAutoDllIdcRef: 'wsAutoDllIdcRef' + this.$msSystem.uuid(),
      msForm: {
        bhkCode: '',
        idc: '',
        crptId: '',
        rcdDateStart: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 30, 'days'), //登记开始日期,
        rcdDateEnd: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'), //登记结束日期,
        personNameLike: '',
        orgName: '',
        ifPhoto: [false],
        orderColumn: '',
        orderFlag: ''
      },
      rowIndex: 0,
      times: '0',
      dataList: [],
      currentPage: 1,
      total: 0,
      pageSize: 18,
      contentHeight: 0,
      ifRefresh: true,
      flag: false,
      photoVisible: false,
      refresh: false
    }
  },
  watch: {
    ifIdCard() {
      // 设置磁盘缓存
      Tool.setDefaultCollectConfig(this)
    }
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    },
    btnPortraitIconSvg() {
      return `background: url(${require(`@/assets/ico/ic_cz-submit.png`)}) center center no-repeat;`
    }
  },
  created() {},
  mounted() {
    this.flag = true
    // 获取只采集身份证照片默认显示
    Tool.getStoreCollectConfig(this)
  },
  methods: {
    sort(column) {
      if (column.order) {
        this.msForm.orderColumn = column.prop
        this.msForm.orderFlag = column.order == 'ascending' ? 1 : 2
      } else {
        this.msForm.orderColumn = ''
        this.msForm.orderFlag = ''
      }
      this.currentChange(1)
    },
    setShow() {
      this.photoVisible = true
      this.refresh = true
      this.$nextTick(() => {
        // 设置搜索条件登记日期
        this.$refs.registerDates && this.$refs.registerDates.setDate(this.msForm.rcdDateStart, this.msForm.rcdDateEnd)
      })
      // 检索
      this.currentChange(1)
    },
    // 身份证手动读卡
    idcManualReadInfo() {
      this.$refs[`${this.wsAutoDllIdcRef}`] &&
        this.$refs[`${this.wsAutoDllIdcRef}`].send({
          apuType: 'IDC',
          operate: 'readIDC',
          port: '1001'
        })
    },
    // 身份证读卡信息回显
    idcReadInfo(result) {
      // 判断是否在当前页
      if (result['state'] !== undefined || result['content'] === undefined) return
      const data = result['content']
      if (data.success != '1') return
      this.idcInfo = data
      this.msForm.idc = data.IDCard
      // 检索信息
      this.currentChange(1, true)
    },
    // 检索
    currentChange(index, flag = false) {
      // 重置照片信息
      Tool.resetPhotoInfo(this)
      // 打开摄像头
      // if (this.ifRefresh && this.msForm.ifPhoto.length && this.msForm.ifPhoto.indexOf(true) === -1) {
      //   this.$refs.registerPortraitIndex && this.$refs.registerPortraitIndex.takePhoto()
      // }
      this.currentPage = index
      this.rowIndex = 0
      Tool.searchBhkTakePhoto(this, flag)
    },
    // 提交拍照信息
    submitPhotoInfo() {
      this.$refs.registerPortraitIndex.commit()
    },
    // 拍照成功(自动上传)
    takePhotoSuccess() {
      this.submitPhotoInfo()
    },
    // 上传图片成功
    uploadSuccess() {
      const obj = this.$refs.registerPortraitIndex.getPhotoPath()
      this.idcPhotoPath = obj.idcPhotoPath
      this.livePhotoPath = obj.livePhotoPath
      if (!this.idcPhotoPath && !this.livePhotoPath) return
      // 提交
      Tool.submitPhoto(this)
    },
    // 企业
    eventCrptChange() {
      const perCrpt = this.$refs.perCrpt && this.$refs.perCrpt.getCrpt()
      this.msForm.crptId = perCrpt && perCrpt.rid
      // 部门下拉框的选择(根据企业rid)
      this.$refs.afterOrgan && this.$refs.afterOrgan.setCrptId(this.msForm.crptId)
    },
    // 登记日期选择
    eventRegisterChange() {
      this.msForm.rcdDateStart = this.$refs.registerDates.getDateStart()
      this.msForm.rcdDateEnd = this.$refs.registerDates.getDateEnd()
    },
    // 部门
    eventInputContentChange() {
      this.msForm.orgName = (this.$refs.afterOrgan && this.$refs.afterOrgan.getInput()) || ''
    },
    // 单击获取体检信息rid
    rowClick(row) {
      this.rowIndex = row.index
      this.rid = row.rid
      // 重置照片信息
      Tool.resetPhotoInfo(this)
      // 设置照片信息回显
      this.$nextTick(() => {
        this.$refs.registerPortraitIndex.setPhotoPath({ idcPhotoPath: row.idcPhoto, livePhotoPath: row.photo })
      })
    },
    //把每一行的索引放进row
    tableRowClassName({ row, rowIndex }) {
      row.index = rowIndex
      return this.rowIndex === rowIndex ? 'slect-class' : ''
    },
    // 关闭弹框、摄像头
    closePhoto() {
      this.photoVisible = false
      this.refresh = false
      Tool.resetPhotoInfo(this)
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  beforeDestroy() {
    // 关闭摄像头
    this.$refs.registerPortraitIndex && this.$refs.registerPortraitIndex.setClearCamera()
  }
}
</script>

<style lang="less" scoped>
.registration-management-photo-index {
  /deep/ .ms-input-append-button-style {
    .el-input-group__append {
      padding: 1px 12px 0 24px !important;
    }
  }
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
    .ms-form {
      box-sizing: border-box;
      padding-top: 10px;
      /deep/.el-divider {
        top: -2px;
      }
    }
    &-contentner {
      display: flex;
      flex: 1;
      height: 0;
      border-top: 1px solid rgba(203, 213, 227, 1);
      &-table {
        display: flex;
        flex-direction: column;
        width: calc(100% - 218px);
      }
      .registration-portrait-index {
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        width: 218px;
        height: 100%;
        padding: 30px;
        // background: rgba(242, 247, 249, 1);
        box-shadow: inset 1px 0 0 rgba(198, 207, 222, 1);
        mix-blend-mode: normal;
        /deep/.ms-checkbox-margin {
          height: 32px !important;
          margin-top: 8px;
          text-align: center;
          &.is-bordered {
            line-height: 30px !important;
          }
        }
      }
    }
    /deep/.ms-table .el-table__body {
      &.current-row > td.el-table__cell {
        background-color: transparent !important;
      }
      tr.el-table__row--striped.slect-class td.el-table__cell,
      tr.el-table__row.slect-class td.el-table__cell {
        background-color: #ffd479 !important;
      }
    }
  }
}
</style>

<style lang="less">
// 修改企业下拉
/deep/.register-unit-index-item-left-name {
  max-width: 200px !important;
}
/deep/.register-unit-index-item-right {
  display: none !important;
}
</style>
