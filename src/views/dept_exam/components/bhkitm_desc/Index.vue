<template>
  <!-- 单科录入右侧抽屉-定性项目描述以及历史记录 -->
  <div class="bhkitm-desc-index">
    <div v-show="rightCollapseShow" style="width: 300px;height:100%">
      <div class="bhkitm-desc-index-box">
        <ms-headline title="结果描述" v-if="show || itmrsldscShow">
          <i class="iconfont icon_fr-DoubleRight-L" style="color: #22548c !important;cursor: pointer" @click="rightCollapseShow = !rightCollapseShow" />
        </ms-headline>
        <!-- 职业、放射体检增加项目组合提醒 -->
        <div class="bhkitm-desc-index-wake-list" v-show="show">
          <div class="bhkitm-desc-index-wake-item">
            <div class="bhkitm-desc-index-wake">
              <img src="../../../../assets/ico/ic_xinxi.svg" alt="" />
              <div>{{ gbz188Wake }}</div>
            </div>
          </div>
        </div>
        <div class="desc-select-panel" v-show="itmrsldscShow">
          <div class="desc-text">
            <div>检查描述</div>
            <el-input v-if="!rightCollapseEdit" style="width:100% !important;" class="ms-textarea" :rows="4" type="textarea" placeholder="" resize="none" v-model="descRowData.rslt" :disabled="!rightCollapseEdit"></el-input>
            <div v-else>
              <ms-medit ref="dropdowneditor" leftSplitStr="[" rightSplitStr="]" :ifWrap="false" :disabled="!rightCollapseEdit || ifToothTrain" @eventChange="inputItmDesc" style="height: 90px"></ms-medit>
            </div>
          </div>
          <div style="margin:8px 12px">
            <el-input style="width:100% !important;" class="ms-input ms-input-append-button" v-model="itmrsldscKey" placeholder="请输入关键词模糊检索" clearable @input="searchItmrsldsc" :disabled="!rightCollapseEdit">
              <el-button slot="append" icon="iconfont icon_op-Search-F" @click="searchItmrsldsc" />
            </el-input>
          </div>
        </div>
        <!-- <ms-drag-vertical v-show="itmrsldscShow" class="ms-drag-vertical" :innerHeight="90" :innerMinHeight="30" :innerMaxHeight="150"> -->
        <div class="desc-list" v-show="itmrsldscShow" style="flex:1;height:0">
          <el-table class="ms-table" height="100%" v-if="rightCollapseShow" ref="descTableList" :show-header="false" :data="searchItmrsldscList" @row-click="resultDescRowClick" border stripe highlight-current-row>
            <el-table-column label="描述" prop="resultDesc" :show-overflow-tooltip="true" header-align="center" align="left">
              <template slot-scope="scope">
                {{ scope.row.resultDesc }}
                <ms-sign style="margin-left:5px;line-height: 16px !important;" v-if="scope.row.ifALevel" innerBgColor="#41b678">A 类</ms-sign>
                <ms-sign style="margin-left:5px;line-height: 16px !important;" v-if="scope.row.ifBLevel" innerBgColor="#41b678">B 类</ms-sign>
              </template>
            </el-table-column>
            <template slot="empty">
              <empty-index style="min-height: 195px !important;" :type="2"></empty-index>
            </template>
          </el-table>
        </div>
        <!-- </ms-drag-vertical> -->
        <ms-headline title="历史记录">
          <div class="history">
            <div class="history-mess" v-if="isEdit && !isReview && isShowHis">
              <div class="icon"></div>
              <div style="color:#004bc7">双击行导入历史结果</div>
            </div>

            <div class="history-mess" v-if="!isShowHis"></div>
            <i v-if="!show && !itmrsldscShow" class="iconfont icon_fr-DoubleRight-L" style="color: #22548c !important;cursor: pointer" @click="rightCollapseShow = !rightCollapseShow" />
          </div>
        </ms-headline>
        <div style="height:112px">
          <el-table class="ms-table ms-history-table" style="width: 100%;" height="100%" :data="hisBhkitmList" border stripe highlight-current-row :cell-style="tableCellStyle" @row-dblclick="historyClick">
            <el-table-column label="检查日期" prop="examTime" width="110" header-align="center" align="center">
              <template slot-scope="scope">
                {{ $msSystem.formatDate(scope.row.examTime, 'YYYY-MM-DD') || '--' }}
              </template>
            </el-table-column>
            <el-table-column label="项目结果" prop="rslt" width="100" header-align="center" align="center" show-overflow-tooltip>
              <template slot-scope="scope">
                <span :style="{ color: scope.row.ifQualified !== undefined && !scope.row.ifQualified ? 'red' : '' }">{{ scope.row.symbolMark }}{{ scope.row.rslt }}</span>
                <span v-if="scope.row.rslt && scope.row.hlFlag" style="margin-left:3px;color:red">{{ scope.row.hlFlag == 1 ? '↑' : '↓' }}</span>
              </template>
            </el-table-column>
            <el-table-column label="是否合格" prop="ifQualified" width="90" header-align="center" align="center">
              <template slot-scope="scope">
                <div v-if="scope.row.ifFollow" style="color:#FF404F">
                  <span>异常</span>
                  <img :src="danger" width="14px" height="14px" class="danger-image-style" />
                </div>
                <div v-else-if="scope.row.ifQualified">
                  <span>合格</span>
                </div>
                <div v-else-if="!scope.row.ifQualified && !scope.row.ifMissItem && !scope.row.ifDelay">
                  <span>不合格</span>
                  <img :src="normalDanger" width="14px" height="14px" class="danger-image-style" />
                </div>
              </template>
            </el-table-column>
            <template slot="empty">
              <empty-index style="height:126px!important;" :type="2"></empty-index>
            </template>
          </el-table>
        </div>
      </div>
    </div>
    <div class="collapsed" v-show="!rightCollapseShow" @click="changeCollapseShow">
      <div class="collapse-button">
        <i class="iconfont icon_fr-DoubleLeft-L" style="color: #22548c !important;" @click.stop="openResultInt" />
      </div>
      <div class="collapsed-panel">
        展开历史记录
      </div>
    </div>
  </div>
</template>
<script>
import { CodeEnum } from '@/assets/js/enum.js'

export default {
  name: 'bhkitmDescIndex',
  components: {},
  props: {
    ifShow: {
      type: Boolean,
      default: false
    },
    isShowHis: {
      type: Boolean,
      required: false,
      default: true
    },
    innerHeight: {
      type: Number,
      default: 0
    },
    isEdit: {
      type: Boolean,
      default: true
    },
    // 是否是复核
    isReview: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      // 是否可编辑
      rightCollapseEdit: true,
      // 是否是齿列（合格）
      ifToothTrain: false,
      dentitionArr: [],
      // 右侧抽屉是否显示
      rightCollapseShow: false,
      // 定性项目描述是否显示
      itmrsldscShow: false,
      // 项目结果描述关键词搜索
      itmrsldscKey: '',
      // 定性项目描述
      itmrsldscList: [],
      // 定性项目描述集合
      searchItmrsldscList: [],
      // 体检项目历史数据集合
      hisBhkitmList: [],
      // 合格标记
      qualifiedMark: false,
      // 项目组合是否提醒
      show: true,
      // 项目组合提醒消息
      gbz188Wake: '',
      // 数据对象
      descRowData: {
        rslt: '',
        rsltHtml: '',
        judgMode: '',
        ifQualified: false,
        ifMissItem: false,
        ifFollow: false,
        ifDelay: false,
        ifALevel: false,
        ifBLevel: false,
        delayDate: '',
        sicknesList: [],
        ifDescMulti: true
      },
      verticalHeight: 0,
      wakeHeight: 0
    }
  },
  watch: {
    ifShow: {
      handler(val) {
        this.rightCollapseShow = val || false
      }
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    danger() {
      return require('@/assets/images/graphic_result/img_danger.png')
    },
    normalDanger() {
      return require('@/assets/images/graphic_result/img_normaldanger.svg')
    },
    tableHeight() {
      const style = this.itmrsldscShow ? 'calc(100vh - ' + (this.verticalHeight + 298 + this.innerHeight + this.wakeHeight) + 'px)' : 'calc(100vh - ' + (120 + this.innerHeight + this.wakeHeight) + 'px)'
      return style
    }
  },
  created() {
    // 获取齿列
    this.$msApiCache.parameterCacheValue(this, CodeEnum.DENTITION_ITEM.key, data => {
      if (data) {
        this.dentitionArr = JSON.parse(data)
      }
    })
  },
  mounted() {
    // 获取项目提示高度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('bhkitm-desc-index-wake-list'), (offsetWidth, offsetHeight) => (this.wakeHeight = offsetHeight))
    this.$msBases.listenDocumentWH(document.getElementsByClassName('ms-drag-vertical'), this.dragVerticalHeight)
  },
  methods: {
    historyClick(row) {
      if (!this.isEdit || this.isReview || !this.isShowHis) return
      this.$emit('setHistoryData', row, 1)
    },
    tableCellStyle({ row }) {
      if (row.ifFollow) {
        return 'background:rgb(249,193,206) !important;'
      }
    },
    /**
     * 改变侧边栏折叠事件，通知父组件
     */
    changeCollapseShow() {
      this.rightCollapseShow = !this.rightCollapseShow
      this.$emit('change', null, this.rightCollapseShow)
    },
    /**
     * 监听拖拽div事件
     */
    dragVerticalHeight(offsetWidth, offsetHeight) {
      this.verticalHeight = offsetHeight
    },
    // 点击右侧收起
    openResultInt() {
      this.rightCollapseShow = !this.rightCollapseShow
      if (!this.rightCollapseShow) return
      // 设置默认值
      this.$nextTick(() => {
        if (this.descRowData.rsltHtml) {
          this.$refs.dropdowneditor && this.$refs.dropdowneditor.setEchoHtml(this.descRowData.rsltHtml)
        } else if (this.descRowData.rslt) {
          this.$refs.dropdowneditor && this.$refs.dropdowneditor.setTemplateText(this.descRowData.rslt, true)
        } else {
          this.$refs.dropdowneditor && this.$refs.dropdowneditor.setTemplateText('')
          this.$refs.dropdowneditor && this.$refs.dropdowneditor.setEchoHtml('')
        }
        // 判断是否是齿列
        if (!this.descRowData.ifDelay && !this.descRowData.ifMissItem && this.descRowData.bhkitm && this.dentitionArr.indexOf(this.descRowData.bhkitm.bhkitmCode) !== -1) {
          this.ifToothTrain = true
        } else {
          this.$refs.dropdowneditor && this.$refs.dropdowneditor.focus()
        }
      })
    },
    /**
     * 初始化页面数据
     */
    setBhkitmDescData(data, ifShow) {
      this.rightCollapseShow = ifShow
      this.ifToothTrain = false
      this.itmrsldscKey = ''
      if (data) {
        // 项目录入提醒消息
        this.gbz188Wake = (data.bhkitm && data.bhkitm.gbz188Wake) || ''
        this.show = !this.gbz188Wake ? false : true
        this.rightCollapseEdit = data.rightCollapseEdit
        this.descRowData.bhkitm = data.bhkitm
        this.descRowData.rslt = data.rslt || ''
        this.descRowData.rsltHtml = data.rsltHtml || ''
        this.descRowData.judgMode = data.judgMode
        this.descRowData.ifQualified = data.ifQualified || false
        this.descRowData.ifClickQual = data.ifClickQual || false
        this.descRowData.ifDescMulti = data.bhkitm.ifDescMulti
        this.qualifiedMark = data.ifQualified || false
        this.descRowData.ifMissItem = data.ifMissItem || false
        this.descRowData.ifFollow = data.ifFollow || false
        this.descRowData.ifDelay = data.ifDelay || false
        this.descRowData.ifALevel = data.ifALevel || false
        this.descRowData.ifBLevel = data.ifBLevel || false
        this.descRowData.delayDate = data.delayDate || ''
        this.hisBhkitmList = data.hisBhkitmList || []
        this.itmrsldscList = data.itmrsldscList || []
        this.searchItmrsldscList = data.itmrsldscList || []
      } else {
        this.descRowData.rslt = ''
        this.descRowData.rsltHtml = ''
        this.descRowData.judgMode = null
        this.rightCollapseEdit = false
        this.hisBhkitmList = []
        this.itmrsldscList = []
      }
      if (this.itmrsldscList.length > 0) {
        this.itmrsldscShow = true
      } else {
        this.itmrsldscShow = false
      }
      this.$nextTick(() => {
        if (this.descRowData.judgMode === 1 && this.itmrsldscShow && this.rightCollapseEdit && this.rightCollapseShow) {
          if (this.descRowData.rsltHtml) {
            this.$refs.dropdowneditor.setEchoHtml(this.descRowData.rsltHtml)
          } else if (this.descRowData.rslt) {
            this.$refs.dropdowneditor.setTemplateText(this.descRowData.rslt, true)
          } else {
            this.$refs.dropdowneditor.setTemplateText('')
            this.$refs.dropdowneditor.setEchoHtml('')
          }
          // 判断是否是齿列
          if (!this.descRowData.ifDelay && !this.descRowData.ifMissItem && data.bhkitm && this.dentitionArr.indexOf(data.bhkitm.bhkitmCode) !== -1) {
            this.ifToothTrain = true
          } else {
            this.$refs.dropdowneditor.focus()
          }
        }
      })
    },
    /**
     * 定性项目描述搜索
     */
    searchItmrsldsc() {
      if (this.itmrsldscKey.trim()) {
        this.searchItmrsldscList = this.itmrsldscList.filter(item => item.resultDesc.indexOf(this.itmrsldscKey) > -1)
      } else {
        this.searchItmrsldscList = this.itmrsldscList
      }
    },
    /**
     * 定性项目描述输入改变事件
     */
    inputItmDesc() {
      const rsltHtml = this.$refs.dropdowneditor.getHtml()
      const rslt = this.$refs.dropdowneditor.getText()
      this.$set(this.descRowData, 'rsltHtml', rsltHtml)
      this.$set(this.descRowData, 'rslt', rslt)
      this.judgModeIfQualified(this.descRowData)
      this.$emit('change', this.descRowData)
    },
    /**
     * 定性项目是否合格
     */
    judgModeIfQualified(item) {
      const that = this
      const descList = item.bhkitm.itmrsldscList
      if (descList && descList.length > 0) {
        const descInfo = descList.find(desc => {
          return desc.ifQualified && desc.resultDesc == item.rslt
        })
        if (!item.ifClickQual) {
          if (descInfo) {
            that.$set(item, 'ifQualified', true)
          } else {
            that.$set(item, 'ifQualified', false)
          }
        }
      } else {
        if (!item.ifClickQual) {
          if (item.bhkitm.defaultValue == item.rslt) {
            that.$set(item, 'ifQualified', true)
          } else {
            that.$set(item, 'ifQualified', false)
          }
        }
      }
    },
    /**
     * 结果描述tab点击事件
     */
    resultDescRowClick(row) {
      if (!this.rightCollapseEdit) {
        return
      }
      this.$set(this.descRowData, 'ifMissItem', false)
      this.$set(this.descRowData, 'ifFollow', false)
      this.$set(this.descRowData, 'ifDelay', false)
      this.$set(this.descRowData, 'ifALevel', row.ifALevel)
      this.$set(this.descRowData, 'ifBLevel', row.ifBLevel)
      this.$set(this.descRowData, 'delayDate', '')
      this.$set(this.descRowData, 'ifQualified', row.ifQualified)
      if (this.qualifiedMark !== row.ifQualified) {
        this.descRowData.rslt = ''
        this.descRowData.rsltHtml = ''
        this.qualifiedMark = row.ifQualified
      }
      if (this.descRowData.rslt.indexOf(row.resultDesc) === -1) {
        // this.$nextTick(() => {
        //有值为追加 无值为设置
        if (this.descRowData.rslt && this.descRowData.ifDescMulti) {
          this.$refs.dropdowneditor && this.$refs.dropdowneditor.setTemplateText('、' + row.resultDesc, false)
        } else {
          this.$refs.dropdowneditor && this.$refs.dropdowneditor.setTemplateText(row.resultDesc, true)
        }
        this.descRowData.rslt = this.$refs.dropdowneditor && this.$refs.dropdowneditor.getText()
        this.descRowData.rsltHtml = this.$refs.dropdowneditor && this.$refs.dropdowneditor.getHtml()
        this.$refs.dropdowneditor && this.$refs.dropdowneditor.focus()
        // })
      } else {
        this.descRowData.rslt.replace(row.resultDesc, '')
        this.$refs.dropdowneditor.focus()
      }
      if (row.sicknesCodeList) {
        this.descRowData.sicknesCodeList = row.sicknesCodeList
      } else {
        this.descRowData.sicknesCodeList = []
      }
      this.$emit('change', JSON.parse(JSON.stringify(this.descRowData)))
      setTimeout(() => {
        this.descRowData.sicknesCodeList = []
      }, 1000)
    }
  },
  beforeDestroy() {}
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
.bhkitm-desc-index {
  height: 100%;
  border-left: 1px solid #c6cfde;
  &-box {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
  }
  &-wake-list {
    z-index: 10 !important;
  }
  &-wake-item {
    padding: 0 12px !important;
    background: #f4f9ff !important;
    box-shadow: 0 1px 8px 0 rgba(195, 212, 231, 0.7) !important;
  }
  &-wake {
    display: flex !important;
    align-items: center !important;
    padding: 7px 0 !important;
    & + & {
      border-top: 1px dashed #9dd7fd;
    }
    div {
      margin-left: 6px !important;
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
      font-size: 12px !important;
      font-weight: 400 !important;
      line-height: 16px !important;
      color: #004bc7 !important;
    }
  }
}
.danger-image-style {
  margin-bottom: 2px;
  margin-left: 5px;
  vertical-align: middle;
}
.collapsed-panel {
  position: absolute;
  top: calc(50% - 120px);
  font-size: 12px;
  font-weight: 600;
  line-height: 14px;
  color: #22548c;
  text-align: center;
}
.collapsed {
  position: relative;
  width: 23px;
  height: 100%;
  cursor: pointer;
  background: linear-gradient(90deg, #f2f7f9, #fff);
  .collapse-button {
    width: 100%;
    padding-top: 8px;
    text-align: center;
  }
  .collapsed-panel {
    position: absolute;
    top: calc(50% - 120px);
    font-size: 12px;
    font-weight: 600;
    line-height: 14px;
    color: #22548c;
    text-align: center;
  }
}
.desc-select-panel {
  width: 100%;
  .desc-text {
    padding: 12px 12px 8px;
    border-bottom: 1px solid #c6cfde;
    div {
      margin-bottom: 6px;
      font-size: 12px;
      font-weight: 500;
      color: #22548c;
    }
    /deep/ .el-textarea__inner {
      overflow: auto !important;
    }
  }
  .desc-list {
    height: 100%;
    border-top: 1px solid #c6cfde;
  }
}
</style>
<style lang="less"></style>
