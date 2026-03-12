<template>
  <div class="select-simple-index">
    <el-select class="ms-select" :popper-class="popperClass ? 'ms-select-popper ' + popperClass : 'ms-select-popper'" ref="msSelectSimple" v-model="codeValue" placeholder="" :filterable="true" :clearable="clearable" :disabled="disabled">
      <el-option v-for="item in simpleCodeList" :key="item.codeNo" :label="item.codeName" :value="item.codeNo"></el-option>
    </el-select>
  </div>
</template>

<script>
export default {
  name: 'SelectSimpleIndex',
  model: {
    prop: 'simpleCodeValue',
    event: 'propEvent'
  },
  props: {
    codeType: { type: String },
    simpleCodeValue: { type: String },
    clearable: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    popperClass: { type: String }
  },
  data() {
    return {
      api: this.$store.state.api,
      codeValue: this.simpleCodeValue
    }
  },
  created() {},
  mounted() {},
  watch: {
    simpleCodeValue(newValue) {
      this.codeValue = newValue
    },
    codeValue(newValue) {
      this.$emit('propEvent', newValue)
    }
  },
  computed: {
    simpleCodeList() {
      return this.$store.state.SimpleCode.simpleCodeInfo[`s${this.codeType}`]
    }
  },
  methods: {
    getSimpleCode() {
      if (this.codeValue === undefined || this.codeValue === null || this.codeValue === '') return null
      for (let i = 0, length = this.simpleCodeList.length; i < length; i++) {
        if (this.simpleCodeList[i].codeNo === this.codeValue) {
          return this.simpleCodeList[i]
        }
      }
      return null
    }
  }
}
</script>

<style lang="less" scoped>
.ms-select-simple {
  display: inline-block;
}
</style>

<style lang="less"></style>
