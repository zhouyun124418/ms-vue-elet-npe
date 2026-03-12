<template>
  <!-- 疾病 -->
  <div class="sickness-index" :style="popoverSelectStyle">
    <SicknessTable :ref="complexTableRef" @eventConfirm="eventConfirm" @eventWillClear="eventWillClear" dataPyxNameFiled="pyxName" dataNameFiled="sicknesName" dataCodeFiled="sicknesCode" dataUpCodeFiled="upSicknesCode" :innerWidth="childInnerWidth" :placeholder="placeholder" :clearable="clearable" :disabled="disabled" :ifClearNotice="ifClearNotice" tableUpName="所属系统">
      <el-button slot="icon" class="ms-button ms-button-secondary-28 refresh" @click="eventShuaXin">刷新</el-button>
    </SicknessTable>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import SicknessTable from './sicknessTable.vue'
export default {
  name: 'SicknessIndex',
  components: { SicknessTable },
  props: {
    innerWidth: { type: [String, Number], required: false, default: '526' },
    placeholder: { type: String, required: false, default: '' },
    clearable: { type: Boolean, required: false, default: true },
    disabled: { type: Boolean, required: false, default: false },
    ifClearNotice: { type: Boolean, required: false, default: false },
    ifReadonly: { type: Boolean, required: false, default: true }
  },
  data() {
    return {
      api: this.$store.state.api,
      complexTableRef: 'complexTable_' + this.$msSystem.uuid(),
      sicknesList: [],
      realSicknesList: [],
      ifDataLoaded: false,
      matchText: '',
      filterSex: '',
      ifFilterSexed: true
    }
  },
  created() {
    this.$msApiCache.currencyCacheValue(this, '/npe/getAllBasicSicknesList-0', false, CodeEnum.SICKNESSES.key, 'sicknesList', this.sicknesListSuccess)
  },
  mounted() {},
  watch: {
    sicknesList: {
      handler() {
        this.toRealSicknesList()
        this.ifDataLoaded = true
      },
      deep: true
    },
    filterSex: {
      handler() {
        this.ifFilterSexed = true
        if (!this.ifDataLoaded) return
        this.toRealSicknesList()
      },
      deep: true
    },
    realSicknesList: {
      handler() {
        this.$nextTick(() => {
          this.$refs[this.complexTableRef] && this.$refs[this.complexTableRef].setClear(false)
          this.$refs[this.complexTableRef] && this.$refs[this.complexTableRef].setLinearDataList(this.realSicknesList)
          if (this.matchText === '') return
          this.$refs[this.complexTableRef] && this.$refs[this.complexTableRef].setMatchText(this.matchText)
          this.matchText = ''
        })
      },
      deep: true
    }
  },
  computed: {
    popoverSelectStyle() {
      return `width: ${this.innerWidth}${this.innerWidth.toString().indexOf('%') === -1 ? 'px' : ''} !important;`
    },
    childInnerWidth() {
      return this.innerWidth.toString().indexOf('%') === -1 ? this.innerWidth : '100%'
    }
  },
  methods: {
    eventShuaXin() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getAllBasicSicknesList-0', {}, true, true, data => {
        if (data.type === '00') {
          this.$store.commit('ROUTER_LOADING', false)
          this.sicknesListSuccess(data.sicknesList)
        }
      })
    },
    getList() {
      if (this.sicknesList && this.sicknesList.length > 0) return
      this.$msApiCache.currencyCacheValue(this, '/npe/getAllBasicSicknesList-0', false, CodeEnum.SICKNESSES.key, 'sicknesList', this.sicknesListSuccess)
    },
    // 获取所有体检疾病列表成功
    sicknesListSuccess(sicknesList) {
      this.ifDataLoaded = false
      this.sicknesList = []
      for (let i = 0, length = sicknesList.length; i < length; i++) {
        this.sicknesList.push(sicknesList[i])
      }
      this.$emit('refreshUpdate')
    },
    // 生成显示列表
    toRealSicknesList() {
      this.realSicknesList = []
      for (let i = 0, length = this.sicknesList.length; i < length; i++) {
        if (this.filterSex !== '' && this.sicknesList[i].sex === this.filterSex) continue
        this.realSicknesList.push(this.sicknesList[i])
      }
    },
    // 确认事件
    eventConfirm() {
      this.$emit('eventConfirm')
    },
    // 清除事件
    eventWillClear() {
      this.$emit('eventWillClear')
    },
    eventInputContentChange() {
      this.$emit('eventInputContentChange')
    },
    // 设置集合编码回显
    setEchoCheckDataCodeList(echoCheckDataCodeList) {
      this.$refs[this.complexTableRef] && this.$refs[this.complexTableRef].setEchoCheckDataCodeList(echoCheckDataCodeList)
    },
    // 通过文本额外匹配勾选
    setMatchText(matchText) {
      this.matchText = matchText
      if (!this.ifDataLoaded || !this.ifFilterSexed) return
      this.$refs[this.complexTableRef] && this.$refs[this.complexTableRef].setMatchText(this.matchText)
      this.matchText = ''
    },
    // 过滤性别
    setFilterSex(filterSex) {
      this.ifFilterSexed = false
      this.filterSex = filterSex === undefined || filterSex === null || filterSex.trim() === '' ? '' : filterSex.trim()
    },
    // 获取选中的集合
    getCheckDataList() {
      return this.$refs[this.complexTableRef] && this.$refs[this.complexTableRef].getCheckDataList()
    },
    // 确认清除
    setClear() {
      this.$refs[this.complexTableRef] && this.$refs[this.complexTableRef].setClear()
    },
    getInput() {
      return this.$refs[this.complexTableRef] && this.$refs[this.complexTableRef].getInput()
    },
    setInput(val) {
      this.$refs[this.complexTableRef] && this.$refs[this.complexTableRef].setInput(val)
    }
  },
  beforeDestroy() {
    this.sicknesList = []
    this.realSicknesList = []
  }
}
</script>

<style lang="less" scoped>
.refresh {
  width: 50px;
  padding: 0 !important;
  text-align: center;
}
</style>

<style lang="less"></style>
