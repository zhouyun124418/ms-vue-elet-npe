<template>
  <el-container class="graphic-result-layout">
    <el-main style="width: 1px">
      <div class="graphic-result-box">
        <div v-show="itemList.length > 0" style="height: 100%;">
          <div class="back-reason-line" v-show="flwcnt.backReason">
            <div class="back-reason-line-icon"></div>
            <div>{{ '退回原因：' + flwcnt.backReason }}</div>
          </div>
          <!--科室项目-->
          <div class="graphic-result-box-tab" style="width: 100%;">
            <div class="graphic-result-box-tab-li" :key="item.rid" v-for="item in itemList" :class="{ active: tab == item.rid, errorItem: item.errorItem }" @click="tabFul(item)">
              {{ item.bhkitmName }}
            </div>
          </div>
          <el-form class="ms-form" :style="scrollbarHeiht" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent>
            <ms-scrollbar-y style="height: 100%">
              <div style="border-bottom: 1px solid #cdcdcd">
                <div class="graphic-result-layout-radio-group">
                  <el-form-item label-width="20px">
                    <el-checkbox v-model="msForm.ifQualified" class="el-checkbox el-checkbox-l" label="合格" @change="changeCheckBox(1)" :disabled="bhk.ifExve || disabledEdit"></el-checkbox>
                    <el-checkbox v-model="msForm.ifMissItem" class="el-checkbox el-checkbox-c" label="缺项" @change="changeCheckBox(2)" :disabled="bhk.ifExve || disabledEdit"></el-checkbox>
                    <el-checkbox v-model="msForm.ifDelay" class="el-checkbox el-checkbox-r" label="延期" @change="changeCheckBox(3)" :disabled="bhk.ifExve || disabledEdit"></el-checkbox>
                  </el-form-item>
                  <el-form-item label-width="10px" prop="delayDate">
                    <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-if="msForm.ifDelay" v-model="msForm.delayDate" type="date" style="width: 122px !important;" format="yyyy-MM-dd" value-format="yyyy-MM-dd" :picker-options="startDatePicker" placeholder="选择日期" :disabled="bhk.ifExve || disabledEdit"></el-date-picker>
                  </el-form-item>
                  <el-form-item label-width="20px" style="float: right;">
                    <el-checkbox v-model="msForm.ifALevel" class="el-checkbox el-checkbox-all" label="A类" @change="changeCheckBox(5)" :disabled="bhk.ifExve || disabledEdit"></el-checkbox>
                    <el-checkbox v-model="msForm.ifBLevel" class="el-checkbox el-checkbox-all" label="B类" @change="changeCheckBox(6)" :disabled="bhk.ifExve || disabledEdit"></el-checkbox>
                    <el-checkbox v-model="msForm.ifFollow" class="el-checkbox el-checkbox-all" label="重大异常" @change="changeCheckBox(4)" :disabled="bhk.ifExve || disabledEdit"></el-checkbox>
                  </el-form-item>
                </div>
              </div>
              <div>
                <el-form-item label-width="20px" prop="rslt">
                  <div class="graphic-result-layout-heard-line">检查描述</div>
                  <div class="disease-select">
                    <ms-medit ref="dropdowneditor" leftSplitStr="[" rightSplitStr="]" :disabled="bhk.ifExve || disabledEdit" style="height: 90px;" @eventChange="editRslt"></ms-medit>
                  </div>
                </el-form-item>
              </div>
              <!-- <div>
                <el-form-item label-width="20px" prop="bhksicknes">
                  <div class="graphic-result-layout-heard-line">疾病选择</div>
                  <div class="disease-select">
                    <sickness-index ref="sicknessRef" :inner-width="sicknessWidth" :disabled="msForm.ifDelay || msForm.ifMissItem || bhk.ifExve || disabledEdit" @eventConfirm="eventConfirm"></sickness-index>
                  </div>
                </el-form-item>
              </div> -->
              <div>
                <el-form-item label-width="20px" prop="proSummary">
                  <div class="graphic-result-layout-heard-line" style="display:flex">
                    <span>项目小结</span>
                    <div class="ms-subtitle-button">
                      <el-button type="text" :disabled="bhk.ifExve || disabledEdit" @click="selectCommonPhrases">
                        <i class="ms-subtitle-button-select" />
                        选择
                      </el-button>
                    </div>
                  </div>
                  <div class="disease-select">
                    <ms-medit ref="dropdowneditorOne" leftSplitStr="[" rightSplitStr="]" :disabled="bhk.ifExve || disabledEdit" style="height: 90px;" @eventChange="editOneRslt"></ms-medit>
                  </div>
                </el-form-item>
              </div>
              <ms-subtitle title="图像" v-if="msForm.picList.length" slotLayout="left">
                <span style="margin-left: 15px;font-size: 12px;color: #999;">
                  双击预览图片
                </span>
              </ms-subtitle>
              <div class="img-div" v-if="msForm.picList.length">
                <el-form-item label-width="20px">
                  <div style="display:flex;flex-wrap: wrap;">
                    <div v-for="(img, imgIndex) in msForm.picList" v-bind:key="'col' + '_' + imgIndex">
                      <div style="position: relative" class="ms-image-view" @dblclick="imagePreview">
                        <el-image :src="file + img.picPath" :class="img.ifReport ? 'imgSelected' : 'imgUnSelected'" :style="{ cursor: !bhk.ifExve ? 'pointer' : 'not-allowed' }" @click="selectedImg(imgIndex)"></el-image>
                        <div class="img-delete" @click="removeImg(imgIndex)" v-if="!bhk.ifExve && !disabledEdit">
                          <i class="el-icon-delete"></i>
                        </div>
                        <div class="img-check" v-if="img.ifReport" @click="selectedImg(imgIndex)">
                          <span>
                            <i class="el-icon-success"></i>
                            已选择
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </el-form-item>
              </div>
              <ms-subtitle title="历史记录" style="z-index:0 !important">
                <div class="history">
                  <div class="history-mess" v-if="!bhk.ifExve && !disabledEdit">
                    <div class="icon"></div>
                    <div style="color:#004bc7">双击行导入历史结果</div>
                  </div>
                </div>
              </ms-subtitle>
              <el-table class="ms-table" style="width: 100%" row-key="rid" :data="msForm.recordList" border stripe :row-class-name="ifQualifiedRow" highlight-current-row @row-dblclick="historyClick">
                <el-table-column prop="examTime" width="100" header-align="center" align="left" border stripe label="检查日期">
                  <template slot-scope="scope">
                    {{ $msSystem.formatDate(scope.row.examTime, 'YYYY-MM-DD') }}
                  </template>
                </el-table-column>
                <el-table-column prop="proSummary" header-align="center" align="left" label="检查结论" show-overflow-tooltip></el-table-column>
                <el-table-column prop="ifQualified" width="100" header-align="center" align="center" label="是否合格">
                  <template slot-scope="scope">
                    <span :style="{ color: scope.row.ifFollow ? '#DE4B4B' : '' }">
                      {{ scope.row.ifDelay || scope.row.ifMissItem ? '' : scope.row.ifFollow ? '异常' : scope.row.ifQualified ? '合格' : '不合格' }}
                    </span>
                    <i class="graphic-result-box-qualified-img" :style="followIconSvg" v-if="!scope.row.ifQualified && !scope.row.ifDelay && !scope.row.ifMissItem" />
                  </template>
                </el-table-column>
                <el-table-column prop="img" width="80" header-align="center" align="center" label="图片">
                  <template slot-scope="scope" v-if="scope.row.bhksubpicList.length > 0">
                    <el-image style="width: 15px; height: 15px; margin: 0 6px" :src="packIconSvg" @click="getImgList(scope.row.bhksubpicList)"></el-image>
                    <span style="font-size: 12px; line-height: 12px;color: #0045f9">{{ scope.row.bhksubpicList.length }}</span>
                  </template>
                </el-table-column>
              </el-table>
            </ms-scrollbar-y>
          </el-form>
        </div>
        <empty-index v-if="itemList.length === 0" :type="2"></empty-index>
      </div>
    </el-main>
    <el-aside width="auto">
      <div v-if="ifShowdescription" style="width: 250px">
        <ms-headline title="结果描述">
          <i class="iconfont icon_fr-DoubleRight-L" @click="ifShowTemplate" />
        </ms-headline>
        <div class="template-search">
          <el-input class="ms-input ms-input-append-button" v-model="itmrsltempForm.name" placeholder="请输入关键词模糊搜索" clearable>
            <el-button slot="append" icon="el-icon-search" />
          </el-input>
        </div>
        <div>
          <ms-scrollbar-y style="height: calc(100% - 130px)">
            <el-table class="ms-table" style="width: 100%" row-key="rid" :key="'key' + indexKey" :data="getItmrsltempList(msForm.itmrsltempList)" border stripe :show-header="false" @row-click="rowClick" :row-class-name="selectedTemplateRow">
              <template slot="empty">
                <empty-index style="margin-top: 50px !important;" :type="2"></empty-index>
              </template>
              <el-table-column prop="itmrsltempName" header-align="center" align="left" label="模板名称">
                <template slot-scope="scope">
                  {{ scope.row.itmrsltempName }}
                  <ms-sign style="line-height: 16px" innerBgColor="#41b678" v-if="scope.row.ifQualified">合格</ms-sign>
                  <ms-sign style="line-height: 16px" innerBgColor="#ffaf01" v-if="scope.row.ifALevel">A类</ms-sign>
                  <ms-sign style="line-height: 16px" innerBgColor="#ffaf01" v-if="scope.row.ifBLevel">B类</ms-sign>
                </template>
              </el-table-column>
            </el-table>
          </ms-scrollbar-y>
        </div>
      </div>
      <div class="collapsed" v-if="!ifShowdescription">
        <div class="collapse-button" @click="ifShowTemplate">
          <i class="iconfont icon_fr-DoubleLeft-L" />
        </div>
        <div class="collapsed-panel" style="color: #3953b3">结果描述</div>
      </div>
    </el-aside>
    <el-dialog custom-class="ms-dialog standard-dialog" top="5vh" :modal="false" v-el-drag-dialog title="图片预览" :visible.sync="dialogVisible" :close-on-click-modal="false" append-to-body>
      <div v-swiper:mySwiper="swiperOptions" style="width:100%;height:100%">
        <div class="swiper-wrapper">
          <div class="swiper-slide" v-for="(item, index) in msForm.picList" :key="index" style="display: flex;align-items: center;justify-content: center;">
            <el-image :src="file + item.picPath" style="height:100%"></el-image>
          </div>
        </div>
        <div class="swiper-button-next"></div>
        <div class="swiper-button-prev"></div>
      </div>
    </el-dialog>
    <CommonPhrasesIndex ref="selectCommonPhrasesIndex" title="常用语" keyName="conclusion" @comfirmWords="comfirmWords"></CommonPhrasesIndex>
  </el-container>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import ToolsSelf from './../js/tool.js'
import bus from '@/views/dept_exam/electro_audiometer/js/tool.js'
import { directive } from 'vue-awesome-swiper'
// import 'swiper/css/swiper.min.css'
import 'swiper/css/swiper.css'

export default {
  name: 'GraphicDeptIndex',
  components: {},
  props: {},
  directives: {
    swiper: directive
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      file: this.$store.state.file,
      toolSelf: ToolsSelf,
      ifShowdescription: true,
      tab: '',
      itemListOld: [],
      itemList: [],
      getIndex: '',
      flwcnt: { backReason: '' },
      bhk: {
        ifExve: false
      },
      dept: {},
      disabledEdit: false,
      ifShowImg: false,
      missDelayDefaultDes: null,
      fileList: [],
      msForm: {
        rid: '',
        bhkitmId: '',
        bhkitmName: '',
        ifQualified: false,
        ifMissItem: false,
        ifDelay: false,
        ifALevel: false,
        ifBLevel: false,
        delayDate: '',
        ifFollow: false,
        rslt: '',
        rsltHtml: '',
        sicknessList: [],
        proSummary: '',
        proSummaryHtml: '',
        picList: [],
        recordList: [],
        itmrsltempList: []
      },
      sicknessWidth: 1228,
      itmrsltempForm: { name: '' }, // 结果描述选中数据
      startDatePicker: {
        disabledDate: time => {
          return new Date().getTime() > time.getTime()
        }
      },
      indexKey: 1, // 右侧结果描述刷新
      rules: {
        rslt: [{ validator: this.validateRslt, trigger: ['blur', 'change'] }],
        proSummary: [{ validator: this.validateProSummary, trigger: ['blur', 'change'] }]
      },
      backReasonHeight: 0,
      graphicResultBoxTabHeight: 0,
      oldRid: '',
      swiperOptions: {
        slidesPerView: 1,
        // spaceBetween: 30,
        navigation: {
          nextEl: '.swiper-button-next',
          prevEl: '.swiper-button-prev'
        }
      },
      dialogVisible: false,
      ifSubmitPicDept: false
    }
  },
  watch: {
    msForm: {
      handler(newVal) {
        const ifEditing = this.hasChange()
        this.$emit('changeGraphicData', this.itemList, ifEditing)
      },
      deep: true
    },
    itemListOld: {
      handler(v) {
        const ifEditing = this.hasChange()
        this.$emit('changeGraphicData', this.itemList, ifEditing)
      },
      deep: true
    }
  },
  computed: {
    swiper() {
      return this.$refs.mySwiper.$swiper
    },
    skin() {
      return this.$store.state.skin
    },
    packIconSvg() {
      return require('@/assets/ico/ic_wenjianjia.svg')
    },
    followIconSvg() {
      return `background: url(${require('@/assets/ico/ic_warning.svg')}) center center no-repeat`
    },
    scrollbarHeiht() {
      return `height: calc(100% - ${this.backReasonHeight + this.graphicResultBoxTabHeight}px)`
    }
  },
  created() {
    // 获取在线参数缺项、延期默认说明
    Tools.missDelayDefaultInstructions(this, res => {
      this.missDelayDefaultDes = res
    })
    this.getGraphicSubmit()
  },
  mounted() {
    bus.$on('update2PIC', fileList => {
      this.msForm.picList = _.concat(
        this.msForm.picList,
        _.map(fileList, m => {
          return {
            picPath: m,
            picName: m,
            ifReport: false,
            fkByBhkId: { rid: this.bhk.rid },
            fkByBhkitmId: { rid: this.tab },
            fkByDeptId: { rid: this.dept.rid }
          }
        })
      )
    })
    // 退回原因
    this.$msBases.listenDocumentWH(document.getElementsByClassName('back-reason-line'), (offsetWidth, offsetHeight) => (this.backReasonHeight = offsetHeight))
    // 科室项目
    this.$msBases.listenDocumentWH(document.getElementsByClassName('graphic-result-box-tab'), (offsetWidth, offsetHeight) => (this.graphicResultBoxTabHeight = offsetHeight))
    // 监听document宽高变化
    this.$msBases.listenDocumentWH(document.getElementsByClassName('graphic-result-box'), this.sicknesCallback)
  },

  methods: {
    selectCommonPhrases() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getTjDeptConclusionListByDeptId-1', { deptId: this.dept.rid }, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type == '00') {
          this.$refs.selectCommonPhrasesIndex.setShowDialog(res.tjDeptConclusionList || [])
        }
      })
    },
    comfirmWords(arr = []) {
      if (arr.length == 0) return
      let proSummaryHtml = this.$refs.dropdowneditorOne.getHtml()
      if (!proSummaryHtml) {
        proSummaryHtml = ''
      }
      arr.forEach(item => {
        if (proSummaryHtml.indexOf(item.conclusion) == -1 && item.conclusion) {
          proSummaryHtml = proSummaryHtml + '<br/>' + item.conclusion
        }
      })
      if (proSummaryHtml) {
        this.$refs.dropdowneditorOne.setEchoHtml(proSummaryHtml)
      }
      this.editOneRslt()
    },

    getGraphicSubmit() {
      this.$msSystem.get(
        this.$store.state.api + '/systematic/getParameterListByParameterKeys-0',
        { parameterKeys: 'IF_SUBMIT_PIC_DEPT' },
        false,
        true,
        data => {
          const parameterList = data.parameterList
          if (parameterList.length === 0) {
            this.ifSubmitPicDept = false
          } else {
            this.ifSubmitPicDept = parameterList[0].parameterValue == 1 ? true : false
          }
        },
        error => {
          this.ifSubmitPicDept = false
        }
      )
    },
    historyClick(row) {
      if (this.bhk.ifExve || this.disabledEdit) return
      this.$emit('setHistoryData', [row])
    },
    imagePreview() {
      this.dialogVisible = true
    },
    // 提交
    validateData(callback) {
      // 验证当前数据
      this.$nextTick(() => {
        this.$refs['msForm'].validate(valid => {
          if (valid) {
            // const data = this.$refs.sicknessRef && this.$refs.sicknessRef.getCheckDataList()
            this.msForm.sicknessList = []
            // 判断体检项目是否全部项目以录入
            let ifError = false
            // 获取项目列表
            const newItemList = this.getItemList()
            for (const key in newItemList) {
              let error = false
              const item = newItemList[key]
              if (!item.ifDelay && !item.ifMissItem) {
                if (!item.rslt || !item.proSummary) {
                  error = true
                }
                if (error) {
                  const errorIndex = newItemList.findIndex(it => {
                    return it.rid === item.rid
                  })
                  if (errorIndex >= 0) {
                    this.$set(item, 'errorItem', true)
                  }
                  ifError = error
                }
              }
            }
            if (ifError) {
              return callback('存在未完成项目,无法提交')
            }
            return callback()
          }
        })
      })
    },

    /**
     *  图片处理每行4个
     */
    listToArrayList(imgList, num) {
      const iconArr = []
      if (imgList.length > 0) {
        imgList.forEach((item, index) => {
          const page = Math.floor(index / num)
          if (!iconArr[page]) {
            iconArr[page] = []
          }
          iconArr[page].push(item)
        })
      }
      return iconArr
    },
    tabFul(item, ifInit) {
      if (this.tab === item.rid) {
        // const data = this.$refs.sicknessRef && this.$refs.sicknessRef.getCheckDataList()
        this.msForm.sicknessList = []
        return
      }
      this.tab = item.rid
      // 切换
      if (!ifInit) {
        this.indexKey++
        this.getIndex = null
        // const data = this.$refs.sicknessRef && this.$refs.sicknessRef.getCheckDataList()
        this.msForm.sicknessList = []
        const rslt = this.$refs.dropdowneditor.getText()
        this.msForm.rslt = rslt
        const rsltHtml = this.$refs.dropdowneditor.getHtml()
        this.msForm.rsltHtml = rsltHtml
        const proSummary = this.$refs.dropdowneditorOne.getText()
        this.msForm.proSummary = proSummary
        const proSummaryHtml = this.$refs.dropdowneditorOne.getHtml()
        this.msForm.proSummaryHtml = proSummaryHtml
      }
      this.msForm = item
      this.$set(this.msForm, 'errorItem', false)
      this.$nextTick(() => {
        // 缺项、延期
        if (this.msForm.ifDelay || this.msForm.ifMissItem) {
          this.$set(this.msForm, 'sicknessList', [])
          // this.$refs.sicknessRef && this.$refs.sicknessRef.setEchoCheckDataCodeList([])
        }
        // 检查描述
        if (item.rsltHtml) {
          this.$refs.dropdowneditor.setEchoHtml(item.rsltHtml)
        } else if (item.rslt) {
          this.$refs.dropdowneditor.setEchoHtml('')
          this.$refs.dropdowneditor.setTemplateText(item.rslt)
        } else {
          this.$refs.dropdowneditor.setEchoHtml('')
          this.$refs.dropdowneditor.setTemplateText('')
        }

        // 小结
        if (item.proSummaryHtml) {
          this.$refs.dropdowneditorOne.setEchoHtml(item.proSummaryHtml)
        } else if (item.proSummary) {
          this.$refs.dropdowneditorOne.setEchoHtml('')
          this.$refs.dropdowneditorOne.setTemplateText(item.proSummary)
        } else {
          this.$refs.dropdowneditorOne.setEchoHtml('')
          this.$refs.dropdowneditorOne.setTemplateText('')
        }
        // 缺项、延期默认赋值
        if (item.ifSett && !item.rsltHtml && !item.rslt && (!this.msForm.ifDelay || !this.msForm.ifMissItem)) {
          const rslt = this.msForm.ifDelay ? this.missDelayDefaultDes?.delayDescribe : this.msForm.ifMissItem ? this.missDelayDefaultDes?.missItemDescribe : ''
          this.$set(this.msForm, 'rslt', rslt)
          this.$refs.dropdowneditor.setTemplateText(rslt)
        }
        // 检查描述默认赋值
        if (!item.rsltHtml && !item.rslt && !this.msForm.ifDelay && !this.msForm.ifMissItem && item.ifSett && !item.ifFollow && !item.ifBLevel && !item.ifALevel) {
          const defaultObj = item.itmrsltempList.find(e => e.ifDefault)
          if (!defaultObj) {
            this.msForm.rslt = ''
            this.msForm.rsltHtml = ''
            this.$refs.dropdowneditor.setEchoHtml('')

            this.msForm.proSummary = ''
            this.msForm.proSummaryHtml = ''
            this.$refs.dropdowneditorOne.setEchoHtml('')
          } else {
            this.$refs.dropdowneditor.setEchoHtml(defaultObj.itmrsltempDesc)
            this.msForm.ifQualified = defaultObj.ifQualified
            this.$set(this.msForm, 'rslt', defaultObj.itmrsltempDesc)
            const rsltHtml = this.$refs.dropdowneditor.getHtml()
            this.$set(this.msForm, 'rsltHtml', rsltHtml)
            const bhkitmName = this.msForm.ifSummary ? this.msForm.bhkitmName + '：' : ''
            this.$refs.dropdowneditorOne.setEchoHtml(bhkitmName + defaultObj.concl)
            this.$set(this.msForm, 'proSummary', bhkitmName + defaultObj.concl)
            const proSummaryHtml = this.$refs.dropdowneditorOne.getHtml()
            this.$set(this.msForm, 'proSummaryHtml', proSummaryHtml)
            //解决设置默认值页面变动，导致切换左侧人员列表时提示未保存弹窗
            this.itemListOld.forEach(i => {
              if (i.rid == item.rid) {
                i.ifQualified = defaultObj.ifQualified
                i.rsltHtml = rsltHtml
                i.proSummary = bhkitmName + defaultObj.concl
              }
            })
          }
        }
        // 性别过滤
        const filterSex = this.bhk && this.bhk.sex === CodeEnum.CODE_SEX_MAN.key ? CodeEnum.CODE_SEX_WOMAN.key : this.bhk && this.bhk.sex === CodeEnum.CODE_SEX_WOMAN.key ? CodeEnum.CODE_SEX_MAN.key : ''
        // 过滤性别
        if (filterSex) {
          // this.$refs.sicknessRef && this.$refs.sicknessRef.setFilterSex(filterSex)
        }
        // 疾病选择
        // const sicknesCodeArr = this.msForm.sicknessList.map(item => item.sicknesCode)
        // this.$nextTick(() => {
        //   this.$refs.sicknessRef && this.$refs.sicknessRef.setEchoCheckDataCodeList(sicknesCodeArr || [])
        // })
        // 清除校验
        this.$nextTick(() => {
          this.$refs['msForm'] && this.$refs['msForm'].clearValidate()
        })
      })
    },
    tabFulClear(item) {
      this.tab = item.rid
      this.msForm = item
      this.$set(this.msForm, 'errorItem', false)
      this.$nextTick(() => {
        this.$set(this.msForm, 'sicknessList', [])
        // this.$refs.sicknessRef && this.$refs.sicknessRef.setEchoCheckDataCodeList([])
        // 检查描述
        this.$refs.dropdowneditor.setEchoHtml('')
        this.$refs.dropdowneditor.setTemplateText('')
        // 小结
        this.$refs.dropdowneditorOne.setEchoHtml('')
        this.$refs.dropdowneditorOne.setTemplateText('')
        // 性别过滤
        const filterSex = this.bhk && this.bhk.sex === CodeEnum.CODE_SEX_MAN.key ? CodeEnum.CODE_SEX_WOMAN.key : this.bhk && this.bhk.sex === CodeEnum.CODE_SEX_WOMAN.key ? CodeEnum.CODE_SEX_MAN.key : ''
        // 过滤性别
        // if (filterSex) {
        //   this.$refs.sicknessRef && this.$refs.sicknessRef.setFilterSex(filterSex)
        // }
        // 清除校验
        this.$nextTick(() => {
          this.$refs['msForm'] && this.$refs['msForm'].clearValidate()
        })
      })
    },
    changeCheckBox(type) {
      const bhkitmName = this.msForm.ifSummary ? this.msForm.bhkitmName + '：' : ''
      if (type === 1 && this.msForm.ifQualified) {
        this.$set(this.msForm, 'ifDelay', false)
        this.$set(this.msForm, 'ifMissItem', false)
        this.$set(this.msForm, 'ifFollow', false)
        this.$set(this.msForm, 'ifALevel', false)
        this.$set(this.msForm, 'ifBLevel', false)
        // 默认
        const obj = this.msForm.itmrsltempList.find(e => e.ifDefault)
        const rslt = (obj && obj.itmrsltempDesc) || ''
        this.$refs.dropdowneditor.setEchoHtml(rslt)
        this.$set(this.msForm, 'rslt', rslt)
        const rsltHtml = this.$refs.dropdowneditor.getHtml()
        this.$set(this.msForm, 'rsltHtml', rsltHtml)
        // 清除疾病
        // this.$refs.sicknessRef && this.$refs.sicknessRef.setEchoCheckDataCodeList([])
        const qualifiedContent = (obj && obj.concl) || ''
        const defaultNotice = !qualifiedContent ? '' : bhkitmName + qualifiedContent
        this.$refs.dropdowneditorOne.setEchoHtml(defaultNotice)
        this.$set(this.msForm, 'proSummary', defaultNotice)
        const proSummaryHtml = this.$refs.dropdowneditorOne.getHtml()
        this.$set(this.msForm, 'proSummaryHtml', proSummaryHtml)
      }
      if (type === 2) {
        if (this.msForm.ifMissItem) {
          this.$set(this.msForm, 'ifQualified', false)
          this.$set(this.msForm, 'ifDelay', false)
          this.$set(this.msForm, 'ifFollow', false)
          this.$set(this.msForm, 'ifALevel', false)
          this.$set(this.msForm, 'ifBLevel', false)
          this.$set(this.msForm, 'rslt', this.missDelayDefaultDes?.missItemDescribe)
          this.$set(this.msForm, 'rsltHtml', this.missDelayDefaultDes?.missItemDescribe)
          this.$refs.dropdowneditor.setEchoHtml(this.missDelayDefaultDes?.missItemDescribe)
          this.$set(this.msForm, 'proSummary', bhkitmName + this.missDelayDefaultDes?.missItemDescribe)
          this.$set(this.msForm, 'proSummaryHtml', bhkitmName + this.missDelayDefaultDes?.missItemDescribe)
          this.$refs.dropdowneditorOne.setEchoHtml(bhkitmName + this.missDelayDefaultDes?.missItemDescribe)

          this.$set(this.msForm, 'picList', [])
          // this.$refs.sicknessRef && this.$refs.sicknessRef.setEchoCheckDataCodeList([])
        } else {
          // this.$set(this.msForm, 'proSummary', '')
          this.$set(this.msForm, 'proSummary', '')
          this.$set(this.msForm, 'proSummaryHtml', '')
          this.$refs.dropdowneditorOne.setEchoHtml('')
          this.$refs.dropdowneditorOne.setTemplateText('')
        }
      }
      if (type === 3) {
        if (this.msForm.ifDelay) {
          this.$set(this.msForm, 'ifQualified', false)
          this.$set(this.msForm, 'ifMissItem', false)
          this.$set(this.msForm, 'ifFollow', false)
          this.$set(this.msForm, 'ifALevel', false)
          this.$set(this.msForm, 'ifBLevel', false)
          this.$set(this.msForm, 'rslt', this.missDelayDefaultDes.delayDescribe)
          this.$set(this.msForm, 'rsltHtml', this.missDelayDefaultDes.delayDescribe)
          this.$refs.dropdowneditor.setEchoHtml(this.missDelayDefaultDes.delayDescribe)
          this.$set(this.msForm, 'proSummary', bhkitmName + this.missDelayDefaultDes?.delayDescribe)
          this.$set(this.msForm, 'proSummaryHtml', bhkitmName + this.missDelayDefaultDes?.delayDescribe)
          this.$refs.dropdowneditorOne.setEchoHtml(bhkitmName + this.missDelayDefaultDes?.delayDescribe)

          this.$set(this.msForm, 'picList', [])
          // this.$refs.sicknessRef && this.$refs.sicknessRef.setEchoCheckDataCodeList([])
          if (!this.msForm.delayDate) {
            this.$set(this.msForm, 'delayDate', new Date(new Date().setDate(new Date().getDate() + 7)))
          }
        } else {
          // this.$set(this.msForm, 'proSummary', '')
          this.$set(this.msForm, 'proSummary', '')
          this.$set(this.msForm, 'proSummaryHtml', '')
          this.$refs.dropdowneditorOne.setEchoHtml('')
          this.$refs.dropdowneditorOne.setTemplateText('')
        }
      } else if (type === 4 || type === 5 || type === 6) {
        if (this.msForm.ifQualified || this.msForm.ifMissItem || this.msForm.ifDelay) {
          // 重大异常
          this.$set(this.msForm, 'ifQualified', false)
          this.$set(this.msForm, 'ifMissItem', false)
          this.$set(this.msForm, 'ifDelay', false)
          this.$set(this.msForm, 'rslt', '')
          this.$set(this.msForm, 'rsltHtml', '')
          this.$refs.dropdowneditor.setEchoHtml('')
          this.$set(this.msForm, 'proSummary', '')
          this.$set(this.msForm, 'proSummaryHtml', '')
          this.$refs.dropdowneditorOne.setEchoHtml('')
          this.$set(this.msForm, 'picList', [])
          // this.$refs.sicknessRef && this.$refs.sicknessRef.setEchoCheckDataCodeList([])
          this.$nextTick(() => {
            this.$refs['msForm'].clearValidate(['proSummary'])
          })
        }
        if (type === 4) {
          this.$set(this.msForm, 'ifALevel', false)
          this.$set(this.msForm, 'ifBLevel', false)
        }
        if (type === 5) {
          this.$set(this.msForm, 'ifFollow', false)
          this.$set(this.msForm, 'ifBLevel', false)
        }
        if (type === 6) {
          this.$set(this.msForm, 'ifFollow', false)
          this.$set(this.msForm, 'ifALevel', false)
        }
      }
    },
    /**
     * 结果描述展示隐藏
     */
    ifShowTemplate() {
      this.ifShowdescription = !this.ifShowdescription
    },
    /**
     * 结果描述查询
     */
    getItmrsltempList(list) {
      if (this.itmrsltempForm.name) {
        return list.filter(item => {
          return item.itmrsltempName.indexOf(this.itmrsltempForm.name) >= 0
        })
      }
      return list
    },
    /**
     * 结果描述点击
     */
    rowClick(row) {
      if (this.msForm.ifDelay || this.msForm.ifMissItem) {
        this.$refs.dropdowneditor.setTemplateText('')
        this.$refs.dropdowneditorOne.setTemplateText('')
        return
      }
      if (this.bhk.ifExve || this.disabledEdit) {
        return
      }
      const bhkitmName = this.msForm.ifSummary ? this.msForm.bhkitmName + '：' : ''
      const ifQualified = row.ifQualified
      // 新选数据为合格
      if (ifQualified) {
        // 清除疾病
        // this.$refs.sicknessRef && this.$refs.sicknessRef.setEchoCheckDataCodeList([])
        this.$set(this.msForm, 'rslt', row.itmrsltempDesc)
        // 项目小结
        // this.$set(this.msForm, 'proSummary', this.msForm.bhkitmName + '：' + row.concl)
        this.$nextTick(() => {
          this.$set(this.msForm, 'rslt', '')
          this.$set(this.msForm, 'rsltHtml', '')
          this.$refs.dropdowneditor.setTemplateText('')
          this.$refs.dropdowneditor.setEchoHtml('')
          this.$refs.dropdowneditor.setTemplateText(row.itmrsltempDesc)
          this.$refs.dropdowneditor.setEchoHtml(row.itmrsltempDesc)
          this.$refs.dropdowneditor.focus()

          this.$set(this.msForm, 'proSummary', '')
          this.$set(this.msForm, 'proSummaryHtml', '')
          this.$refs.dropdowneditorOne.setTemplateText('')
          this.$refs.dropdowneditorOne.setEchoHtml('')
          this.$refs.dropdowneditorOne.setTemplateText(bhkitmName + row.concl)
          this.$refs.dropdowneditorOne.setEchoHtml(bhkitmName + row.concl)
        })
      } else {
        // 模板关联疾病处理
        if (row.itmrsltempsicknesExpList && row.itmrsltempsicknesExpList.length > 0) {
          // const sicknessList = this.$refs.sicknessRef && this.$refs.sicknessRef.getCheckDataList()
          const sicknessArr = []
          // sicknessList.forEach(item => {
          //   sicknessArr.push(item.sicknesCode)
          // })
          row.itmrsltempsicknesExpList.forEach(item => {
            if (sicknessArr.indexOf(item.sicknesCode) < 0) {
              sicknessArr.push(item.sicknesCode)
            }
          })
          // this.$refs.sicknessRef && this.$refs.sicknessRef.setEchoCheckDataCodeList(sicknessArr)
        }
        // 原状态合格  新状态不合格结论 重新赋值
        if (this.msForm.ifQualified) {
          this.$nextTick(() => {
            this.$set(this.msForm, 'rslt', '')
            this.$set(this.msForm, 'rsltHtml', '')
            this.$refs.dropdowneditor.setTemplateText('')
            this.$refs.dropdowneditor.setEchoHtml('')
            this.$refs.dropdowneditor.setTemplateText(row.itmrsltempDesc)

            const str = !this.msForm.sicknessList.length ? bhkitmName + row.concl : (this.msForm.proSummary += '、' + row.concl)
            this.$set(this.msForm, 'proSummary', '')
            this.$set(this.msForm, 'proSummaryHtml', '')
            this.$refs.dropdowneditorOne.setTemplateText('')
            this.$refs.dropdowneditorOne.setEchoHtml('')
            if (!this.msForm.sicknessList.length) {
              this.$refs.dropdowneditorOne.setTemplateText(bhkitmName + row.concl)
            } else {
              this.$refs.dropdowneditorOne.setTemplateText(this.msForm.proSummary)
              this.$refs.dropdowneditorOne.setTemplateText(row.concl)
            }
            this.oldRid = row.rid
          })
        } else {
          this.$nextTick(() => {
            this.$refs.dropdowneditor.setTemplateText(row.itmrsltempDesc)
            if (this.oldRid !== row.rid) {
              this.$refs.dropdowneditorOne.setTemplateText(this.msForm.proSummary ? row.concl : bhkitmName + row.concl)
              this.oldRid = row.rid
            }
          })
        }
        this.$nextTick(() => {
          // 当前行
          // this.$refs.sicknessRef && this.$refs.sicknessRef.setMatchText(row.concl)
          this.$refs.dropdowneditor.focus()
        })
      }
      this.getIndex = row
      this.$set(this.msForm, 'ifQualified', ifQualified)
      this.$set(this.msForm, 'ifALevel', row.ifALevel)
      this.$set(this.msForm, 'ifBLevel', row.ifBLevel)
      if (ifQualified) {
        this.$set(this.msForm, 'ifDelay', false)
        this.$set(this.msForm, 'ifMissItem', false)
        this.$set(this.msForm, 'ifFollow', false)
        this.$set(this.msForm, 'ifALevel', false)
        this.$set(this.msForm, 'ifBLevel', false)
      }
      if (row.ifALevel || row.ifBLevel) {
        this.$set(this.msForm, 'ifQualified', false)
        this.$set(this.msForm, 'ifDelay', false)
        this.$set(this.msForm, 'ifMissItem', false)
        this.$set(this.msForm, 'ifFollow', false)
      }
    },
    /**
     * 结果描述选中添加class
     */
    selectedTemplateRow({ row, rowIndex }) {
      if (this.getIndex && row.rid === this.getIndex.rid) {
        return 'template_class'
      }
    },
    /**
     * 新增图片
     */
    addImg() {
      if (this.bhk.ifExve || this.msForm.ifDelay || this.msForm.ifMissItem || this.disabledEdit) return
      // 新增图片
      ToolsSelf.generateBase64ImageUid(this)
    },
    /**
     * 获取本地图片设置
     */
    setInitFileList(fileList) {
      this.fileList = fileList
      this.itemList.map(e1 => {
        e1.picList = []
        fileList.map(e => {
          const fileSuffix = Tools.getPdfFileName(e)
          e1.picList.push({
            picName: fileSuffix,
            picPath: e,
            ifReport: false,
            fkByBhkId: { rid: this.bhk.rid },
            fkByBhkitmId: { rid: e1?.bhkitm?.rid },
            fkByDeptId: { rid: this.dept.rid }
          })
        })
      })
    },
    /**
     * 设置仪器传过来的数据
     */
    setInstData(data) {
      const bhkitmValueObj = {}
      data.forEach(item => {
        const key = 'itmId' + item.bhkitmId
        bhkitmValueObj[key] = item.bhkitmValue
      })
      return
      this.itemList.bhksubList.forEach(itm => {
        const value = bhkitmValueObj['itmId' + itm.bhkitm.rid]
        if (value && this.disabledEdit && itm.ifSett) {
          this.$set(itm, 'rslt', value)
          this.$set(itm, 'ifMissItem', false)
          this.$set(itm, 'ifDelay', false)
          this.$set(itm, 'disabled', false)
          this.sizeCal(itm)
        }
      })
    },
    /**
     * 历史记录图片预览
     */
    getImgList(bhksubpicList) {
      // const arr = []
      // bhksubpicList.forEach(item => {
      //   arr.push(this.file + item.picPath)
      // })
      const arr = bhksubpicList.map(item => {
        if (item.picPath.split(',').length > 1) {
          return item.picPath
            .split(',')
            .map(it => `${process.env.VUE_APP_FILE}${it}`)
            .join(',')
        }
        return `${process.env.VUE_APP_FILE}${item.picPath}`
      })
      this.$msSystem.windowTop()['imagePreview'](arr, 0)
    },
    /**
     * 历史记录选中
     */
    ifQualifiedRow({ row, rowIndex }) {
      return row.ifFollow ? 'qualify-class' : ''
    },
    /**
     * 图片选中
     */
    selectedImg(index1) {
      if (this.bhk.ifExve || this.disabledEdit) {
        return
      }
      if (this.msForm.picList[index1].ifReport) {
        const check = !this.msForm.picList[index1].ifReport
        this.msForm.picList[index1].ifReport = check
      } else {
        this.msForm.picList[index1].ifReport = true
      }
    },
    showImgList(index, index1) {
      const arr = []
      this.msForm.picList.forEach(item => {
        arr.push(this.file + item.picPath)
      })
      this.$msSystem.windowTop()['imagePreview'](arr, index * 4 + index1)
    },
    /**
     * 图片删除
     */
    removeImg(index1) {
      this.msForm.picList.splice(index1, 1)
    },
    /**
     * 验证
     */
    validateRslt: function(rules, value, callback) {
      const rslt = this.$refs.dropdowneditor.getText()
      if (!rslt) {
        return callback(new Error('检查描述不能为空'))
      }
      return callback()
    },
    validateProSummary: function(rules, value, callback) {
      const rslt = this.$refs.dropdowneditorOne.getText()
      if (!rslt) {
        return callback(new Error('项目小结不能为空'))
      }
      return callback()
    },
    validateDelayDate: function(rules, value, callback) {
      if (this.msForm.ifDelay && !this.msForm.delayDate) {
        return callback(new Error('延期日期不能为空'))
      }
      return callback()
    },
    editRslt() {
      const rsltHtml = this.$refs.dropdowneditor.getHtml()
      this.msForm.rsltHtml = rsltHtml
      const rslt = this.$refs.dropdowneditor.getText()
      this.$set(this.msForm, 'rslt', rslt)
      this.$nextTick(() => {
        this.$refs.msForm.validateField('rslt')
      })
    },
    editOneRslt() {
      const proSummaryHtml = this.$refs.dropdowneditorOne.getHtml()
      this.msForm.proSummaryHtml = proSummaryHtml
      const proSummary = this.$refs.dropdowneditorOne.getText()
      this.$set(this.msForm, 'proSummary', proSummary)
      this.$nextTick(() => {
        this.$refs.msForm.validateField('proSummary')
      })
    },
    /**
     * 疾病选中回调
     */
    eventConfirm() {
      // const data = this.$refs.sicknessRef && this.$refs.sicknessRef.getCheckDataList()
      this.msForm.sicknessList = []
    },
    /**
     * 监听组件宽高
     */
    sicknesCallback(offsetWidth, offsetHeight) {
      this.sicknessWidth = (offsetWidth - 25) * 0.99
    },
    // 判断内容是否变更
    hasChange() {
      if (this.bhk.ifExve) return false
      return ToolsSelf.compareDate(this, this.itemList, this.itemListOld)
    },
    // 父组件调用、获取要提交的数据
    getItemList() {
      const index = this.itemList.findIndex(e => e.rid === this.tab)
      this.tabFul(this.itemList[index], false)
      return this.itemList
    },
    // 父组件调用，赋值
    setGraphicData(itmList, bhk, dept, flwcnt) {
      // 根据参数判断，直接赋默认值
      if (this.ifSubmitPicDept) {
        itmList.forEach(item => {
          item.errorItem = false
          // 缺项、延期默认赋值
          if (item.ifSett && !item.rsltHtml && !item.rslt && (!item.ifDelay || !item.ifMissItem)) {
            const rslt = item.ifDelay ? this.missDelayDefaultDes?.delayDescribe : item.ifMissItem ? this.missDelayDefaultDes?.missItemDescribe : ''
            this.$set(item, 'rslt', rslt)
            this.$set(item, 'rsltHtml', rslt)
          }
          // 检查描述默认赋值
          if (!item.rsltHtml && !item.rslt && !item.ifDelay && !item.ifMissItem && item.ifSett && !item.ifFollow && !item.ifBLevel && !item.ifALevel) {
            const defaultObj = item.itmrsltempList.find(e => e.ifDefault)
            if (!defaultObj) {
              item.rslt = ''
              item.rsltHtml = ''
              item.proSummary = ''
              item.proSummaryHtml = ''
            } else {
              this.$refs.dropdowneditor.setEchoHtml(defaultObj.itmrsltempDesc)
              item.ifQualified = defaultObj.ifQualified
              item.rslt = defaultObj.itmrsltempDesc
              item.rsltHtml = defaultObj.itmrsltempDesc
              const bhkitmName = item.ifSummary ? item.bhkitmName + '：' : ''
              item.proSummary = bhkitmName + defaultObj.concl
              item.proSummaryHtml = bhkitmName + defaultObj.concl
            }
          }
        })
      }

      this.ifShowImg = bhk && bhk.ifExve
      this.flwcnt = { backReason: '' }
      this.flwcnt = Object.assign(this.flwcnt, flwcnt)
      this.bhk = Object.assign(this.bhk, bhk)
      this.dept = Object.assign(this.dept, dept)
      this.itemList = itmList
      this.tabFul(this.itemList[0], true)
      this.itemListOld = JSON.parse(JSON.stringify(itmList))
      // 未收费项目禁止录入
      const res = itmList.find(e => e.ifSett === false)
      this.disabledEdit = res ? true : false
      if (this.disabledEdit && !this.bhk.ifExve) return this.$msSystem.message(`存在未收费的项目,无法录入！`, 'error')
    },
    // 父组件调用，初始化组件数据
    setInitData(flag) {
      ToolsSelf.initData(this, flag)
    },
    // 父组件调用，保存后给itemListOld赋值
    setItemListOld() {
      this.itemListOld = JSON.parse(JSON.stringify(this.itemList))
    },
    error() {
      this.$msSystem.message(`网络连接失败`, 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  destroyed() {
    bus.$off('update2PIC')
  }
}
</script>

<style lang="less" scoped>
.history {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  &-mess {
    display: flex;
    align-items: center;
    font-size: 12px;
    .icon {
      width: 14px;
      height: 14px;
      margin-right: 6px;
      margin-left: 10px;
      content: url('../../../../assets/images/inspection/info.svg');
    }
  }
}
.graphic-result-box {
  height: 100%;
  &-tab {
    display: -webkit-box;
    align-items: center;
    overflow-x: auto;
    background: linear-gradient(180deg, #fff, #f2f7f9);
    box-shadow: 0 4px 13px -9px #c2d0df, 0 0 0 0 #c6cfde inset, 0 -1px 0 0 #c6cfde inset;
    &-li {
      height: 30px;
      padding: 0 20px;
      font-size: 12px;
      line-height: 30px;
      text-align: center;
      cursor: pointer;
      background: #eef2f7;
      border-right: 1px solid #c6cfde;
      border-bottom: 1px solid #c6cfde;
    }
    .active {
      font-weight: 600;
      color: #3953b3;
      background: linear-gradient(180deg, #fff, #f2f7f9);
    }
  }
  &-qualified-img {
    display: inline-block;
    width: 11px;
    height: 11px;
    margin-right: 8px;
    background-size: 100% 100% !important;
  }
  /deep/ .ms-table {
    border-bottom: 1px solid #c6cfde !important;
  }
  .el-table tbody tr {
    pointer-events: none;
  }
}
.graphic-result-layout {
  height: 100% !important;
  // border: 1px solid red;
  /deep/ .el-aside {
    height: 100% !important;
  }
  /deep/ .el-main {
    padding: 0 !important;
    border-right: 1px solid #c6cfde;
    border-left: 1px solid #c6cfde;
  }
  &-radio-group {
    margin-top: 7px;
    /deep/ .el-checkbox .el-checkbox__label {
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
      font-size: 12px !important;
      color: #000;
    }
    /deep/ .el-checkbox .el-checkbox__inner {
      width: 16px;
      height: 16px;
      border: 1px solid #2683eb !important;
      border-radius: 50% !important;
    }
    /deep/ .el-checkbox .el-checkbox__inner::after {
      left: 5px;
      height: 8px;
    }
  }
  &-heard-line {
    margin: 8px 0;
    font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
    font-size: 12px;
    line-height: 12px;
    color: #202937;
    text-align: left;
  }
}
.el-form-item {
  width: 100%;
}
.graphic-result-layout-radio-group .el-form-item {
  width: unset;
}
.collapsed {
  width: 23px;
  height: 100%;
  background: linear-gradient(90deg, #f2f7f9, #fff);
  .collapse-button {
    width: 100%;
    line-height: 28px;
    text-align: center;
  }
  .collapsed-panel {
    display: flex !important;
    align-items: center;
    justify-content: center;
    height: calc(100% - 60px) !important;
    padding-left: 7px !important;
    font-size: 12px !important;
    color: #22548c !important;
  }
}
.template-search {
  padding: 9px 12px;
  .ms-input {
    width: 100% !important;
  }
}
.disease-select {
  width: calc(100% - 13px);
}
.errorItem {
  color: red !important;
}
.img-delete {
  position: absolute;
  top: 8px;
  right: 8px;
  font-size: 16px;
  color: #fff;
  cursor: pointer;
}
.img-check {
  position: absolute;
  bottom: 10px;
  left: 0;
  width: 100%;
  height: 25px;
  font-size: 12px;
  line-height: 25px;
  color: #fff;
  text-align: center;
  background: rgba(17, 170, 102, 0.5);
}
.ms-image-view {
  display: inline-block;
  width: 100px;
  height: 100px;
  margin-right: 12px;
  border-radius: 4px;
  box-shadow: 0 2px 14px 0 #dce8e8;
  .imgSelected {
    width: 100%;
    height: 100%;
    cursor: pointer;
    border: 2px solid #46ac00;
    border-bottom: none;
  }
  .imgUnSelected {
    width: 100%;
    height: 100%;
    cursor: pointer;
    border: 2px solid rgba(0, 0, 0, 0);
    border-bottom: none;
  }
}
.el-checkbox-l {
  padding: 0 9px;
  margin: unset !important;
  border: 1px solid #a8b6cd;
  border-top-left-radius: 4px;
  border-bottom-left-radius: 4px;
}
.el-checkbox-c {
  padding: 0 9px;
  margin: unset !important;
  border-top: 1px solid #a8b6cd;
  border-bottom: 1px solid #a8b6cd;
}
.el-checkbox-r {
  padding: 0 9px;
  margin: unset !important;
  border: 1px solid #a8b6cd;
  border-top-right-radius: 4px;
  border-bottom-right-radius: 4px;
}
.el-checkbox-all {
  padding: 0 9px;
  margin-right: 12px;
  border: 1px solid #a8b6cd;
  border-radius: 4px;
}
/deep/ .el-checkbox-all .el-checkbox__input.is-checked .el-checkbox__inner,
.el-checkbox__input.is-indeterminate .el-checkbox__inner {
  background: #de4b4b !important;
}
/deep/ .el-checkbox-all .el-checkbox__input.is-checked .el-checkbox__inner {
  border: 1px solid #de4b4b !important;
}
.ms-form .el-form-item {
  margin-bottom: 7px !important;
}
.img-div {
  display: flex;
  margin: 8px 2% 0 0;
}
.img-div .el-form-item {
  margin-bottom: unset !important;
}
.control-bar-index {
  height: 100% !important;
}
.back-reason-line {
  display: flex;
  padding: 5px;
  font-size: 12px;
  color: #004bc7;
  user-select: none;
  background: #f4f9ff;
  border-bottom: 1px #c6cfde solid;
  &-icon {
    width: 16px;
    height: 16px;
    margin-right: 6px;
    margin-left: 10px;
    content: url('../../../../assets/images/inspection/info.svg');
  }
}
.iconfont {
  cursor: pointer !important;
}
.standard-dialog {
  width: 50% !important;
}
.ms-subtitle-button {
  margin-left: 9px;
  .el-button {
    padding: 0;
    font-size: 12px;
    color: rgba(0, 0, 0, 1);
    i {
      float: left;
      width: 12px;
      height: 12px;
      margin-right: 4px;
    }
  }
  &-select {
    content: url('../../../../assets/images/inspection/select.svg');
  }
}
</style>

<style lang="less">
.qualify-class {
  background: #ffebf0 !important;
}

// .el-table--striped .el-table__body tr.qualify-class td.el-table__cell {
//   background: unset !important;
// }
.template_class {
  background: #ffd479 !important;
}
.el-table--striped .el-table__body tr.template_class td.el-table__cell {
  background: unset !important;
}

// .ms-table .el-table__body tr.el-table__row--striped td {
//   box-shadow: unset !important;
// }
.el-checkbox__input.is-disabled.is-checked .el-checkbox__inner::after {
  border-color: #2683eb;
}
.el-checkbox-all .el-checkbox__input.is-disabled.is-checked .el-checkbox__inner::after {
  border-color: #fff;
}
.el-tooltip__popper {
  max-width: 800px;
}
</style>
