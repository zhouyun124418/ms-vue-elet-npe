<template>
  <div class="out-exam-index">
    <div class="out-exam-index-content">
      <div v-if="!isShowEnter" class="out-exam-index-content-tip">请选择设备数据同步类型</div>
      <div v-if="!isShowEnter" class="entry-card-box">
        <div class="entry-card-box-item" :class="{ active: activeIndex == 0 }" @click="activeIndex = 0">
          <img class="entry-card-box-item-bg" src="~@/assets/images/basic/img_download.svg" alt="" />
          <div class="entry-card-box-item-desc">
            用于校验新旧体检系统之间的对照是否完整，请先完成必要对照后再进行数据迁移
          </div>
          <el-button class="ms-button ms-button-primary-28 entry-card-box-item-btn" type="primary" style="width:72px !important" @click="entryEventClick(0)">校验</el-button>
        </div>
        <div class="entry-card-box-item" :class="{ active: activeIndex == 1 }" style="margin: 0 20px" @click="activeIndex = 1">
          <img class="entry-card-box-item-bg" src="~@/assets/images/basic/img_upload.svg" alt="" />
          <div class="entry-card-box-item-desc">
            迁移旧版体检系统的体检项目、企业信息、套餐信息到新版体检系统
          </div>
          <el-button class="ms-button ms-button-primary-28 entry-card-box-item-btn" type="primary" style="width:72px !important" @click="oldDataMove">迁移</el-button>
        </div>
        <!-- <div class="entry-card-box-item" :class="{ active: activeIndex == 2 }" @click="activeIndex = 2">
          <img class="entry-card-box-item-bg" src="~@/assets/images/basic/img_historical.svg" alt="" />
          <div class="entry-card-box-item-desc">
            可选择外出体检的企业，下载企业人员的历史体检数据
          </div>
          <el-button class="ms-button ms-button-primary-28 entry-card-box-item-btn" type="primary" style="width:128px !important" @click="entryEventClick(2)">历史数据下载</el-button>
        </div> -->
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
          <!-- <div class="upload-box-bar-box-item">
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
          </div> -->
          <div class="btn-box" v-if="isFinish">
            <!-- <el-button class="ms-button ms-button-primary-28" type="primary" style="width:128px !important;margin-right:12px">失败日志下载</el-button> -->
            <el-button class="ms-button ms-button-secondary-28" @click="eventUploadBack">返回</el-button>
            <el-button class="ms-button ms-button-secondary-28" @click="downLoadError">下载错误信息</el-button>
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
    <el-dialog custom-class="ms-dialog" title="数据迁移类型选择" width="300px" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="closeDialog" append-to-body>
      <div style="padding: 10px;">
        <el-select class="ms-select" popper-class="ms-select-popper" v-model="moveType" placeholder="请选择" style="width: 100% !important;" multiple>
          <el-option v-for="item in moveTypeList" :key="item.value" :label="item.name" :value="item.value"></el-option>
        </el-select>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="closeDialog">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmMove">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import BigNumber from 'bignumber.js'
export default {
  name: 'OutExamIndex',
  components: {},
  data() {
    return {
      menuCode: 'e130774f68dc1b43',
      api: this.$store.state.api,
      dialogVisible: false,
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
      selectType: 1,
      moveType: [],
      moveTypeList: [
        {
          name: '公司信息',
          value: 1
        },
        {
          name: '套餐',
          value: 2
        },
        {
          name: '体检项目',
          value: 3
        }
      ],
      timer: null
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
    oldDataMove() {
      this.dialogVisible = true
    },
    closeDialog() {
      this.dialogVisible = false
    },
    confirmMove() {
      if (!this.moveType || this.moveType.length == 0) return this.$msSystem.message('请至少选择一个迁移项目', 'error')
      this.selectType = 2
      this.dialogVisible = false
      this.isFinish = false
      this.$msSystem.postJson(
        this.api + '/npe/syncOldSystemBaseData-1',
        {
          taskType: this.moveType
        },
        true,
        true,
        res => {
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          this.timer = setInterval(() => {
            this.getProcess2()
          }, 1000)
          this.isShowEnter = true
        }
      )
    },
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
    downLoadError() {
      this.$msSystem.downloadUrlFile(this.selectType == 1 ? `校验错误信息.xls` : `迁移错误信息.xls`, this.api + `/npe/downloadCheckOldSystemDataError-0?taskScheduleType=${this.selectType}`)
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
    entryEventClick() {
      this.isFinish = false
      this.selectType = 1
      this.$msSystem.postJson(
        this.api + '/npe/checkOldSystemBaseData-1',
        {
          taskScheduleType: 1
        },
        true,
        true,
        res => {
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          this.contentList = ['<div>开始校验</div>']

          this.timer = setInterval(() => {
            this.getProcess()
          }, 1000)
          this.isShowEnter = true
        }
      )
    },

    getProcess() {
      this.$msSystem.get(
        this.api + '/npe/getTaskSchedule-1',
        {
          taskScheduleType: 1
        },
        true,
        true,
        res => {
          if (res.data.status == 3) {
            this.$msSystem.message('校验完成', 'success')
            this.isFinish = true
            clearInterval(this.timer)
            this.timer = null
          }
          if (res.data.taskStatusMap) {
            this.contentList = this.generateStatusMessages(res.data.taskStatusMap)
            if (res.data.status == 3) {
              this.contentList.push('<div>校验完成</div>')
            }
            this.totalNum = 3
            this.istotalNum = this.getOverNum(res.data.taskStatusMap)
            this.totalWidth = Number(
              new BigNumber(this.istotalNum)
                .div(this.totalNum)
                .times(100)
                .toFixed()
            )
          }
        }
      )
    },

    getProcess2() {
      this.$msSystem.get(
        this.api + '/npe/getTaskSchedule-1',
        {
          taskScheduleType: 2
        },
        true,
        true,
        res => {
          // if (res.type !== '00') {
          //   return this.$msSystem.message(res.mess, 'error')
          // }
          if (res.data.status == 3) {
            this.$msSystem.message('迁移完成', 'success')
            this.isFinish = true
            clearInterval(this.timer)
            this.timer = null
          }
          if (res.data.taskStatusMap) {
            this.contentList = this.generateStatusMessages2(res.data.taskStatusMap)
            if (res.data.status == 3) {
              this.contentList.push('<div>迁移完成</div>')
            }
            this.totalNum = this.moveType.length
            this.istotalNum = this.getOverNum(res.data.taskStatusMap)
            this.totalWidth = Number(
              new BigNumber(this.istotalNum)
                .div(this.totalNum)
                .times(100)
                .toFixed()
            )
          }
        }
      )
    },

    getOverNum(obj) {
      let count = 0

      for (const key in obj) {
        if (obj[key] === 3) {
          count++
        }
      }

      return count
    },

    generateStatusMessages2(statusMap) {
      // 定义类型和状态的映射
      const types = {
        1: '企业信息迁移',
        2: '套餐信息迁移',
        3: '体检项目迁移'
      }

      const statuses = ['未开始', '开始执行', '执行中', '执行结束']

      const messages = ['<div>开始迁移</div>']
      // 遍历传入的状态映射对象
      for (const key in statusMap) {
        const typeKey = parseInt(key)
        const statusValue = statusMap[key]

        // 如果状态值在合法范围内，生成状态消息
        if (statusValue >= 0 && statusValue < statuses.length) {
          for (let i = 1; i <= statusValue; i++) {
            messages.push(`<div>${types[typeKey]}${statuses[i]}</div>`)
          }
        }
      }

      return messages
    },

    generateStatusMessages(statusMap) {
      // 定义类型和状态的映射
      const types = {
        1: '企业信息校验',
        2: '套餐信息校验',
        3: '体检项目校验'
      }

      const statuses = ['未开始', '开始执行', '执行中', '执行结束']

      const messages = ['<div>开始校验</div>']
      // 遍历传入的状态映射对象
      for (const key in statusMap) {
        const typeKey = parseInt(key)
        const statusValue = statusMap[key]

        // 如果状态值在合法范围内，生成状态消息
        if (statusValue >= 0 && statusValue < statuses.length) {
          for (let i = 1; i <= statusValue; i++) {
            messages.push(`<div>${types[typeKey]}${statuses[i]}</div>`)
          }
        }
      }

      return messages
    }
  },
  computed: {},
  beforeDestroy() {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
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
