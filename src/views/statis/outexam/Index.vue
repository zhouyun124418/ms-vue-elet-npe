<template>
  <div class="out-exam-index">
    <div class="out-exam-index-content">
      <div v-if="!isShowEnter" class="out-exam-index-content-tip">请选择设备数据同步类型</div>
      <div v-if="!isShowEnter" class="entry-card-box">
        <div class="entry-card-box-item" :class="{ active: activeIndex == 0 }" @click="activeIndex = 0">
          <img class="entry-card-box-item-bg" src="~@/assets/images/basic/img_download.svg" alt="" />
          <div class="entry-card-box-item-desc">
            用于下载中心系统的基础维护数据、外出登记数据、外出预约数据
          </div>
          <el-button class="ms-button ms-button-primary-28 entry-card-box-item-btn" type="primary" style="width:72px !important" @click="entryEventClick(0)">下载</el-button>
        </div>
        <div class="entry-card-box-item" :class="{ active: activeIndex == 1 }" style="margin: 0 20px" @click="activeIndex = 1">
          <img class="entry-card-box-item-bg" src="~@/assets/images/basic/img_upload.svg" alt="" />
          <div class="entry-card-box-item-desc">
            用于上传外出系统完成的体检记录数据、总结报告数据、新增的基础维护数据
          </div>
          <el-button class="ms-button ms-button-primary-28 entry-card-box-item-btn" type="primary" style="width:72px !important" @click="entryEventClick(1)">上传</el-button>
        </div>
        <div class="entry-card-box-item" :class="{ active: activeIndex == 2 }" @click="activeIndex = 2">
          <img class="entry-card-box-item-bg" src="~@/assets/images/basic/img_historical.svg" alt="" />
          <div class="entry-card-box-item-desc">
            可选择外出体检的企业，下载企业人员的历史体检数据
          </div>
          <el-button class="ms-button ms-button-primary-28 entry-card-box-item-btn" type="primary" style="width:128px !important" @click="entryEventClick(2)">历史数据下载</el-button>
        </div>
      </div>
      <div v-if="isShowEnter" class="upload-box">
        <div class="upload-box-bar-box">
          <div class="upload-box-bar-box-item" style="margin-bottom:30px">
            <div class="upload-box-bar-box-item-text">总体进度</div>
            <div class="bargress-wrap">
              <div class="upload-box-bar-box-item-bargress">
                <div class="upload-box-bar-box-item-smallbargress" :style="{ width: totalWidth + '%' }"></div>
              </div>
              <div style=" flex-shrink: 0;width:70px;margin-left:18px">{{ istotalNum }}/{{ totalNum }}</div>
            </div>
          </div>
          <div class="upload-box-bar-box-item">
            <div class="upload-box-bar-box-item-text">
              正在进行:
              <span style="font-size:16px">{{ getCurrentLabel }}</span>
            </div>
            <div class="bargress-wrap">
              <div class="upload-box-bar-box-item-bargress">
                <div class="upload-box-bar-box-item-smallCurbargress" :style="{ width: itemWidth + '%' }"></div>
              </div>
              <div style=" flex-shrink: 0;width:70px;margin-left:18px">{{ isitemNum }}/{{ itemNum }}</div>
            </div>
          </div>
          <div class="btn-box" v-if="istotalNum !== 0 && !isFinish">
            <!-- <el-button class="ms-button ms-button-primary-28" type="primary" style="width:128px !important;margin-right:12px">失败日志下载</el-button> -->
            <el-button class="ms-button ms-button-secondary-28" @click="eventUploadBack">返回</el-button>
          </div>
        </div>
        <div class="upload-box-info-box">
          <div class="upload-box-info-box-content">
            <div id="content-c" class="upload-box-info-box-content-c">
              <div v-for="(item, index) in contentList" :key="index" v-html="item"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <Company ref="company" :companyList="companyList" @eventCompanyConfirm="eventCompanyConfirm" />
  </div>
</template>

<script>
import BigNumber from 'bignumber.js'
import Company from './component/Company.vue'
export default {
  name: 'OutExamIndex',
  components: {
    Company
  },
  data() {
    return {
      menuCode: '9f7eb88b044fbe34',
      api: this.$store.state.api,
      activeIndex: 0,
      istotalNum: 0, //已完成得数量
      totalNum: 0, //总数量
      totalWidth: 0,
      isitemNum: 0, ////当前已经上传完成得数量
      itemNum: 0, //当前正在上传得数量
      itemWidth: 0,
      contentList: [], //承载加载数据内容
      isShowEnter: false, //控制显示加载页面
      recordId: '',
      exterSyncList: [], //总体数据列表
      exterSyncListIndex: 0, //总体数据上传下标
      companyList: [], //公司列表数据
      crptRids: '',
      isFinish: false, //控制是否显示返回按钮
      bhkIds: '',
      currentName: '',
      selectType: 1
    }
  },
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
  },
  created() {},
  watch: {
    contentList: {
      handler() {
        //实时定位滚动条底部显示
        this.$nextTick(() => {
          const div = document.getElementById('content-c')
          div && div.scrollIntoView(false)
        })
      },
      deep: true
    }
  },
  methods: {
    // 退出
    eventExit() {
      //判断当前是否有数据上传
      if (this.isShowEnter && this.isFinish) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('外出数据正在同步，退出将中断同步进度，确认退出页面？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .then(() => {
            this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
          })
          .catch(() => {})
      } else {
        this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
      }
    },
    //选择公司后进行数据下载
    eventCompanyConfirm(list) {
      this.crptRids = list.map(item => item.rid).join(',')
      this.isShowEnter = true
      this.getExterSyncTableList()
    },
    //返回清空所有上传数据
    eventUploadBack() {
      // Object.assign(this.$data, this.$options.data())
      this.activeIndex = 0
      this.istotalNum = 0
      this.totalNum = 0
      this.totalWidth = 0
      this.isitemNum = 0
      this.itemNum = 0
      this.itemWidth = 0
      this.contentList = []
      this.isShowEnter = false
      this.recordId = ''
      this.exterSyncList = []
      this.exterSyncListIndex = 0
      this.companyList = []
      this.crptRids = ''
      this.isShowEnter = false
    },
    //选择数据同步操作类型
    entryEventClick(type) {
      this.selectType = type
      if (type == 1) {
        //上传
        this.getExterSyncTableList()
      } else {
        //下载先选择公司
        this.getCompanyList()
      }
    },

    //获取公司列表
    getCompanyList() {
      this.$msSystem.get(
        this.api + '/npe/getZxCrptList-1',
        {
          dataType: this.selectType == 0 ? 1 : null
        },
        true,
        true,
        res => {
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          this.companyList = res.crptList || []
          if (this.companyList.length > 0) {
            this.$refs.company.itemVisible = true
          } else {
            // this.isShowEnter = true
            this.getExterSyncTableList()
          }
        }
      )
    },
    //请求上传、下载总体数据
    getExterSyncTableList() {
      this.isFinish = true
      this.$msSystem.get(
        this.api + '/npe/getExterSyncTableList-1',
        {
          tranType: this.selectType == 1 ? 1 : 2,
          dataType: this.selectType == 1 ? 2 : this.selectType == 0 ? 1 : 2
        },
        true,
        true,
        res => {
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          this.isShowEnter = true
          this.recordId = res.recordId
          this.exterSyncList = res.exterSyncList
          this.totalNum = this.exterSyncList.length
          this.bhkIds = res.bhkIds
          this.request()
        }
      )
    },
    //递归加载表数据
    async request() {
      await new Promise((resolve, reject) => {
        this.$msSystem.postJson(
          this.api + '/npe/getUpOrDownloadDataNumber-1',
          {
            recordId: this.recordId,
            rid: this.exterSyncList[this.exterSyncListIndex].rid,
            crptRids: this.selectType == 1 ? null : this.crptRids,
            bhkIds: this.bhkIds
          },
          true,
          true,
          res => {
            if (res.type !== '00') {
              return resolve()
            }
            this.itemNum = res.totalNum
            this.isitemNum = 0
            this.itemWidth = 0
            this.currentName = this.exterSyncList[this.exterSyncListIndex].tableCnname
            this.contentList.push(`<div>正在进行：${this.exterSyncList[this.exterSyncListIndex].tableCnname}处理中</div>`)
            this.contentList.push(`<div>${res.createTime} ${this.exterSyncList[this.exterSyncListIndex].tableCnname}开始处理</div>`)
            resolve()
          }
        )
      })
      //递归获取单表数据
      this.fGetUpdateData()
    },
    fGetUpdateData() {
      this.$msSystem.postJson(
        this.api + '/npe/upOrDownloadGoOutBhkData-1',
        {
          rid: this.exterSyncList[this.exterSyncListIndex].rid,
          recordId: this.recordId,
          crptRids: this.selectType == 1 ? null : this.crptRids,
          bhkIds: this.bhkIds
        },
        true,
        true,
        res => {
          //res.ifSync表示下载、上传单表数据都成功
          if (res.ifSync) {
            this.isitemNum += res.syncSize
            this.itemWidth = Number(
              new BigNumber(this.isitemNum)
                .div(this.itemNum)
                .times(100)
                .toFixed()
            )
            if (res.errorDataList.length > 0) {
              this.contentList.push(`<div class="err-mess">失败信息:</div>`)
              res.errorDataList.forEach((item, index) => {
                this.contentList.push(`<div class="err-mess">rid:${item.dataUnq}, ${item.failReason}</div>`)
              })
            }
            const obj = res.exterSync
            this.contentList.push(`<div>${obj.modifyTime} 完成${this.exterSyncList[this.exterSyncListIndex].tableCnname}操作 成功${obj.syncSuccess} 失败${obj.syncFail}</div>`)
            this.exterSyncListIndex += 1
            this.istotalNum++
            this.totalWidth = Number(
              new BigNumber(this.exterSyncListIndex)
                .div(this.exterSyncList.length)
                .times(100)
                .toFixed()
            )
            if (this.exterSyncListIndex === this.exterSyncList.length) {
              this.totalWidth = 100
              this.itemWidth = 100
              this.isFinish = false
              return
            }
            this.request()
          } else {
            //失败信息展示
            if (res.errorDataList.length > 0) {
              this.contentList.push(`<div class="err-mess">失败信息:</div>`)
            }
            res.errorDataList.forEach((item, index) => {
              this.contentList.push(`<div class="err-mess">rid:${item.dataUnq}, ${item.failReason}</div>`)
            })
            this.isitemNum += res.syncSize
            this.itemWidth = Number(
              new BigNumber(this.isitemNum)
                .div(this.itemNum)
                .times(100)
                .toFixed()
            )
            this.fGetUpdateData()
          }
        }
      )
    }
  },
  computed: {
    getCurrentLabel() {
      let str = ''
      if (this.currentName) {
        const s = this.selectType == 1 ? '上传中' : '下载中'
        str = this.currentName + s + '...'
      }
      return str
    }
  }
}
</script>

<style lang="less" scoped>
.out-exam-index {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  padding: 12px;
  .err-mess {
    color: red;
  }
  &-content {
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: #fff;
    &-tip {
      margin-top: 60px;
      font-size: 24px;
      font-weight: 500;
      line-height: 24px;
      color: #252525;
      text-align: center;
    }
    .entry-card-box {
      display: flex;
      justify-content: center;
      margin-top: 40px;
      &-item {
        position: relative;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        align-items: center;
        // justify-content: center;
        width: 300px;
        height: 400px;
        padding: 33px 40px;
        cursor: pointer;
        background: #fbfbfb;
        border: 1px solid transparent;
        border-radius: 8px;
        &.active,
        &:hover {
          background: #f5f7fe;
          border: 1px solid #5e88f9;
          border-radius: 8px;
          box-shadow: 0 8px 23px -8px rgba(127, 132, 166, 0.25);
        }
        &-bg {
          width: 150px;
          height: 150px;
          margin-bottom: 20px;
        }
        &-desc {
          font-size: 16px;
          font-weight: 400;
          line-height: 24px;
          color: #252525;
        }
        &-btn {
          position: absolute;
          bottom: 50px;
        }
      }
    }
    .upload-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 100%;
      height: 100%;
      &-bar-box {
        position: relative;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        // align-items: center;
        justify-content: center;
        width: 100%;
        height: 251px;
        padding: 0 50px;
        .btn-box {
          position: absolute;
          bottom: 12px;
          display: inline-block;
        }
        &-item {
          width: 100%;
          &-text {
            margin-bottom: 20px;
            font-size: 22px;
            font-weight: 500;
            line-height: 22px;
            color: #252525;
          }
          .bargress-wrap {
            display: flex;
            align-items: center;
            width: 50%;
          }
          &-bargress {
            flex: 1;
            width: 0;
            height: 10px;
            background: #e8e9f0;
            border-radius: 5px;
          }
          &-smallbargress {
            height: 10px;
            background: linear-gradient(270deg, #81b2f1, #1d6ee8);
            border-radius: 5px;
          }
          &-smallCurbargress {
            height: 10px;
            background: linear-gradient(270deg, #8edd9c, #3cbb43);
            border-radius: 5px;
          }
        }
      }
      &-info-box {
        flex: 1;
        width: 100%;
        height: 0;
        padding: 0 30px 20px;
        &-content {
          width: 100%;
          height: 100%;
          overflow-y: auto;
          border: 1px solid #e8e8e8;
          &-c {
            box-sizing: border-box;
            width: 100%;
            // height: 14px;
            min-height: 100%;
            padding: 15px 20px;
            line-height: 14px;
            > div {
              margin-bottom: 15px;
            }
          }
        }
      }
    }
  }
}
</style>
