<template>
  <!-- 采样 -->
  <div class="sampling-index">
    <action-index ref="actionIndex" :layoutActionList="layoutActionList" @tj="submit" @cx="query" @chex="revoke" @dy="printTube" @resetPrinter="resetPrinter" @eventExit="eventExit" :layoutList="[2, 3, 4]" @setInstrument="setInstrument">
      <dropdown-index :dropdown="dropdownList" @ks="samplingTypeSelected"></dropdown-index>
      <div slot="btn-right" style="display: flex; align-items: center; height: 52px">
        <el-divider direction="vertical"></el-divider>
        <el-checkbox class="ms-checkbox" v-model="printCode">提交后打条码</el-checkbox>
      </div>
      <template slot="btn-right">
        <!--仪器连接组件-->
        <instrument-connect-index :ref="instrumentConnectIndex" @faceMatchSuccess="faceMatchSuccess"></instrument-connect-index>
      </template>
    </action-index>
    <dept-search-index-4 ref="deptSearchIndex" @eventTableCurrent="personSelected" :collType="expandSearchObj.collType" :editing="collectionAmount > 0" @upperHeadFile="getHeadFile">
      <template slot="rightSlot">
        <div class="sampling-right">
          <ms-headline title="采样项目" />
          <div class="bar-code-search" v-show="customTube">
            <el-input ref="customTubeCodeInput" v-model.trim="customTubeCode" class="ms-input ms-input-append-button" @keyup.enter.native="customTubeScan" placeholder="请扫描或输入条码号">
              <el-button slot="append" icon="iconfont icon_op-Scan-L" />
            </el-input>
          </div>
          <ms-scrollbar-y :style="customTube ? 'height: calc(100% - 77px)' : 'height: calc(100% - 32px)'">
            <div class="sampling-right-main">
              <div v-for="item in itemList" :key="item.rid">
                <card-index v-bind:tubeType="selectedSamplingType.codeNo" v-bind:customTube="customTube" v-bind:customColor="item.barColor" v-bind:suffix="item.barSuffix" v-bind:code="item.barcode" v-bind:desc="item.bhkcombiText" v-bind:state="item.ifCollection" :collDoctor="item.collDoctor" :collTime="item.collTime">
                  <el-button class="ms-button ms-button-text-icon-28 movebtn" @click="eventRevoke(item)" v-if="item.ifCollection">撤销</el-button>
                </card-index>
              </div>
            </div>
          </ms-scrollbar-y>
        </div>
      </template>
    </dept-search-index-4>
    <!-- fastreport 打印、预览-->
    <frprint ref="frprint"></frprint>
    <!--批量合格进度弹出框-->
    <batch-progress-popup-index :progresspopup="batchSubmitDialog" @close="closeBatchSubmitDialog"></batch-progress-popup-index>
  </div>
</template>

<script>
import CardIndex from './components/card/Index.vue'
import { storeKeys } from '@/assets/js/disk_store'
import { CodeEnum } from '@/assets/js/enum'
import Tools from '@/assets/js/tools.js'
import BatchProgressPopupIndex from '@/views/inspection/components/progress/Index.vue'
export default {
  name: 'SamplingIndex',
  components: {
    CardIndex,
    BatchProgressPopupIndex
  },
  data() {
    return {
      // 批量审核弹出框表单
      batchSubmitDialog: {
        visible: false,
        dialogType: 1,
        percentage: 0,
        finishSize: 0,
        successSize: 0,
        dataSize: 0,
        failList: []
      },
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'tj', disabled: true },
        { name: 'chex', disabled: true },
        { name: 'dy', disabled: true }
      ],
      instrumentConnectIndex: 'sampling' + this.$msSystem.uuid(),
      dropdownList: [
        {
          name: 'ks',
          reportName: '',
          ico: require('@/assets/ico/ic_tianjiakeshi.svg'),
          list: []
        }
      ],
      ifInitSearch: false, // 是否手动触发人员切换
      printCode: false,
      customTube: false, //是否定制管
      samplingTypeList: [],
      selectedSamplingType: {
        codeName: '',
        codeNo: ''
      },
      expandSearchObj: {
        ifVisits: false,
        collType: ''
      },
      selectedPerson: null,
      itemList: [], //采样项目列表
      customTubeCode: '',
      collectionAmount: 0,
      menuCode: '492e05005f687d29',
      tipMess1: '该人员已采样，是否确定撤销？',
      tipMess2: '当前条码已采样，是否确定撤销？',
      selectRow: {}
    }
  },
  created() {},
  async mounted() {
    // 主窗口tabs将要移除事件
    window['eventTabsWillRemove'] = this.eventExit
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_COLL_TYPE.key, this.initSamplingTypeList)
    this.printCode = typeof (await this.$msJsStore.getJsStore(storeKeys.BARCODE_AFTER_SUBMISSION)) === 'string' ? Boolean(await this.$msJsStore.getJsStore(storeKeys.BARCODE_AFTER_SUBMISSION)) : false
    // 设置双目摄像头选择
    this.$refs[this.instrumentConnectIndex].initInstrumentList(this.menuCode, 3)
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  watch: {
    printCode: {
      async handler() {
        // 提交后打条码存入磁盘
        await this.$msJsStore.addJsStore([{ key: storeKeys.BARCODE_AFTER_SUBMISSION, value: this.printCode }])
      }
    }
  },
  methods: {
    closeBatchSubmitDialog() {
      this.batchSubmitDialog.visible = false
      this.query()
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    },
    /**
     * 初始化采样类型
     */
    async initSamplingTypeList(data) {
      const that = this
      that.samplingTypeList = data
      that.ifInitSearch = true
      if (that.samplingTypeList !== null && that.samplingTypeList.length > 0) {
        // 磁盘中读取用户历史选择的采集类型，没有默认选中码表第一个
        const collType = await this.$msJsStore.getJsStore(storeKeys.USER_COLL_TYPE)
        let simpleCode
        if (collType) {
          that.samplingTypeList.forEach(simple => {
            if (simple.codeNo === collType) {
              simpleCode = simple
              return
            }
          })
        }
        if (!simpleCode) {
          simpleCode = that.samplingTypeList[0]
        }
        that.selectedSamplingType = simpleCode
        that.expandSearchObj.collType = simpleCode.codeNo
        that.dropdownList[0].reportName = simpleCode.codeName
        Tools.checkCollCustom(that, that.expandSearchObj.collType, ifCustom => {
          that.customTube = ifCustom
        })
        // 对下拉列表赋值
        that.samplingTypeList.forEach(item => {
          item.menuname = item.codeName
          that.dropdownList[0].list.push(item)
        })
      }
    },
    /**
     * 采样类型变更
     * @param item
     */
    async samplingTypeSelected(index) {
      this.layoutActionList[3].disabled = true
      const item = this.dropdownList[0].list.find((menu, menuIndex) => {
        return index === menuIndex
      })
      // 采样类型一样不需要改变
      if (item.codeNo === this.selectedSamplingType.codeNo) {
        return
      }
      this.$refs['deptSearchIndex'].resetSearch()
      if (this.collectionAmount > 0) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('当前人员未提交，请确认是否重新选择？', '信息提示', {
            customClass: 'ms-message-box',
            iconClass: 'iconfont icon_td-Reconfirm-F',
            confirmButtonClass: 'ms-button ms-button-primary-28',
            cancelButtonClass: 'ms-button ms-button-secondary-28',
            confirmButtonText: '确认',
            showCancelButton: true,
            cancelButtonText: '取消',
            closeOnClickModal: false,
            type: 'warning'
          })
          .then(async () => {
            this.collectionAmount = 0
            this.itemList = []
            this.selectedSamplingType = item
            this.expandSearchObj.collType = item.codeNo
            this.dropdownList[0].reportName = item.codeName
            // 将选中的采集类型存入磁盘
            await this.$msJsStore.addJsStore([{ key: storeKeys.USER_COLL_TYPE, value: item.codeNo }])
            Tools.checkCollCustom(this, this.expandSearchObj.collType, ifCustom => {
              this.customTube = ifCustom
              // 定制管打印按钮禁用
              if (!this.customTube) {
                this.layoutActionList[3].disabled = false
              }
            })
            this.$refs['deptSearchIndex'].setBhkCodeInputFocus()
          })
          .catch(() => {
            this.$refs['deptSearchIndex'].setBhkCodeInputFocus()
          })
      } else {
        this.ifInitSearch = true
        this.itemList = []
        this.selectedSamplingType = item
        this.expandSearchObj.collType = item.codeNo
        this.dropdownList[0].reportName = item.codeName
        // 将选中的采集类型存入磁盘
        await this.$msJsStore.addJsStore([{ key: storeKeys.USER_COLL_TYPE, value: item.codeNo }])
        Tools.checkCollCustom(this, this.expandSearchObj.collType, ifCustom => {
          this.customTube = ifCustom
        })
      }
    },

    /**
     * 表格人员选中
     * @param row
     * @param index
     * @param ifBhkCodeSearch
     */
    personSelected(row, index, ifBhkCodeSearch, ifSearch) {
      this.selectRow = row
      const that = this
      that.ifInitSearch = ifSearch ? true : that.ifInitSearch
      if (!row) {
        this.selectedPerson = null
        this.itemList = []
        this.allBtnDisabled()
        return
      }
      if (ifBhkCodeSearch) {
        if (row.ifCollection) {
          that.repeatCollectionHandle(row, that.tipMess1, null)
        } else {
          // 非定制管 通过体检编号扫描 未采集的直接提交
          that.customTubeCode = ''
          that.personSelectedHandler(row, !that.customTube)
        }
      } else {
        that.customTubeCode = ''
        that.personSelectedHandler(row, false)
      }
    },
    /**
     * 人员选中处理
     * @param row
     */
    personSelectedHandler(row, ifSubmit) {
      this.collectionAmount = 0
      if (row == null) {
        this.itemList = []
        return
      }
      this.$store.commit('ROUTER_LOADING', true)
      const data = {
        bhkId: row.rid,
        collType: this.expandSearchObj.collType
      }
      this.$msSystem.get(
        this.api + '/npe/getBhkItmByCollType-1',
        data,
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.setPersonInf(data.bhkInfo, ifSubmit)
            if (data.errorInfo) {
              this.$msSystem.message(`${data.errorInfo}`, 'error')
            }
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },
    /**
     * 已采集扫码处理
     * tipMess 提示语句
     * barcode 传值则表示撤销这个单个条码
     */
    repeatCollectionHandle(row, tipMess, barcode) {
      const that = this
      if (row) {
        that.personSelectedHandler(row, false)
      }
      that.$msSystem
        .windowTop()
        .vm.$confirm(tipMess, '信息提示', {
          customClass: 'ms-message-box',
          iconClass: 'iconfont icon_td-Reconfirm-F',
          confirmButtonClass: 'ms-button ms-button-primary-28',
          cancelButtonClass: 'ms-button ms-button-secondary-28',
          confirmButtonText: '确认',
          showCancelButton: true,
          cancelButtonText: '取消',
          closeOnClickModal: false,
          type: 'warning'
        })
        .then(() => {
          that.revoke(barcode)
          that.customTubeCode = ''
          if (that.customTube) {
            that.$refs['customTubeCodeInput'].focus()
          } else {
            that.$refs['deptSearchIndex'].setBhkCodeInputFocus()
          }
        })
        .catch(() => {
          that.customTubeCode = ''
          that.$refs['deptSearchIndex'].setBhkCodeInputFocus()
        })
    },
    /**
     * 查询
     */
    query() {
      this.ifInitSearch = true
      this.$refs['deptSearchIndex'].setSearch(1, true)
    },

    /**
     * 提交
     */
    submit() {
      if (this.routerLoading) return
      if (this.$refs.deptSearchIndex.selectRid.length > 0) {
        this.submit1()
        return
      }
      const flag = this.itemList.every(e => e.ifCollection === true)
      if (this.customTube && this.collectionAmount !== this.itemList.length && !flag) {
        this.$msSystem.message(`采样未完成，无法提交`, 'error')
        return
      }
      const uncollectedList = this.itemList.filter(e => !this.customTube && !e.ifCollection)
      const data = {
        bhkId: this.selectedPerson.rid,
        collType: this.expandSearchObj.collType,
        barCodeList: !this.customTube ? uncollectedList : this.itemList
      }
      if (!uncollectedList.length && !this.customTube) return this.$msSystem.message(`该人员已采集，请勿重复采集`, 'error')
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/submitCombiByCollType-1',
        data,
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$store.commit('ROUTER_LOADING', false)
            this.selectedPerson.ifVisits = true
            this.$msSystem.message(`提交成功`, 'success')
            this.collectionAmount = 0
            // 提交后聚焦体检编号输入框
            this.$refs['deptSearchIndex'].setBhkCodeInputFocus()
            this.btnChange(true)
            if (!this.customTube) {
              this.itemList.forEach(item => {
                item.ifCollection = true
              })
            }
            if (this.printCode.toString() == 'true') {
              this.printTube()
            }
            // this.query()
            this.personSelectedHandler(this.selectRow, false)
          } else {
            this.$store.commit('ROUTER_LOADING', false)
            this.$msSystem.message(`${data.mess}`, 'error')
            if (this.customTube) return
            // 非定制管
            this.itemList.forEach(item => {
              item.ifCollection = false
            })
          }
        },
        this.error
      )
    },
    /**
     * 撤销
     */
    revoke(barcode) {
      if (this.$refs.deptSearchIndex.selectRid.length > 0) {
        this.revoke1()
        return
      }
      this.$store.commit('ROUTER_LOADING', true)
      const data = {
        bhkId: this.selectedPerson.rid,
        collType: this.expandSearchObj.collType,
        revokeType: 1
      }
      this.$msSystem.postJson(
        this.api + '/npe/revokeUnified-1',
        data,
        true,
        true,
        data => {
          if (data.type === '00') {
            this.selectedPerson.ifVisits = false
            this.collectionAmount = 0
            this.itemList.forEach(item => {
              if (!this.customTube) {
                item.ifCollection = false
              }
              if (item.ifCollection) {
                this.collectionAmount++
              }
            })
            this.btnChange(false)
            if (this.customTube) {
              this.$refs['customTubeCodeInput'].focus()
            } else {
              this.$refs['deptSearchIndex'].setBhkCodeInputFocus()
            }
            this.$msSystem.message(`撤销成功`, 'success')
            this.personSelectedHandler(this.selectRow, false)
          } else if (data.type === '99') {
            this.$store.commit('ROUTER_LOADING', false)
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.error
      )
    },

    // 单个卡片撤销
    eventRevoke(row) {
      this.$msSystem
        .windowTop()
        .vm.$confirm('请确认是否撤销采集？', '信息提示', {
          customClass: 'ms-message-box',
          iconClass: 'iconfont icon_td-Reconfirm-F',
          confirmButtonClass: 'ms-button ms-button-primary-28',
          cancelButtonClass: 'ms-button ms-button-secondary-28',
          confirmButtonText: '确认',
          showCancelButton: true,
          cancelButtonText: '取消',
          closeOnClickModal: false,
          type: 'warning'
        })
        .then(() => {
          // 体检项目信息ID集合
          const bhkitmcombiIdList = (row.bhkcombiList && row.bhkcombiList.map(e => e.fkByBhkitmcombiId?.rid)) || []
          this.$store.commit('ROUTER_LOADING', true)
          const data = {
            bhkId: this.selectedPerson.rid,
            collType: this.expandSearchObj.collType,
            bhkitmcombiIdList
          }
          this.$msSystem.postJson(
            this.api + '/npe/revokeSingleSampling-1',
            data,
            true,
            true,
            data => {
              this.$store.commit('ROUTER_LOADING', false)
              if (data.type === '00') {
                this.selectedPerson.ifVisits = false
                this.btnChange(false)
                if (this.customTube) {
                  this.$refs['customTubeCodeInput'].focus()
                } else {
                  this.$refs['deptSearchIndex'].setBhkCodeInputFocus()
                }
                this.$msSystem.message(`撤销成功`, 'success')
                this.personSelectedHandler(this.selectRow, false)
              } else {
                this.$msSystem.message(`${data.mess}`, 'error')
                this.$store.commit('ROUTER_LOADING', false)
              }
            },
            this.error
          )
        })
        .catch(() => {})
    },

    submit1() {
      if (this.routerLoading) return
      const array = this.$refs.deptSearchIndex.selectRid ?? []
      this.batchSubmitDialog.visible = true
      this.batchSubmitDialog.dataSize = array.length
      this.batchSubmitDialog.finishSize = 0
      this.batchSubmitDialog.successSize = 0
      this.batchSubmitDialog.failList = []
      if (this.batchSubmitDialog.dataSize > 0) {
        this.submitOne()
      }
    },
    submitOne() {
      const array = this.$refs.deptSearchIndex.selectRid ?? []
      const data = {
        bhkId: array[this.batchSubmitDialog.finishSize].rid,
        collType: this.expandSearchObj.collType
      }
      this.$msSystem.postJson(this.api + '/npe/submitCombiByCollType-1', data, true, true, data => {
        if (data.type == '00') {
          this.batchSubmitDialog.successSize++
        } else {
          this.batchSubmitDialog.failList.push({
            bhkCode: array[this.batchSubmitDialog.finishSize].bhkCode,
            personName: array[this.batchSubmitDialog.finishSize].personName,
            failureReason: data.mess
          })
        }
        this.batchSubmitDialog.finishSize++
        if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
          this.submitOne()
        }
      })
    },
    /**
     * 撤销
     */
    revoke1() {
      if (this.routerLoading) return
      const array = this.$refs.deptSearchIndex.selectRid ?? []
      this.batchSubmitDialog.visible = true
      this.batchSubmitDialog.dataSize = array.length
      this.batchSubmitDialog.finishSize = 0
      this.batchSubmitDialog.successSize = 0
      this.batchSubmitDialog.failList = []
      if (this.batchSubmitDialog.dataSize > 0) {
        this.revokeOne()
      }
    },
    revokeOne() {
      const array = this.$refs.deptSearchIndex.selectRid ?? []
      const data = {
        bhkId: array[this.batchSubmitDialog.finishSize].rid,
        collType: this.expandSearchObj.collType,
        revokeType: 1
      }

      this.$msSystem.postJson(this.api + '/npe/revokeUnified-1', data, true, true, data => {
        if (data.type == '00') {
          this.batchSubmitDialog.successSize++
        } else {
          this.batchSubmitDialog.failList.push({
            bhkCode: array[this.batchSubmitDialog.finishSize].bhkCode,
            personName: array[this.batchSubmitDialog.finishSize].personName,
            failureReason: data.mess
          })
        }
        this.batchSubmitDialog.finishSize++
        if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
          this.revokeOne()
        }
      })
    },

    // 重新设置打印机
    resetPrinter() {
      this.$refs.actionIndex.setreportTypeList([CodeEnum.REPORT_TYPE_19.key])
    },

    /**
     * 打印条码
     */
    async printTube() {
      this.printTubeFastreport()
    },

    // 条码打印-fastreport
    printTubeFastreport() {
      // 条码
      const tubePrintList = {
        reportType: CodeEnum.REPORT_TYPE_19.key,
        requestmode: 'postJson',
        api: '/npe/getBarCodePrintPath-1',
        dataList: [
          {
            params: {
              bhkId: this.selectedPerson.rid,
              collType: this.expandSearchObj.collType,
              reportType: CodeEnum.REPORT_TYPE_19.key
            }
          }
        ]
      }
      // 直接打印
      this.$refs.frprint.noshowpreview(tubePrintList)
      // 打印完后，让焦点回到条码输入框
      this.$nextTick(() => {
        this.$refs['deptSearchIndex'].setBhkCodeInputFocus()
      })
    },
    /**
     * 定制管条码扫描
     */
    customTubeScan() {
      const that = this
      if (that.customTubeCode && that.customTubeCode !== '') {
        that.customTubeCode = that.customTubeCode.toUpperCase()
        // 扫描已采集完成人的条码，扫描已存在的条码弹出框提示是否撤销，扫描不存在的条码提示：当前人员已采集
        if (that.selectedPerson.ifVisits) {
          // 判断扫描的条码是否已存在
          let ifExist = false
          that.itemList.forEach(item => {
            if (item.barcode && item.barcode.toUpperCase() === that.customTubeCode) {
              ifExist = true
            }
          })
          // 条码存在 提示是否撤销
          if (ifExist) {
            that.repeatCollectionHandle(null, that.tipMess2, that.customTubeCode)
          } else {
            that.customTubeCode = ''
            this.$refs['deptSearchIndex'].setBhkCodeInputFocus()
            that.$msSystem.message(`当前人员已采集，无法录入`, 'error')
          }
          return
        }
        that.$store.commit('ROUTER_LOADING', true)
        const data = {
          barcode: this.customTubeCode
        }
        that.$msSystem.get(
          that.api + '/npe/getIfRepeatByBarcode-1',
          data,
          true,
          true,
          data => {
            that.$store.commit('ROUTER_LOADING', false)
            if (data.type === '00') {
              if (data.ifRepeat) {
                that.$msSystem.message(`条码号重复，无法录入`, 'error')
                that.customTubeCode = ''
                return
              }
              let codeContained = false
              that.collectionAmount = 0
              that.itemList.map(e => {
                if (that.customTubeCode.indexOf(e.barSuffix.toUpperCase()) === 0) {
                  codeContained = true
                  e.barcode = that.customTubeCode
                  if (!e.ifCollection) {
                    e.ifCollection = true
                  }
                }
                if (e.ifCollection) {
                  that.collectionAmount++
                }
              })
              if (!codeContained) {
                that.$msSystem.message(`当前条码不匹配，请检查是否正确`, 'error')
                that.customTubeCode = null
                return
              }
              that.customTubeCode = null
              if (that.itemList.length === that.collectionAmount) {
                that.submit()
              }
            } else if (data.type === '99') {
              that.$router.push({ name: 'MsError', params: { mess: data.mess } })
            } else {
              that.$msSystem.message(`${data.mess}`, 'error')
            }
          },
          that.error
        )
      }
    },
    /**
     * 设置个人信息
     * @param bhkInfo 人员信息
     */
    setPersonInf(bhkInfo, ifSubmit) {
      this.selectedPerson = null
      this.itemList = []
      if (bhkInfo) {
        this.selectedPerson = bhkInfo
        this.btnChange(bhkInfo.ifVisits)
        this.itemList = bhkInfo.barCodeList
        if (this.customTube && !this.ifInitSearch) {
          this.$refs['customTubeCodeInput'].focus()
        } else {
          this.$refs['deptSearchIndex'].setBhkCodeInputFocus()
        }
        this.ifInitSearch = false
      }
      if (ifSubmit) {
        this.submit()
      }
    },
    /**
     * 按钮状态变更
     * @param samplingState
     */
    btnChange(samplingState) {
      this.layoutActionList.forEach(act => {
        if (act.name === 'tj') {
          act.disabled = false
        } else if (act.name === 'chex') {
          act.disabled = false
        } else if (act.name === 'dy') {
          act.disabled = false
        }
      })
      this.$nextTick(() => {
        this.$refs['deptSearchIndex'].setIfState(samplingState)
      })
    },
    /**
     * 所有按钮禁用
     */
    allBtnDisabled() {
      this.layoutActionList.forEach(act => {
        if (act.name === 'cx') {
          act.disabled = false
        } else {
          act.disabled = true
        }
      })
    },
    //设置仪器连接
    setInstrument() {
      this.$refs[this.instrumentConnectIndex].openInstSelectDialog()
    },
    // 获取当前选中人头像-设置到双目摄像头中
    getHeadFile(file) {
      this.$refs[this.instrumentConnectIndex] && this.$refs[this.instrumentConnectIndex].setCameraFile(file)
    },
    // 打开摄像头-开启人脸识别结果
    faceMatchSuccess(flag) {
      this.$refs['deptSearchIndex'] && this.$refs['deptSearchIndex'].setFaceSuccess(flag)
    },

    // tab关闭
    eventExit() {
      const that = this
      if (that.collectionAmount > 0) {
        that.$msSystem
          .windowTop()
          .vm.$confirm('当前人员未提交，请确认是否关闭', '信息提示', {
            customClass: 'ms-message-box',
            iconClass: 'iconfont icon_td-Reconfirm-F',
            confirmButtonClass: 'ms-button ms-button-primary-28',
            cancelButtonClass: 'ms-button ms-button-secondary-28',
            confirmButtonText: '确认',
            showCancelButton: true,
            cancelButtonText: '取消',
            closeOnClickModal: false,
            type: 'warning'
          })
          .then(() => {
            that.$msSystem.windowTop()['tabsRemove'](that.menuCode)
          })
          .catch(() => {})
      } else {
        if (that.customTubeCode) {
          that.$msSystem
            .windowTop()
            .vm.$confirm('请确认是否退出？', '信息提示', {
              customClass: 'ms-message-box',
              iconClass: 'iconfont icon_td-Reconfirm-F',
              confirmButtonClass: 'ms-button ms-button-primary-28',
              cancelButtonClass: 'ms-button ms-button-secondary-28',
              confirmButtonText: '确认',
              showCancelButton: true,
              cancelButtonText: '取消',
              closeOnClickModal: false,
              type: 'warning'
            })
            .then(() => {
              that.$msSystem.windowTop()['tabsRemove'](that.menuCode)
            })
            .catch(() => {})
        } else {
          that.$msSystem.windowTop()['tabsRemove'](that.menuCode)
        }
      }
    }
  },
  beforeDestroy() {
    // 还原摄像头store状态
    this.$msLocalStorage.addLocalStorage([{ key: 'IF_CAMERA_OPEN', value: JSON.stringify(0) }])
  }
}
</script>

<style lang="less" scoped>
.sampling-index {
  height: 100%;
  background: var(--pageBackGroundColor);
}
.dept-exam-layout {
  height: 100% !important;
  /deep/ .el-aside {
    height: 100% !important;
    border-right: 1px #c6cfde solid !important;
    box-shadow: 0 0 8px 1px rgba(92, 107, 131, 0.26), 1px -1px 0 0 #c6cfde inset, 0 1px 0 0 #c6cfde inset;
  }
  /deep/ .el-main {
    padding: 0 !important;
  }
}
.bar-code-search {
  width: 100%;
  padding: 8px 12px;
  border-bottom: 1px solid #c6cfde;
  .ms-input {
    width: 100% !important;
  }
}
.sampling-right {
  height: 100%;
  border-left: 1px solid #c6cfde;
  &-main {
    position: relative;
    height: 100%;
    overflow: auto;
  }
}
.movebtn {
  position: absolute;
  top: 6px;
  right: 6px;
  z-index: 10;
  height: 20px !important;
  > :first-child {
    color: #000 !important;
  }
}
</style>

<style lang="less"></style>
