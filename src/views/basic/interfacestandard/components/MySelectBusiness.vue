<template>
  <div class="ms-select-business" :style="selectStyle">
    <el-select class="ms-select" :key="businessKey" style="width: 100% !important" popper-class="ms-select-popper my-select-popper" v-model="dataKey" @visible-change="selectVisibleChange" @change="change" :filter-method="filterMethod" :placeholder="placeholder" :clearable="clearable" :disabled="disabled" filterable>
      <recycle-scroller pageMode :items="showDataList" :key-field="dataKeyField" :item-size="28" :buffer="3000" v-slot="{ item, active }">
        <el-option v-if="active" :key="item[dataKeyField]" :label="item[dataLabelField]" :value="item[dataKeyField]"></el-option>
      </recycle-scroller>
      <div class="control-tool">
        <el-checkbox class="ms-checkbox" v-model="isFilter">过滤已对照</el-checkbox>
        <el-button class="ms-button ms-button-text-26" type="text" @click="reLoad">刷新</el-button>
      </div>
    </el-select>
  </div>
</template>

<script>
export default {
  name: 'MySelectBusiness',
  props: {
    innerWidth: { type: [String, Number], required: false, default: '160' },
    placeholder: { type: String, required: false, default: '' },
    clearable: { type: Boolean, required: false, default: true },
    disabled: { type: Boolean, required: false, default: false },
    dataPyxNameFiled: { type: String, required: false, default: '' },
    dataKeyField: { type: String, required: true },
    dataLabelField: { type: String, required: true }
  },
  data() {
    return {
      dataList: [],
      showDataList: [],
      excludeKeyList: [],
      dataKey: '',
      echoDataKey: '',
      isFilter: true,
      businessKey: 0
    }
  },
  created() {},
  mounted() {},
  computed: {
    skin() {
      return this.$store.state.skin
    },
    selectStyle() {
      return `width: ${this.innerWidth}${this.innerWidth.toString().indexOf('%') === -1 ? 'px' : ''} !important;`
    }
  },
  methods: {
    reLoad() {
      this.showDataList.splice(0, this.showDataList.length)
      this.businessKey++
      this.$emit('reLoad', this.isFilter)
    },
    // 下拉显示与隐藏
    selectVisibleChange(visible) {
      // 根据当前选中内容，处理showDataList
      if (visible) this.dealShowDataList()
    },
    // 查询过滤
    filterMethod(query) {
      this.showDataList.splice(0, this.showDataList.length)
      for (let i = 0, length = this.dataList.length; i < length; i++) {
        if (this.excludeKeyList.indexOf(this.dataList[i][this.dataKeyField].toString()) !== -1) continue
        if (query === undefined || query === null || query === '' || this.dataList[i][this.dataLabelField].indexOf(query) !== -1 || (this.dataPyxNameFiled !== undefined && this.dataPyxNameFiled !== null && this.dataPyxNameFiled !== '' && this.dataList[i][this.dataPyxNameFiled] && this.dataList[i][this.dataPyxNameFiled].toUpperCase().indexOf(query.toUpperCase()) !== -1)) this.showDataList.push(this.dataList[i])
      }
      this.$forceUpdate()
    },
    // 触发回显显示
    echoDataKeyToDataKey() {
      if (this.echoDataKey === undefined || this.echoDataKey === null || this.echoDataKey === '') return (this.dataKey = '')
      if (this.dataList.length === 0) return (this.dataKey = '')
      if (this.excludeKeyList.indexOf(this.echoDataKey.toString()) !== -1) return (this.dataKey = '')
      for (let i = 0, length = this.dataList.length; i < length; i++) {
        if (this.echoDataKey.toString() === this.dataList[i][this.dataKeyField].toString()) {
          this.dataKey = this.echoDataKey.toString()
          this.dataList.unshift(this.dataList[i])
          this.$nextTick(() => this.dataList.shift())
          return
        }
      }
    },
    // 根据当前选中内容，处理showDataList
    dealShowDataList() {
      this.showDataList.splice(0, this.showDataList.length)
      if (this.dataList.length === 0) return
      // 当前是否有选中项
      let ifContain = this.dataKey === undefined || this.dataKey === null || this.dataKey === ''
      for (let i = 0, length = this.dataList.length; i < length; i++) {
        const data = this.dataList[i]
        if (this.excludeKeyList.indexOf(data[this.dataKeyField].toString()) !== -1) continue
        // 判断是否是选中项
        if (!ifContain && data[this.dataKeyField] === this.dataKey) {
          this.showDataList.push(data)
          ifContain = true
          continue
        }
        this.showDataList.push(data)
      }
    },
    // 下拉改变事件
    change() {
      this.$emit('eventChange')
    },
    // 设置数据集合
    setDataList(dataList) {
      if (dataList === undefined || dataList === null || dataList === '') return
      // 深拷贝集合，不动外部的集合
      const dataCopyList = JSON.parse(JSON.stringify(dataList))
      this.dataList.splice(0, this.dataList.length)
      for (let i = 0, length = dataCopyList.length; i < length; i++) {
        dataCopyList[i][this.dataKeyField] = dataCopyList[i][this.dataKeyField].toString()
        this.dataList.push(dataCopyList[i])
      }
      // 触发回显显示
      this.echoDataKeyToDataKey()
      // 根据当前选中内容，处理showDataList
      this.dealShowDataList()
    },
    // 设置过滤Key集合
    setExcludeKeyList(excludeKeyList) {
      if (excludeKeyList === undefined || excludeKeyList === null || excludeKeyList === '') return
      this.excludeKeyList.splice(0, this.excludeKeyList.length)
      for (let i = 0, length = excludeKeyList.length; i < length; i++) {
        this.excludeKeyList.push(excludeKeyList[i].toString())
      }
      if (this.dataList.length === 0) return
      this.showDataList.splice(0, this.showDataList.length)
      for (let i = 0, length = this.dataList.length; i < length; i++) {
        if (this.excludeKeyList.indexOf(this.dataList[i][this.dataKeyField].toString()) !== -1) continue
        this.showDataList.push(this.dataList[i])
      }
      if (this.excludeKeyList.indexOf(this.dataKey) !== -1) this.dataKey = ''
    },
    // 设置回显dataKey
    setEchoDataKey(echoDataKey) {
      this.echoDataKey = echoDataKey
      // 触发回显显示
      this.echoDataKeyToDataKey()
      // 根据当前选中内容，处理showDataList
      this.dealShowDataList()
    },
    // 获取选中对象
    getData() {
      if (!this.dataKey) return null
      for (let i = 0, length = this.dataList.length; i < length; i++) {
        if (this.dataKey === this.dataList[i][this.dataKeyField]) return this.dataList[i]
      }
      return null
    }
  },
  beforeDestroy() {
    this.dataList.splice(0, this.dataList.length)
    this.showDataList.splice(0, this.showDataList.length)
    this.excludeKeyList.splice(0, this.excludeKeyList.length)
  }
}
</script>

<style lang="less" scoped></style>

<style lang="less">
.my-select-popper {
  padding-bottom: 28px;
  .control-tool {
    position: fixed;
    height: 28px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 8px;
    font-size: 12px;
    bottom: 0;
    width: 100%;
  }
  .el-scrollbar {
    display: block !important;
  }
}
</style>
