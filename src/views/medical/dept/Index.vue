<template>
  <!--科室特殊修改弹出框-->
  <el-dialog custom-class="ms-dialog standard-dialog" v-el-drag-dialog title="科室特殊修改" width="80%" top="5vh" :visible.sync="deptVisible" :close-on-click-modal="false" @closed="closeDialog">
    <div class="dept-special-edit">
      <div class="dept-special-edit-content">
        <div class="aside">
          <el-table class="ms-table" ref="singleDeptTable" row-key="rid" stripe :data="deptSpecialEditForm.deptList" @cell-click="tableCell" border highlight-current-row height="100%">
            <!-- 空状态 -->
            <template slot="empty">
              <empty-index style="margin-top: 100% !important;" :type="2"></empty-index>
            </template>
            <el-table-column prop="deptName" label="体检科室" header-align="center" align="left"></el-table-column>
          </el-table>
        </div>
        <div class="main">
          <div class="main-content">
            <ms-scrollbar-y ref="scrollbarRef" style="height: 100%">
              <div v-if="deptSpecialEditForm.deptList.length > 0">
                <!--电测听组件-->
                <electric-listen-index :ifCorrect="ifCorrect" :ifNegativeNum="ifNegativeNum" v-if="deptSpecialEditForm.deptInfo.deptSpecFunc === codeEnum.ELECTROAUDIOMETRY.key" :is-default="false" @changeElectroData="changeElectroData" ref="electricListenIndex"></electric-listen-index>
                <!--单科组件-->
                <single-branch-index v-if="!deptSpecialEditForm.deptInfo.deptSpecFunc" :is-default="false" @changeBhkitmCellclick="changeBhkitmCellclick" @changeEdit="changeBranchData" ref="singleBranchIndex"></single-branch-index>
                <!--图文组件-->
                <graphic-dept-index ref="graphicIndex" v-if="deptSpecialEditForm.deptInfo.deptSpecFunc === codeEnum.GRAPHICDEPT.key" @changeGraphicData="changeGraphicData"></graphic-dept-index>
              </div>
            </ms-scrollbar-y>
          </div>
          <!-- 右侧检查描述侧边栏弹框 -->
          <div class="main-aside" width="auto" v-if="!deptSpecialEditForm.deptInfo.deptSpecFunc">
            <bhkitm-desc-index ref="bhkitmDescIndex" :ifShow="rightCollapseShow" :ifPageEdit="rightCollapseEdit" :innerHeight="122" @change="changeBhkitmDesc"></bhkitm-desc-index>
          </div>
        </div>
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="deptVisible = false">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="modelConfirm">提交</el-button>
    </span>
  </el-dialog>
</template>
<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import SingleBranchIndex from '@/views/dept_exam/components/single_branch/Index.vue'
import ElectricListenIndex from '@/views/dept_exam/components/electric_listen/Index.vue'
import BhkitmDescIndex from '@/views/dept_exam/components/bhkitm_desc/Index.vue'
import GraphicDeptIndex from '@/views/dept_exam/graphic_result/components/Index.vue'

export default {
  name: 'DeptSpecialEditIndex',
  components: {
    SingleBranchIndex,
    ElectricListenIndex,
    BhkitmDescIndex,
    GraphicDeptIndex
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      codeEnum: CodeEnum,
      bhkId: '',
      deptVisible: false,
      deptSpecialEditForm: {
        // 完成录入的科室列表
        deptList: [],
        // 当前选中的科室
        deptInfo: {},
        // 页面数据
        pageData: {}
      },
      // 右侧侧边栏是否可编辑
      rightCollapseEdit: false,
      // 右侧侧边栏是否展开
      rightCollapseShow: false,
      //单个体检项目信息
      bhkitmRowData: {},
      ifCorrect: false,
      ifNegativeNum: false
    }
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  beforeCreate() {},
  created() {},
  mounted() {},
  methods: {
    /**
     * 展示弹出框
     */
    showDialog(bhkId) {
      this.bhkId = bhkId
      // 查询当前选中人员所涉及的科室信息
      this.searchBhkDeptList()
    },
    /**
     * 关闭弹出框
     */
    closeDialog() {
      this.deptVisible = false
      this.rightCollapseShow = false
      this.deptSpecialEditForm.deptList = []
      this.deptSpecialEditForm.deptInfo = {}
      this.deptSpecialEditForm.pageData = {}
    },
    /**
     * 当前人员涉及的科室信息
     */
    searchBhkDeptList() {
      this.$msSystem.get(
        this.api + '/npe/getDeptListByBhkId-1',
        {
          bhkId: this.bhkId,
          ifComplete: true
        },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.deptSpecialEditForm.deptList = data.deptList || []
            if (this.deptSpecialEditForm.deptList.length > 0) {
              this.deptVisible = true
            } else {
              this.$msSystem.message('当前人员未完成科室检查，不可修改', 'error')
              return
            }
            this.$nextTick(() => {
              if (this.deptSpecialEditForm.deptList.length > 0) {
                this.$refs['singleDeptTable'].setCurrentRow(this.deptSpecialEditForm.deptList[0])
                this.tableCell(this.deptSpecialEditForm.deptList[0])
              } else {
                this.deptSpecialEditForm.deptInfo = {}
              }
            })
          } else {
            return this.$msSystem.message(data.mess, 'error')
          }
        }
      )
    },

    /**
     * 科室选中事件
     */
    tableCell(row) {
      if (this.deptSpecialEditForm?.deptInfo?.deptSpecFunc === this.codeEnum.ELECTROAUDIOMETRY.key) {
        const { editMark, data } = this.$refs['electricListenIndex'].getElectroaudioData()
        this.changeElectroData(editMark, data)
      }
      this.deptSpecialEditForm.deptInfo = row
      if (row.singleBranchData) {
        this.deptSpecialEditForm.pageData = row.singleBranchData
        this.$nextTick(() => {
          if (!row.deptSpecFunc) {
            // 获取所有科室项目
            const arr = this.getAllBhk()
            this.$refs['singleBranchIndex'].setSingleBranchData(row.singleBranchData, arr)
          } else if (row.deptSpecFunc === this.codeEnum.ELECTROAUDIOMETRY.key) {
            this.$refs['electricListenIndex'].setElectricListenData(row.singleBranchData, this.bhkId)
          } else if (row.deptSpecFunc === this.codeEnum.GRAPHICDEPT.key) {
            this.$refs['graphicIndex'].setGraphicData(this.handlerIfSett(row.singleBranchData.bhksubList), null, row.singleBranchData.deptInfo)
          }
        })
      } else {
        if (!row.deptSpecFunc) {
          this.getSingleBranchData(row)
        } else if (row.deptSpecFunc === this.codeEnum.ELECTROAUDIOMETRY.key) {
          this.getElectricData(row)
        } else if (row.deptSpecFunc === this.codeEnum.GRAPHICDEPT.key) {
          this.getGraphicData(row)
        }
      }
    },
    // 处理图文科室数据
    handlerIfSett(arr) {
      return arr.map(e => {
        e.ifSett = true
        return e
      })
    },
    /**
     * 获取单科数据
     */
    getSingleBranchData(row) {
      this.$store.commit('ROUTER_LOADING', true)
      const singleData = {}
      singleData.deptInfo = {
        rid: row.rid,
        deptCode: row.deptCode,
        resultDesc: row.resultDesc,
        deptName: row.deptName,
        deptSpecFunc: row.deptSpecFunc
      }
      const param = { bhkId: this.bhkId, deptId: row.rid }
      this.$msSystem.get(
        this.api + '/npe/getBhkItmByDeptId-1',
        param,
        true,
        true,
        data => {
          if (data.type === '00') {
            // 性别
            singleData.sex = data.bhkInfo?.sex
            singleData.age = data.bhkInfo?.age
            singleData.maritalStatus = data.bhkInfo?.maritalStatus
            // 体检项目集合
            singleData.bhksubList = data.bhkInfo.bhksubList
            // 科室结论
            singleData.flwcntConcDetailList = data.bhkInfo.flwcntConcDetailList
            // 科室已选疾病
            singleData.bhksicknesList = data.bhkInfo.bhksicknesList
            // 体检项目涉及到的疾病
            singleData.basicSicknesList = data.bhkInfo.basicSicknesList
            // 科室项目图片
            singleData.fileList = data.bhkInfo.fileList || []
            // 科室流程
            singleData.tdTjFlwcnt = data.tdTjFlwcnt
            // 附件信息
            singleData.annexList = data.bhkInfo.annexList
            // 齿列数据
            singleData.cldataList = data.bhkInfo.cldataList
            // 特殊的项目结果（目前是：肺功能身高体重）
            singleData.spebhkitmList = data.spebhkitmList
            // 前置科室的检查项目
            singleData.frontsubList = data.bhkFrontsubList || []
            // 历史数据
            singleData.hisBhksubMap = data.bhkInfo.bhkitmHistoryMap
            singleData.ifEdit = true
            row.singleBranchData = singleData
            this.deptSpecialEditForm.pageData = JSON.parse(JSON.stringify(singleData))
            // 获取所有科室项目
            const arr = this.getAllBhk()
            this.$nextTick(() => {
              this.$refs['singleBranchIndex'].setSingleBranchData(singleData, arr)
            })
            this.$store.commit('ROUTER_LOADING', false)
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
            this.$store.commit('ROUTER_LOADING', false)
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
            this.$store.commit('ROUTER_LOADING', false)
          }
        },
        this.error
      )
    },

    // 获取所有科室项目
    getAllBhk() {
      const arr = []
      this.deptSpecialEditForm.deptList.map(e => {
        if (e.singleBranchData) {
          arr.push(e.singleBranchData)
        }
      })
      return arr
    },

    /**
     * 获取电测听数据
     */
    getElectricData(row) {
      this.$store.commit('ROUTER_LOADING', true)
      const singleData = {}
      singleData.deptInfo = {
        rid: row.rid,
        deptCode: row.deptCode,
        resultDesc: row.resultDesc,
        deptName: row.deptName,
        deptSpecFunc: row.deptSpecFunc
      }
      this.$msSystem.get(
        this.api + '/npe/getDctdata-1',
        { bhkId: this.bhkId },
        true,
        true,
        data => {
          const dctdata = data.dctdata
          this.ifCorrect = dctdata.ifCorrect
          this.ifNegativeNum = dctdata.ifNegativeNum
          // 体检记录id
          singleData.bhkId = dctdata.bhkId
          // 体检人员id
          singleData.empId = dctdata.bhk.fkByEmpId.rid
          // 附件信息
          singleData.annexList = dctdata.bhk.annexList || []
          // 电测听结果信息
          singleData.dctdataList = dctdata.dctdataList || []
          // 体检类型
          singleData.peTypeList = dctdata.peTypeList || []
          // 科室结论信息
          singleData.flwcntConcDetailList = dctdata.flwcntConcDetailList || []
          // 是否存在右耳骨导信息
          singleData.rightCheckMark = dctdata.rightCheckMark || false
          // 是否存在左耳骨导信息
          singleData.leftCheckMark = dctdata.leftCheckMark || false
          // 电测听配置信息
          singleData.parameterDctList = data.parameterDctList || []
          // 历史信息
          singleData.historyDataList = data.historyDataList || []
          // 登记是否包含骨导项目
          singleData.ifContainGd = dctdata.ifContainGd
          singleData.tdTjFlwcnt = dctdata.flwcnt
          // 特殊修改 不管是否完成是否去缺项延期
          singleData.tdTjFlwcnt.ifExve = false
          singleData.tdTjFlwcnt.ifMissItem = false
          singleData.tdTjFlwcnt.ifDelay = false
          row.singleBranchData = singleData
          this.deptSpecialEditForm.pageData = JSON.parse(JSON.stringify(singleData))
          this.$nextTick(() => {
            this.$refs['electricListenIndex'].setElectricListenData(singleData, this.bhkId)
          })
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.error
      )
    },

    getGraphicData(row) {
      const graphicData = {}
      graphicData.deptInfo = {
        rid: row.rid,
        deptCode: row.deptCode,
        resultDesc: row.resultDesc,
        deptName: row.deptName,
        deptSpecFunc: row.deptSpecFunc
      }
      this.$store.commit('ROUTER_LOADING', true)
      const param = { bhkId: this.bhkId, deptId: row.rid }
      this.$msSystem.get(
        this.api + '/npe/getBhkitmListByDeptIdAndBhkId-1',
        param,
        true,
        true,
        data => {
          if (data.type === '00') {
            const arr = []
            data.itmList.forEach(itm => {
              const bhksub = itm.bhksub
              const params = {
                rid: itm.rid,
                bhksubId: bhksub ? bhksub?.rid : '',
                bhkitm: { bhkitmName: itm.bhkitmName, rid: itm.rid },
                bhkitmId: itm.rid,
                bhkitmName: itm.bhkitmName,
                ifQualified: bhksub?.ifQualified ? bhksub.ifQualified : false,
                ifMissItem: bhksub?.ifMissItem ? bhksub.ifMissItem : false,
                ifDelay: bhksub?.ifDelay ? bhksub.ifDelay : false,
                delayDate: bhksub?.delayDate ? bhksub.delayDate : '',
                ifFollow: bhksub?.ifFollow ? bhksub.ifFollow : false,
                ifALevel: bhksub?.ifALevel ? bhksub.ifALevel : false,
                ifBLevel: bhksub?.ifBLevel ? bhksub.ifBLevel : false,
                rslt: bhksub?.rslt ? bhksub.rslt : '',
                rsltHtml: bhksub?.rsltHtml ? bhksub.rsltHtml : '',
                sicknessList: itm.bhksicknesExpList || [],
                proSummary: bhksub?.proSummary ? bhksub.proSummary : '',
                proSummaryHtml: bhksub?.proSummaryHtml ? bhksub.proSummaryHtml : '',
                picList: (itm.bhksubpicList && itm.bhksubpicList) || [],
                recordList: itm.bhksubRecordList,
                itmrsltempList: itm.itmrsltempList || []
              }
              arr.push(params)
            })
            graphicData.bhkitmPeTypeList = data.bhkitmPeTypeList
            graphicData.bhksubList = arr
            row.singleBranchData = graphicData
            this.deptSpecialEditForm.pageData = JSON.parse(JSON.stringify(graphicData))
            this.$nextTick(() => {
              this.$refs['graphicIndex'].setGraphicData(this.handlerIfSett(row.singleBranchData.bhksubList), null, row.singleBranchData.deptInfo)
            })
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.error
      )
    },

    /**
     * 单科数据改变事件
     */
    changeBranchData(editMark) {
      this.$nextTick(() => this.$msSystem.formErrorScrollbarY(this, this.$refs['scrollbarRef']))
    },

    /**
     * 体检项目行选中事件
     */
    changeBhkitmCellclick(data, ifShow, ifEdit) {
      this.rightCollapseShow = ifShow
      this.rightCollapseEdit = ifEdit
      if (data) {
        this.bhkitmRowData = data
        this.$nextTick(() => {
          this.$refs['bhkitmDescIndex'].setBhkitmDescData(data, ifShow, (this.deptSpecialEditForm.pageData && this.deptSpecialEditForm.pageData.bhksicknesList) || [])
        })
      }
    },
    /**
     * 右侧边栏改变事件
     */
    changeBhkitmDesc(data, ifShow) {
      if (data) {
        this.$set(this.bhkitmRowData, 'rslt', data.rslt)
        this.$set(this.bhkitmRowData, 'rsltHtml', data.rsltHtml)
        this.$set(this.bhkitmRowData, 'ifQualified', data.ifQualified)
        this.$set(this.bhkitmRowData, 'ifMissItem', data.ifMissItem)
        this.$set(this.bhkitmRowData, 'ifDelay', data.ifDelay)
        this.$set(this.bhkitmRowData, 'ifFollow', data.ifFollow)
        const sicknessList = data.sicknesCodeList
        // 设置疾病
        if (sicknessList) {
          this.$refs['singleBranchIndex'].resetSickIndex(sicknessList, data.clearSicknesCodeList || [])
        }
      }
      if (ifShow) {
        this.rightCollapseShow = ifShow
      }
    },

    /**
     * 电测听数据改变事件
     */
    changeElectroData(editMark, data) {
      // that.electricData.dctdataList = data.dctdataList
      // that.electricData.bhksubList = data.bhksubList
      // that.electricData.annexList = data.annexList
      // that.electricData.leftCheckMark = data.leftCheckMark
      // that.electricData.rightCheckMark = data.rightCheckMark
      // that.electricData.flwcntConcDetailList = data.flwcntConcDetailList || []
      this.deptSpecialEditForm.pageData.dctdataList = data.dctdataList
      this.deptSpecialEditForm.pageData.annexList = data.annexList
      this.deptSpecialEditForm.pageData.leftCheckMark = data.leftCheckMark
      this.deptSpecialEditForm.pageData.rightCheckMark = data.rightCheckMark
      this.deptSpecialEditForm.pageData.flwcntConcDetailList = data.flwcntConcDetailList
      if (data.bhksubList && data.bhksubList.length) {
        this.deptSpecialEditForm.pageData.bhksubList = data.bhksubList
        this.deptSpecialEditForm.deptList.forEach(item => {
          if (item?.deptSpecFunc === this.codeEnum.ELECTROAUDIOMETRY.key) {
            item.singleBranchData.bhksubList = data.bhksubList
            item.singleBranchData.dctdataList = data.dctdataList
            item.singleBranchData.annexList = data.annexList
            item.singleBranchData.flwcntConcDetailList = data.flwcntConcDetailList
            item.singleBranchData.leftCheckMark = data.leftCheckMark
            item.singleBranchData.rightCheckMark = data.rightCheckMark
          }
        })
      }
      this.$nextTick(() => this.$msSystem.formErrorScrollbarY(this, this.$refs['scrollbarRef']))
    },

    changeGraphicData(itemList) {
      this.$nextTick(() => this.$msSystem.formErrorScrollbarY(this, this.$refs['scrollbarRef']))
    },

    // 确认提交
    modelConfirm() {
      const that = this
      let indexRef = 'singleBranchIndex'
      if (that.deptSpecialEditForm.pageData.deptInfo.deptSpecFunc === that.codeEnum.ELECTROAUDIOMETRY.key) {
        indexRef = 'electricListenIndex'
      }
      // 图文
      if (that.deptSpecialEditForm.pageData.deptInfo.deptSpecFunc === that.codeEnum.GRAPHICDEPT.key) {
        indexRef = 'graphicIndex'
      }
      if (that.deptSpecialEditForm?.deptInfo?.deptSpecFunc === that.codeEnum.ELECTROAUDIOMETRY.key) {
        const { editMark, data } = that.$refs['electricListenIndex'].getElectroaudioData()
        that.changeElectroData(editMark, data)
      }
      that.$refs[indexRef].validateData(
        function() {
          const deptList = that.deptSpecialEditForm.deptList
          for (const i in deptList) {
            // 只提交修改过的科室检查信息
            if (deptList[i].singleBranchData) {
              // 图文科室数据处理
              if (deptList[i].deptSpecFunc === that.codeEnum.GRAPHICDEPT.key) {
                that.graphicDataInit(deptList[i])
              }
              const ifSuccess = that.validateSingleData(deptList[i], deptList[i].singleBranchData)
              if (!ifSuccess) {
                that.$refs['singleDeptTable'].setCurrentRow(deptList[i])
                that.tableCell(deptList[i])
                that.$nextTick(() => {
                  if (!deptList[i].deptSpecFunc) {
                    that.$refs['singleBranchIndex'].validateData(function() {})
                  } else if (deptList[i].deptSpecFunc === that.codeEnum.ELECTROAUDIOMETRY.key) {
                    that.$refs['electricListenIndex'].validateData(function() {})
                  } else if (deptList[i].deptSpecFunc === that.codeEnum.GRAPHICDEPT.key) {
                    that.$refs['graphicIndex'].validateData(function() {})
                  }
                })
                that.$msSystem.message(deptList[i].deptName + '未完成录入', 'error')
                return
              }
            }
          }
          // 提交数据
          that.uploadAnnexData()
        },
        function() {}
      )
    },
    graphicDataInit(dept) {
      // 体检项目集合
      const bhksubList = dept.singleBranchData.bhksubList
      const bhkitmPeTypeList = dept.singleBranchData.bhkitmPeTypeList
      const bhksicknesList = []
      const flwcntConcDetailMap = {}
      let bhksubpicList = []
      for (let i = 0; i < bhksubList.length; i++) {
        const item = bhksubList[i]
        if (!item.ifDelay && !item.ifMissItem) {
          // 图像
          bhksubpicList = bhksubpicList.concat(item.picList)
          // 疾病
          const sicknessList = item.sicknessList || []
          sicknessList.forEach(sickness => {
            bhksicknesList.push({ fkByBhkitmId: { rid: item.bhkitmId }, sicknesCode: sickness.sicknesCode })
          })
        }
        // 科室结论明细
        const bhkitmPeType = bhkitmPeTypeList.find(pe => {
          return pe.rid === item.bhkitmId
        })
        if (bhkitmPeType) {
          const peTypeStr = bhkitmPeType.peTypeStr.split('@$@')
          peTypeStr.forEach(peType => {
            const arr = flwcntConcDetailMap[peType] ? flwcntConcDetailMap[peType] : []
            arr.push(item)
            flwcntConcDetailMap[peType] = arr
          })
        }
      }
      const flwcntConcDetailList = []
      for (const key in flwcntConcDetailMap) {
        const flwcntConcDetail = { peType: key }
        const arr = flwcntConcDetailMap[key]
        flwcntConcDetail.organSummary = this.getOrganSummary(dept.deptName, arr)
        flwcntConcDetailList.push(flwcntConcDetail)
      }
      dept.singleBranchData.bhksubpicList = bhksubpicList
      dept.singleBranchData.flwcntConcDetailList = flwcntConcDetailList
      dept.singleBranchData.bhksicknesList = bhksicknesList
    },
    getOrganSummary(deptName, arr) {
      let index = arr.findIndex(item => {
        return !item.ifDelay
      })
      if (index < 0) {
        return deptName + '：延期未检'
      }
      index = arr.findIndex(item => {
        return !item.ifMissItem
      })
      if (index < 0) {
        return deptName + '：缺项未检'
      }
      const strArr = []
      arr.forEach(item => {
        strArr.push(item.proSummary)
      })
      return strArr.join(';')
    },
    /**
     * 上传附件信息
     */
    uploadAnnexData() {
      //先提交附件信息
      this.$store.commit('ROUTER_LOADING', true)
      const base64List = []
      const deptList = this.deptSpecialEditForm.deptList
      deptList.forEach(dept => {
        if (dept.singleBranchData && dept.singleBranchData.annexList && dept.singleBranchData.annexList.length > 0) {
          dept.singleBranchData.annexList.forEach(annex => {
            if ((annex.annexType === 2 || annex.annexType === 3) && annex.base64Data && !annex.base64Data2) {
              base64List.push(annex.base64Data)
            }
            if ((annex.annexType === 2 || annex.annexType === 3) && annex.base64Data && annex.base64Data2) {
              base64List.push(annex.base64Data)
              base64List.push(annex.base64Data2)
            }
            if ((annex.annexType === 4 || annex.annexType === 5) && annex.base64Data && annex.base64DataOther) {
              base64List.push(annex.base64Data)
              base64List.push(annex.base64DataOther)
            }
          })
        }
      })
      if (base64List.length > 0) {
        this.$msSystem.get(
          this.api + '/npe/generateUploadFileUid-1',
          { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_8.key },
          true,
          true,
          data => {
            if (data.type === '00') {
              this.uploadBase64Image(base64List, data.uid)
            } else if (data.type === '99') {
              this.$store.commit('ROUTER_LOADING', false)
              this.$router.push({ name: 'MsError', params: { mess: data.mess } })
            } else {
              this.$store.commit('ROUTER_LOADING', false)
              this.$msSystem.message(`${data.mess}`, 'error')
            }
          },
          this.error
        )
      } else {
        this.submitData()
      }
    },

    /**
     * 图片上传
     */
    uploadBase64Image(list, uid) {
      const deptList = this.deptSpecialEditForm.deptList
      this.$msSystem.postJson(
        this.file + '/files/uploadBase64Image?uid=' + uid,
        list,
        false,
        false,
        data => {
          if (data.type === '00') {
            const imagePathList = data.imagePathList
            let count = 0
            deptList.forEach(dept => {
              if (dept.singleBranchData && dept.singleBranchData.annexList && dept.singleBranchData.annexList.length > 0) {
                dept.singleBranchData.annexList.forEach(annex => {
                  if ((annex.annexType === 2 || annex.annexType === 3) && annex.base64Data && !annex.base64Data2) {
                    annex.annexPath = imagePathList[count]
                    count++
                  }
                  if ((annex.annexType === 2 || annex.annexType === 3) && annex.base64Data && annex.base64Data2) {
                    annex.annexPath = imagePathList[count]
                    count++
                    annex.annexOtherPath = imagePathList[count]
                    count++
                  }
                  if ((annex.annexType === 4 || annex.annexType === 5) && annex.base64Data && annex.base64DataOther) {
                    annex.annexPath = imagePathList[count]
                    count++
                    annex.annexOtherPath = imagePathList[count]
                    count++
                  }
                })
              }
            })
            this.submitData()
          } else if (data.type === '99') {
            this.$store.commit('ROUTER_LOADING', false)
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$store.commit('ROUTER_LOADING', false)
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },

    /**
     * 提交特殊修改数据
     */
    submitData() {
      const deptSubList = []
      const deptList = this.deptSpecialEditForm.deptList
      deptList.forEach(dept => {
        if (dept.singleBranchData) {
          deptSubList.push({
            deptId: dept.rid,
            bhksubList: dept.singleBranchData.bhksubList,
            // bhksicknesList: Tools.handlerSubmitSicknessList(dept.singleBranchData.bhksicknesList || [], dept.singleBranchData.bhksubList),
            bhksicknesList: [],
            flwcntConcDetailList: dept.singleBranchData.flwcntConcDetailList,
            cldataList: dept.singleBranchData.cldataList,
            bhksubpicList: dept.singleBranchData.bhksubpicList,
            dctdataList: dept.singleBranchData.dctdataList,
            annexList: dept.singleBranchData.annexList,
            fileList: dept.singleBranchData.fileList
          })
        }
      })
      const param = {
        bhkId: this.bhkId,
        ifModifyFlwcnt: false,
        ifValid: true,
        bhksubList: deptSubList,
        ifSpecialModify: true
      }
      this.$msSystem.postJson(
        this.api + '/npe/batchModfiyBhksub-1',
        param,
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$msSystem.message(data.mess, 'success')
            this.closeDialog()
            this.$store.commit('ROUTER_LOADING', false)
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
            this.$store.commit('ROUTER_LOADING', false)
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
            this.$store.commit('ROUTER_LOADING', false)
          }
        },
        this.error
      )
    },

    /**
     * 处理疾病选择提交
     */

    /**
     * 校验数据
     * dept:科室；data:数据集
     */
    validateSingleData(dept) {
      // 是否校验成功
      let ifSuccess = true
      // 体检项目集合
      const bhksubList = dept.singleBranchData.bhksubList
      const bhksub = bhksubList.find(sub => {
        if (dept.deptSpecFunc !== this.codeEnum.ELECTROAUDIOMETRY.key) {
          if ((!sub.rslt && sub.rslt !== 0 && !sub.ifDelay && !sub.ifMissItem) || (sub.ifDelay && !sub.delayDate && !dept.deptSpecFunc)) {
            return true
          } else {
            return false
          }
        } else {
          return false
        }
      })
      if (bhksub) {
        ifSuccess = false
      }
      if (ifSuccess) {
        // 科室结论
        const flwcntConcDetailList = dept.singleBranchData.flwcntConcDetailList
        const flowcnt = flwcntConcDetailList.find(conc => {
          return !conc.organSummary
        })
        if (flowcnt) {
          ifSuccess = false
        }
      }
      if (ifSuccess && dept.deptSpecFunc === this.codeEnum.ELECTROAUDIOMETRY.key) {
        // 校验电测听结果数据
        const dctdataList = dept.singleBranchData.dctdataList
        const dctdata = dctdataList.find(dct => {
          const flag = (!dct.xzyl && dct.xzyl !== 0) || (!dct.yl && dct.yl !== 0)
          if (dct.ear === 0 && dct.testtype === 1) {
            if (dept.singleBranchData.leftCheckMark && flag) {
              return true
            } else {
              return false
            }
          } else if (dct.ear === 1 && dct.testtype === 1) {
            if (dept.singleBranchData.rightCheckMark && flag) {
              return true
            } else {
              return false
            }
          } else {
            return flag
          }
        })
        if (dctdata) {
          ifSuccess = false
        }
      }
      return ifSuccess
    },

    // 关闭
    modelClose() {
      this.$refs[`msHandleModel_${this.uid}`].directClose()
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.dept-exam-layout {
  height: 100% !important;
  /deep/ .el-main {
    height: 100% !important;
  }
  /deep/ .el-aside {
    height: 100% !important;
  }
}
.dept-special-edit {
  width: 100%;
  height: 100%;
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
    width: 100%;
    height: 100%;
    font-size: 12px;
    // background-color: #f2f7f9;
    .aside {
      width: 165px;
      height: 100%;
      border-right: 1px #c6cfde solid;
    }
    .main {
      display: flex;
      flex: 1;
      width: 0;
      height: 100%;
      .main-content {
        flex: 1;
        width: 0;
        height: 100%;
      }
    }
  }
  &-footer {
    box-sizing: border-box;
    height: 48px;
    padding: 10px 12px 10px 0 !important;
    text-align: right;
    box-shadow: 0 1px 0 0 #d3dce6 inset !important;
    -webkit-app-region: no-drag !important;
  }
}
/deep/ .el-form-item__content .el-input-group {
  vertical-align: top !important;
}
/deep/ .ms-form .el-form-item .ms-input-composite .el-input-group__prepend .ms-select .el-input .el-input__inner,
.ms-form .el-form-item .ms-input-composite .el-input-group__append .ms-select .el-input .el-input__inner {
  // padding-top: 1px !important;
}
</style>
