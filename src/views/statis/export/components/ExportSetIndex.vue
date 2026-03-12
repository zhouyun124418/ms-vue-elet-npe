<template>
  <div class="export-set-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="导出配置" width="960px" :visible.sync="dialogVisible" top="5vh" :close-on-click-modal="false" @close="dialogClose" @open="dialogOpen" v-el-drag>
      <div class="export-set-index-content">
        <el-form class="ms-form set-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
          <div class="filter-wrap">
            <el-form-item label-width="58px" label="导出方案">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.case" placeholder="请选择" clearable style="width:256px !important">
                <el-option v-for="item in caseList" :key="item.rid" :value="item.rid" :label="item.planName">
                  <span style="float: left">{{ item.planName }}</span>
                  <el-button style="float: right" class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteFul(item)"></el-button>
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item label-width="20px">
              <el-checkbox class="ms-checkbox" v-model="msForm.ifSave">另存为新方案</el-checkbox>
            </el-form-item>
            <el-form-item prop="caseName" label-width="100px" label="方案名称" v-if="msForm.ifSave" required>
              <el-input class="ms-input" v-model="msForm.caseName" placeholder="请输入" clearable></el-input>
            </el-form-item>
          </div>
          <el-divider class="set-divider"></el-divider>
          <ms-tab-more :contentList="contentList" @eventActive="eventActive" :active="activeIndex"></ms-tab-more>
          <div class="tab-wrap">
            <query-condition ref="queryCondition" v-show="activeIndex == 0" :unitList="unitList" :deptList="deptList" :peTypeArr="peTypeArr" @setGinsengInfo="setGinsengInfo" @clearProject="clearProject"></query-condition>
            <div class="basic-info" v-show="activeIndex == 1">
              <ms-scrollbar-y style="height:100%">
                <el-checkbox-group v-model="checkArr">
                  <div class="basic-info-wrap">
                    <div class="basic-info-item" v-for="(item, index) in exportFieldList" :key="index" :draggable="true" :class="{ active: newIndex === index }" @dragstart="dragstart(index)" @drop.prevent="dragenter(index)" @dragover.prevent="dragover(index)">
                      <el-checkbox :label="item.prop" class="ms-checkbox">{{ item.label }}</el-checkbox>
                    </div>
                  </div>
                </el-checkbox-group>
              </ms-scrollbar-y>
            </div>
            <physical-project @selectProjectList="selectProjectList" :ginsengInfo="ginsengInfo" ref="physicalProject" v-show="activeIndex == 2"></physical-project>
            <physical-department :selectProjectListArr="selectProjectListArr" ref="physicalDepartment" v-show="activeIndex == 3"></physical-department>
          </div>
        </el-form>
      </div>
      <span slot="footer" class="dialog-footer">
        <template v-if="activeIndex !== 0">
          <el-button class="ms-button ms-button-secondary-28" @click="eventOperationSelect(0)">全选</el-button>
          <el-button class="ms-button ms-button-secondary-28" @click="eventOperationSelect(1)">反选</el-button>
        </template>

        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
        <!-- <el-button class="ms-button ms-button-primary-28" type="primary" @click="eventExport">导出</el-button> -->
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="eventSure">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import QueryCondition from './QueryCondition.vue'
import PhysicalProject from './PhysicalProject.vue'
import PhysicalDepartment from './PhysicalDepartment.vue'
export default {
  name: 'ExportSetIndex',
  components: { QueryCondition, PhysicalProject, PhysicalDepartment },
  props: ['caseList', 'unitList', 'deptList', 'peTypeArr', 'copyContent', 'exportFieldList'],
  data() {
    return {
      dialogVisible: false,
      api: this.$store.state.api,
      msForm: {
        ifSave: false,
        case: '',
        caseName: ''
      },
      caseContent: {}, //包含选中方案的查询条件、基本信息、体检项目、体检科室等信息
      activeIndex: 0,
      newIndex: '',
      dragIndex: '',
      rules: {
        caseName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入方案名称')
            },
            trigger: ['blur', 'change']
          },
          {
            validator: (rule, value, callback) => {
              const index = this.caseList.findIndex(it => it.planName == value)
              if (index !== -1) {
                return callback(new Error('方案名称重复'))
              }
              callback()
            },
            trigger: ['blur', 'change']
          }
        ]
      },
      contentList: ['查询条件', '基本信息', '体检项目', '科室小结'],
      checkArr: [], //选择导出的基本信息
      // 列选项数组
      ginsengInfo: {
        crptId: '',
        peTypeListStr: ''
      },
      selectProjectListArr: []
    }
  },
  watch: {
    'msForm.case'(val) {
      if (!val) return
      this.setCaseTimeout(val)
    }
  },
  methods: {
    deleteFul(item) {
      this.$msSystem
        .windowTop()
        .vm.$confirm('是否删除该方案？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .then(() => {
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.post(
            this.api + '/npe/deleteExportPlanSet-1',
            {
              rid: item.rid
            },
            true,
            true,
            data => {
              this.$store.commit('ROUTER_LOADING', false)
              if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
              this.$msSystem.message(data.mess, 'success')
              this.msForm.case = ''
              this.$parent.getExportPlan()
            }
          )
        })
    },
    selectProjectList(list) {
      this.selectProjectListArr = list
      // this.$refs.physicalDepartment.setSelectKey(this.selectProjectListArr)
    },
    eventOperationSelect(type) {
      switch (this.activeIndex) {
        case 1:
          this.setBasicInfo(type)
          break
        case 2:
          this.$refs.physicalProject.setInfo(type)
          break
        case 3:
          this.$refs.physicalDepartment.setInfo(type)
          break
      }
    },
    setBasicInfo(type) {
      if (!type) {
        this.checkArr = this.exportFieldList.map(it => it.prop)
      } else {
        const arr = [...this.checkArr]
        this.checkArr = this.exportFieldList.filter(it => !arr.includes(it.prop)).map(it => it.prop)
      }
    },
    setCaseTimeout(val) {
      this.$refs.physicalProject.bhkschIdList = []
      // 重复执行前释放
      this.caseTimeoutClear()
      this.xxxTimeout = setTimeout(() => {
        this.caseContent = this.caseList.find(it => it.rid == val)
        this.$refs.queryCondition.setInitForm()
        this.$refs.queryCondition.msForm = Object.assign(this.$refs.queryCondition.msForm, JSON.parse(this.caseContent.queryCritJson))
        this.$refs.queryCondition.peTypeChange()
        this.$nextTick(() => {
          const workStateCodeList = JSON.parse(this.caseContent.queryCritJson).workStateCodeList || []
          this.$refs.queryCondition.msForm.workStateCodeList = workStateCodeList
        })
        this.$nextTick(() => {
          if (this.$refs.queryCondition.msForm.perCrptIds.length > 0) {
            this.$refs.queryCondition.initCrptId()
          }
          if (this.$refs.queryCondition.msForm.workCrptIds.length > 0) {
            this.$refs.queryCondition.initWorkCrptId()
          }
        })
        this.$refs.physicalDepartment.setSelectKey(JSON.parse(this.caseContent.deptJson))
        this.$refs.physicalProject.setSelectKey(JSON.parse(this.caseContent.bhkitmJson))
        this.$refs.physicalProject.ifAbnItem = this.caseContent.ifAbnItem
        this.$refs.physicalProject.exportAllItem = this.caseContent.exportAllItem ? true : false
        this.checkArr = JSON.parse(this.caseContent.basicInfoJson)
      }, 1000)
    },
    // 释放
    caseTimeoutClear() {
      if (this.xxxTimeout === null) return
      clearTimeout(this.xxxTimeout)
      this.xxxTimeout = null
    },
    dragstart(index) {
      this.dragIndex = index
    },
    dragenter(index) {
      if (this.dragIndex !== index) {
        const source = this.exportFieldList[this.dragIndex]
        this.exportFieldList.splice(this.dragIndex, 1)
        this.exportFieldList.splice(index, 0, source)
        // 排序变化后目标对象的索引变成源对象的索引
        this.dragIndex = index
        this.sortCheckArr()
      }
    },
    dragover(index) {
      this.newIndex = index
    },
    sortCheckArr() {
      const arr = [...this.checkArr]
      this.checkArr = []
      this.exportFieldList.forEach(item => {
        if (arr.includes(item.prop)) {
          this.checkArr.push(item.prop)
        }
      })
    },
    eventExport() {
      this.$store.commit('ROUTER_LOADING', true)
      const formData = this.$refs.queryCondition.getQueryForm()
      let ifRhk = ''
      if (formData.ifRhk.length == 0 || formData.ifRhk.length == 2) {
        ifRhk = ''
      } else {
        ifRhk = formData.ifRhk[0]
      }
      let ifDgn = ''
      if (formData.ifDgn.length == 0 || formData.ifDgn.length == 2) {
        ifDgn = ''
      } else {
        ifDgn = formData.ifDgn[0]
      }

      const param = {
        ...formData,
        ifRhk: ifRhk,
        ifDgn: ifDgn
      }
      for (const key in param) {
        if (param[key] === null || param[key] === '' || param[key].length === 0 || key == 'currentPage') {
          delete param[key]
        }
      }
      this.$msSystem.postJson(this.api + '/npe/queryBhkListByQueryCritJson-1', param, true, true, this.searchAllTableListSuccess)
    },
    searchAllTableListSuccess(data) {
      if (data.bhkList.length == 0) {
        this.$store.commit('ROUTER_LOADING', false)
        return this.$msSystem.message('没有可导出的数据', 'warning')
      }
      if (data.type === '00') {
        this.$msSystem.postJson(
          this.api + '/npe/generateBhkExportUid-1',
          {
            ridList: data.bhkList.map(it => it.rid),
            basicInfoJson: JSON.stringify(this.checkArr),
            deptJson: JSON.stringify(this.$refs.physicalDepartment.getSelectKey()),
            bhkitmJson: JSON.stringify(this.$refs.physicalProject.getSelectKey())
          },
          true,
          true,
          data => {
            this.$store.commit('ROUTER_LOADING', false)
            if (data.type == '00') {
              this.$msSystem.downloadUrlFile('体检记录清单' + this.$msSystem.formatDate(Date.now(), 'MMDD') + '.xls', this.api + '/npe/getBhkExportExcel-0?uid=' + data.uid)
              this.dialogVisible = false
            }
          }
        )
      }
    },

    eventSure() {
      if (!this.msForm.case && !this.msForm.ifSave) {
        return this.$msSystem.message('请选择方案', 'warning')
      }
      if (this.msForm.ifSave && !this.msForm.caseName) {
        return this.$msSystem.message('请输入方案名称', 'warning')
      }
      if (!this.checkArr.length) {
        return this.$msSystem.message('请选择导出基本信息项!', 'warning')
      }
      if (this.msForm.caseName) {
        this.msForm.case = ''
      }
      const params = {
        rid: this.msForm.case,
        planName: this.msForm.case ? this.caseContent.planName : this.msForm.caseName,
        queryCritJson: JSON.stringify(this.$refs.queryCondition.getQueryForm()),
        basicInfoJson: JSON.stringify(this.checkArr),
        bhkitmJson: JSON.stringify(this.$refs.physicalProject.getSelectKey()),
        deptJson: JSON.stringify(this.$refs.physicalDepartment.getSelectKey()),
        ifAbnItem: this.$refs.physicalProject.ifAbnItem,
        exportAllItem: this.$refs.physicalProject.exportAllItem ? 1 : 0
      }
      this.$msSystem.postJson(this.api + '/npe/addOrModifyExportPlanSet-1', { ...params }, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.$msSystem.message(res.mess, 'success')
        this.$parent.getExportPlan()
        this.dialogVisible = false
      })
    },

    setGinsengInfo(obj) {
      this.ginsengInfo = obj
    },
    eventActive(idx) {
      this.activeIndex = idx
      if (this.activeIndex == 3) {
        this.$nextTick(() => {
          this.$refs.physicalDepartment.setDepartmentSelect()
        })
      }
    },
    dialogOpen() {
      this.$nextTick(() => {
        if (this.copyContent.case) {
          this.msForm.case = this.copyContent.case
        } else {
          this.$refs.queryCondition.msForm.insUnitUid = this.copyContent.insUnitUid
          this.$refs.queryCondition.msForm.crptId = this.copyContent.crptId
          this.$refs.queryCondition.msForm.perCrptIds = this.copyContent.perCrptIds
          this.$refs.queryCondition.msForm.workCrptIds = this.copyContent.workCrptIds

          this.$refs.queryCondition.msForm.deptIdList = this.copyContent.deptIdList
          this.$refs.queryCondition.msForm.peTypeList = this.copyContent.peTypeList
          this.$refs.queryCondition.msForm.bhkCodeStart = this.copyContent.bhkCodeStart
          this.$refs.queryCondition.msForm.bhkCodeEnd = this.copyContent.bhkCodeEnd
          this.$refs.queryCondition.msForm.bhkschIdList = this.copyContent.bhkschIdList
          this.$refs.queryCondition.msForm.ifRhk = this.copyContent.ifRhk
          this.$refs.queryCondition.msForm.settStatsList = this.copyContent.settStatsList
          this.$refs.queryCondition.msForm.ifDgn = this.copyContent.ifDgn
          this.$refs.queryCondition.msForm.comStatusList = this.copyContent.comStatusList
          this.msForm.ifSave = true
          this.$nextTick(() => {
            if (this.$refs.queryCondition.msForm.perCrptIds.length > 0) {
              this.$refs.queryCondition.initCrptId()
            }
            if (this.$refs.queryCondition.msForm.workCrptIds.length > 0) {
              this.$refs.queryCondition.initWorkCrptId()
            }
          })
          if (this.copyContent.queryBhkitmList.length > 0) {
            this.$refs.queryCondition.msForm.queryBhkitmList = this.copyContent.queryBhkitmList
            this.$refs.queryCondition.setSetting()
          }
        }
      })
    },
    dialogClose() {
      this.$parent.exportSetIndexShow = false
    },
    clearProject() {
      this.$refs.physicalProject?.setSelectKey([])
    }
  },
  beforeDestroy() {
    // 销毁时候释放
    this.caseTimeoutClear()
  }
}
</script>

<style lang="less" scoped>
/deep/ .standard-dialog {
  display: flex;
  flex-direction: column;
  min-height: 40vh;
  max-height: 90vh;
  .el-dialog__body {
    position: relative;
    display: flex;
    flex: 1;
    flex-direction: column;
    height: 0;
  }
}
.export-set-index-content {
  // height: 60vh;
  width: 100%;
  height: 100%;
  // background: #f2f7f9 !important;
  .set-form {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    .filter-wrap {
      padding: 8px 10px 0;
    }
    .set-divider {
      margin: 0 !important;
    }
    .tab-wrap {
      flex: 1;
      height: 0;
      .basic-info {
        width: 100%;
        height: 100%;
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
  }
}
</style>
