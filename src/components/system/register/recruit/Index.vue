<template>
  <!-- 用工 -->
  <div class="register-recruit-index" :style="registerRecruitIndexStyle">
    <el-select class="ms-select" :style="registerRecruitIndexStyle" popper-class="ms-select-popper" v-model="crptId" @visible-change="selectVisibleChange" @change="crptChange" :filter-method="crptFilterMethod" :placeholder="placeholder" :clearable="clearable" :disabled="disabled" filterable>
      <recycle-scroller pageMode :items="showCrptList" key-field="rid" :item-size="28" :buffer="2000" v-slot="{ item, active }">
        <el-option v-if="active" :key="item.rid" :label="item.crptName" :value="item.rid">
          <div class="register-recruit-index-item">
            <div class="register-recruit-index-item-left">
              <div class="register-recruit-index-item-left-name" :style="registerRecruitCrptNameStyle">{{ item.crptName }}</div>
              <div class="register-recruit-index-item-left-tag" v-if="item.ifHuman">人资</div>
            </div>
            <div class="register-recruit-index-item-right">{{ item.crptLinkinfoList && item.crptLinkinfoList.length > 0 ? item.crptLinkinfoList[0].linkMan : '' }}</div>
          </div>
        </el-option>
      </recycle-scroller>
    </el-select>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
export default {
  name: 'RegisterRecruitIndex',
  props: {
    innerWidth: { type: Number, required: false, default: 160 },
    placeholder: { type: String, required: false, default: '' },
    clearable: { type: Boolean, required: false, default: true }
  },
  data() {
    return {
      tools: Tools,
      api: this.$store.state.api,
      users: this.$store.state.users,
      disabled: true,
      crptList: [],
      showCrptList: [],
      crptId: '',
      echoCrptId: '',
      ifHumanResource: false
    }
  },
  created() {},
  mounted() {},
  computed: {
    skin() {
      return this.$store.state.skin
    },
    registerRecruitIndexStyle() {
      return `width: ${this.innerWidth}px !important;`
    },
    registerRecruitCrptNameStyle() {
      return `max-width: ${this.innerWidth}px !important;`
    }
  },
  methods: {
    // 下拉显示与隐藏
    selectVisibleChange(visible) {
      // 根据当前选中内容，处理showCrptList
      if (visible) this.dealShowCrptList()
    },
    // 查询过滤
    crptFilterMethod(query) {
      this.showCrptList.length = 0
      for (let i = 0, length = this.crptList.length; i < length; i++) {
        if (query === undefined || query === null || query === '' || this.crptList[i].crptName.indexOf(query) !== -1 || this.crptList[i].pyxName.toUpperCase().indexOf(query.toUpperCase()) !== -1) this.showCrptList.push(this.crptList[i])
      }
      this.$forceUpdate()
    },
    // 用人单位人资
    employerCrptHumanResource(crpt, ifActive) {
      this.$msSystem.get(this.api + '/npe/getWorkCrptList-1', { ifActive, perCrptID: crpt.rid, enableFlag: 1 }, true, true, this.workCrptListSuccess)
    },
    // 用人单位人资列表成功
    workCrptListSuccess(data) {
      if (data.type !== '00') return
      // 企业名称列表赋值
      this.crptList.length = 0
      const crptList = data.crptList
      for (let i = 0, length = crptList.length; i < length; i++) {
        this.crptList.push(crptList[i])
      }
      // 触发回显显示
      this.echoCrptIdToCrptId()
      // 根据当前选中内容，处理showCrptList
      this.dealShowCrptList()
      // 用人单位为人资的时候可以进行选择
      this.disabled = false
    },
    // 用人单位非人资
    employerCrptNotHumanResource(crpt) {
      this.disabled = true
      this.crptList.push(crpt)
      this.showCrptList.push(crpt)
      this.crptId = crpt.rid
      this.$emit('eventCrptChange')
    },
    // 触发回显显示
    echoCrptIdToCrptId() {
      if (this.echoCrptId === undefined || this.echoCrptId === null || this.echoCrptId === '') return (this.crptId = '')
      if (this.crptList.length === 0) return (this.crptId = '')
      for (let i = 0, length = this.crptList.length; i < length; i++) {
        if (this.echoCrptId.toString() === this.crptList[i].rid) {
          this.crptId = this.echoCrptId.toString()
          this.crptList.unshift(this.crptList[i])
          this.$nextTick(() => this.crptList.shift())
          return
        }
      }
    },
    // 根据当前选中内容，处理showCrptList
    dealShowCrptList() {
      this.showCrptList.length = 0
      if (this.crptList.length === 0) return
      for (let i = 0, length = this.crptList.length; i < length; i++) {
        const crpt = this.crptList[i]
        this.showCrptList.push(crpt)
      }
    },
    // 下拉改变事件
    crptChange() {
      this.$emit('eventCrptChange')
    },
    // 设置单位对象
    setCrpt(crpt, ifActive) {
      this.ifHumanResource = false
      this.crptList.length = 0
      this.crptId = ''
      this.echoCrptId = ''
      this.showCrptList = []
      // 对象参数错误，直接禁用
      if (crpt === undefined || crpt === null || crpt === '' || crpt.rid === undefined || crpt.rid === null || crpt.rid === '' || crpt.crptName === undefined || crpt.crptName === null || crpt.crptName === '') return (this.disabled = true)
      // 判断是否是人资
      if ((this.ifHumanResource = crpt.ifHuman)) return this.employerCrptHumanResource(crpt, ifActive)
      this.employerCrptNotHumanResource(crpt)
    },
    // 设置回显crptId
    setEchoCrptId(echoCrptId) {
      // 非人资不用回显
      if (!this.ifHumanResource) return
      // 赋值回显值
      this.echoCrptId = echoCrptId
      // 触发回显显示
      this.echoCrptIdToCrptId()
      // 根据当前选中内容，处理showCrptList
      this.dealShowCrptList()
    },
    // 获取选中的企业信息对象
    getCrpt() {
      if (!this.crptId) return null
      for (let i = 0, length = this.crptList.length; i < length; i++) {
        if (this.crptId === this.crptList[i].rid) return this.crptList[i]
      }
      return null
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.register-recruit-index-item {
  display: flex !important;
  justify-content: space-between !important;
  &-left {
    display: flex !important;
    align-items: center !important;
    &-name {
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      white-space: nowrap !important;
    }
    &-tag {
      width: 38px !important;
      height: 20px !important;
      margin-left: 8px !important;
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
      font-size: 12px !important;
      font-weight: 400 !important;
      line-height: 20px !important;
      color: #c26900 !important;
      text-align: center !important;
      background: #fff2d6 !important;
      border: 0.8px solid #ffc601 !important;
      border-radius: 4px !important;
      transform: scale(0.84) !important;
    }
  }
  &-right {
    width: 60px !important;
    overflow: hidden !important;
    text-align: right !important;
    text-overflow: ellipsis !important;
    white-space: nowrap !important;
  }
}
</style>

<style lang="less"></style>
