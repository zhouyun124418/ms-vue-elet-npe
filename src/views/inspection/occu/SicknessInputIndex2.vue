<template>
  <!-- 疾病可输可选 -->
  <div class="sickness-input-index" :style="dropdownStyle">
    <index-far :ref="selectBusinessInputRef" :filterSex="filterSex" @eventInputContentChange="eventInputContentChange" dataPyxNameFiled="pyxName" dataNameFiled="sicknesName" :innerWidth="childInnerWidth" :placeholder="placeholder" :clearable="clearable" :disabled="disabled" :maxLength="maxLength" :multiple="multiple"></index-far>
  </div>
</template>

<script>
import IndexFar from './IndexFar.vue'
export default {
  name: 'SicknessInputIndex2',
  components: {
    IndexFar
  },
  props: {
    filterSex: {},
    innerWidth: { type: [String, Number], required: false, default: '160' },
    placeholder: { type: String, required: false, default: '' },
    clearable: { type: Boolean, required: false, default: true },
    disabled: { type: Boolean, required: false, default: false },
    maxLength: { type: [Number, String], required: false, default: 50 },
    multiple: { type: Boolean, required: false, default: false }
  },
  data() {
    return {
      selectBusinessInputRef: 'selectBusinessInput_' + this.$msSystem.uuid(),
      sicknessList: [],
      realSicknesList: [],
      matchText: ''
    }
  },
  watch: {
    sicknessList: {
      handler() {
        // this.toRealSicknesList()
      },
      deep: true
    },
    filterSex: {
      handler() {
        // this.toRealSicknesList()
      },
      deep: true
    },
    realSicknesList: {
      handler() {
        this.$nextTick(() => {
          // this.$nextTick(() => this.$refs[this.selectBusinessInputRef] && this.$refs[this.selectBusinessInputRef].setDataList(this.realSicknesList))
        })
      },
      deep: true
    }
  },
  created() {
    // this.$msApiCache.currencyCacheValue(this, '/npe/getAllBasicSicknesList-0', false, CodeEnum.SICKNESSES.key, 'sicknessList', this.success)
  },
  mounted() {},
  computed: {
    dropdownStyle() {
      return `width: ${this.innerWidth}${this.innerWidth.toString().indexOf('%') === -1 ? 'px' : ''} !important;`
    },
    childInnerWidth() {
      return this.innerWidth.toString().indexOf('%') === -1 ? this.innerWidth : '100%'
    }
  },
  methods: {
    // 获取成功
    // success(dataList) {
    //   console.log(dataList, 'dataList')
    //   // 排除目录数据，保留叶子数据
    //   const upDataList = []
    //   for (let i = 0, length = dataList.length; i < length; i++) {
    //     if (dataList[i].upSicknesCode === undefined || dataList[i].upSicknesCode === null || dataList[i].upSicknesCode === '') continue
    //     if (upDataList.indexOf(dataList[i].upSicknesCode) !== -1) continue
    //     upDataList.push(dataList[i].upSicknesCode)
    //   }
    //   for (let i = 0, length = dataList.length; i < length; i++) {
    //     if (upDataList.indexOf(dataList[i].sicknesCode) === -1) continue
    //     dataList.splice(i, 1)
    //     length--
    //     i--
    //   }
    //   this.sicknessList = dataList
    // },
    // 生成显示列表
    // toRealSicknesList() {
    //   this.realSicknesList.splice(0, this.realSicknesList.length)
    //   for (let i = 0, length = this.sicknessList.length; i < length; i++) {
    //     if (this.filterSex !== '' && this.sicknessList[i].sex === this.filterSex) continue
    //     this.realSicknesList.push(this.sicknessList[i])
    //   }
    // },
    // 输入框内容改变事件
    eventInputContentChange() {
      this.$emit('eventInputContentChange')
    },
    // 过滤性别
    setFilterSex(filterSex) {
      // this.filterSex = filterSex === undefined || filterSex === null || filterSex.trim() === '' ? '' : filterSex.trim()
    },
    // 设置input
    setInput(input) {
      this.$refs[this.selectBusinessInputRef] && this.$refs[this.selectBusinessInputRef].setInput(input)
    },
    // 获取input
    getInput() {
      return this.$refs[this.selectBusinessInputRef] && this.$refs[this.selectBusinessInputRef].getInput()
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
