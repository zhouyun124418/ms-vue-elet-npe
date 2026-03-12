<template>
  <!-- 企业 -->
  <div class="register-unit-index" :style="registerUnitIndexStyle">
    <el-select class="ms-select" :style="registerUnitIndexStyle" popper-class="ms-select-popper" v-model="crptId" @visible-change="selectVisibleChange" @change="crptChange" :filter-method="crptFilterMethod" :placeholder="placeholder" :clearable="clearable" :disabled="disabled" filterable>
      <recycle-scroller pageMode :items="showCrptList" key-field="rid" :item-size="28" :buffer="2000" v-slot="{ item, active }">
        <el-option v-if="active" :key="item.rid" :label="item.crptName" :value="item.rid">
          <div class="register-unit-index-item">
            <div class="register-unit-index-item-left">
              <el-tooltip class="my-tooltip" :content="item.crptName" placement="top-start" :disabled="item.crptName === undefined || item.crptName === null || item.crptName.trim() === ''">
                <div class="register-unit-index-item-left-name" :style="registerUnitCrptNameStyle">{{ item.crptName }}</div>
              </el-tooltip>
              <div class="register-unit-index-item-left-history" v-if="item.ifHistory && ifRegister">历史企业</div>
              <div class="register-unit-index-item-left-tag" v-if="item.ifHuman && ifRegister">人资</div>
            </div>
            <div class="register-unit-index-item-right" v-if="ifRegister">{{ item.crptLinkinfoList && item.crptLinkinfoList.length > 0 ? item.crptLinkinfoList[0].linkMan : '' }}</div>
          </div>
        </el-option>
      </recycle-scroller>
    </el-select>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
export default {
  name: 'RegisterUnitIndex',
  props: {
    innerWidth: { type: [String, Number], required: false, default: '160' },
    placeholder: { type: String, required: false, default: '' },
    clearable: { type: Boolean, required: false, default: true },
    disabled: { type: Boolean, required: false, default: false },
    ifPrepared: { type: Boolean, required: false, default: false },
    ifRegister: { type: Boolean, required: false, default: true }
  },
  data() {
    return {
      tools: Tools,
      api: this.$store.state.api,
      users: this.$store.state.users,
      crptList: [],
      showCrptList: [],
      crptId: '',
      echoCrptId: '',
      empId: '',
      flag: false
    }
  },
  created() {
    // 查询企业
    this.getCrptList()
  },
  mounted() {},
  computed: {
    skin() {
      return this.$store.state.skin
    },
    registerUnitIndexStyle() {
      return `width: ${this.innerWidth}${this.innerWidth.toString().indexOf('%') === -1 ? 'px' : ''} !important;`
      // return `width: ${this.innerWidth}px !important;`
    },
    registerUnitCrptNameStyle() {
      const width = this.innerWidth - 124 < 160 ? 160 : this.innerWidth - 124
      return `max-width: ${width}px !important;`
    }
  },
  methods: {
    // 获取企业信息
    getCrptList() {
      this.$msSystem.get(this.api + '/npe/getCrptList-1', { ifActive: false, enableFlag: 1 }, true, true, this.crptListSuccess)
    },
    // 获取企业名称列表成功
    crptListSuccess(data) {
      if (data.type !== '00') return
      // 企业名称列表赋值
      this.crptList.length = 0
      const crptList = data.crptList
      for (let i = 0, length = crptList.length; i < length; i++) {
        this.crptList.push(crptList[i])
      }
      if (!this.flag) {
        this.echoCrptIdToCrptId()
      }
      // 根据当前选中内容，处理showCrptList
      this.dealShowCrptList()
    },
    // 下拉显示与隐藏
    selectVisibleChange(visible) {
      if (!visible) return
      this.flag = true
      this.getCrptList()
    },
    // 查询过滤
    crptFilterMethod(query) {
      this.showCrptList.length = 0
      for (let i = 0, length = this.crptList.length; i < length; i++) {
        if (query === undefined || query === null || query === '' || this.crptList[i].crptName.indexOf(query) !== -1 || this.crptList[i].pyxName.toUpperCase().indexOf(query.toUpperCase()) !== -1) this.showCrptList.push(this.crptList[i])
      }
      this.$forceUpdate()
    },
    // 设置人员id 查询历史人员登记企业信息
    setHistoryEmpId(empId) {
      this.empId = empId
      if (!this.empId) return
      this.$msSystem.get(this.api + '/npe/getCrptList-1', { ifActive: false, empId, enableFlag: 1 }, true, true, this.crptListSuccess)
    },
    // 设置ifActive 是否主动监测企业
    setIfActiveCrpt(ifActive) {
      this.$msSystem.get(this.api + '/npe/getCrptList-1', { ifActive, empId: this.empId, enableFlag: 1 }, true, true, this.crptListSuccess)
    },

    // 触发回显显示
    echoCrptIdToCrptId() {
      if (this.echoCrptId === undefined || this.echoCrptId === null || this.echoCrptId === '') return (this.crptId = '')
      if (this.crptList.length === 0) return (this.crptId = '')
      const res = this.crptList.find(e => e.rid == this.echoCrptId)
      if (res?.rid) {
        this.crptId = this.echoCrptId.toString()
        this.crptList.unshift(res)
        this.$nextTick(() => this.crptList.shift())
      }
    },
    // 根据当前选中内容，处理showCrptList
    dealShowCrptList() {
      this.showCrptList.length = 0
      if (this.crptList.length === 0) return
      // 当前是否有选中项
      let ifContain = this.crptId === undefined || this.crptId === null || this.crptId === ''
      for (let i = 0, length = this.crptList.length; i < length; i++) {
        const crpt = this.crptList[i]
        // 判断是否是选中项
        if (!ifContain && crpt.rid === this.crptId) {
          this.showCrptList.push(crpt)
          ifContain = true
          continue
        }
        this.showCrptList.push(crpt)
      }
    },
    // 下拉改变事件
    crptChange() {
      this.$emit('eventCrptChange')
    },
    // 设置回显crptId
    setEchoCrptId(echoCrptId) {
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
.my-tooltip .popper__arrow {
  z-index: 9999 !important;
}
.my-tooltip .popper {
  z-index: 9999 !important;
}
.register-unit-index-item {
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
    &-history {
      width: 58px !important;
      height: 20px !important;
      margin-left: 6px !important;
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
      font-size: 12px !important;
      font-weight: 400 !important;
      line-height: 20px !important;
      color: rgb(38, 131, 235) !important;
      text-align: center !important;
      background: #eee !important;
      border: 0.8px solid #2683eb !important;
      border-radius: 4px !important;
      transform: scale(0.84) !important;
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
