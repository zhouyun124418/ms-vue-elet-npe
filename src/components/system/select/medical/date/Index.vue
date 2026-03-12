<template>
  <div class="select-Medical-date-index">
    <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="dateRange.dateStart" type="date" style="width: 122px !important" format="yyyy-MM-dd" value-format="yyyy-MM-dd" :picker-options="startDatePicker" placeholder="选择日期"></el-date-picker>
    -
    <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="dateRange.dateEnd" type="date" style="width: 122px !important" format="yyyy-MM-dd" value-format="yyyy-MM-dd" :picker-options="endDatePicker" placeholder="选择日期"></el-date-picker>
  </div>
</template>

<script>
export default {
  name: 'SelectMedicalDateIndex',
  model: {
    prop: 'values',
    event: 'change'
  },
  props: {
    reduceDay: {
      type: Number,
      default: 0
    },
    values: { type: Object, value: { dateStart: '', dateEnd: '' } }
  },
  data() {
    return {
      api: this.$store.state.api,
      dateRange: this.values,
      startDatePicker: {
        disabledDate: time => {
          if (!this.verifyIsBlank(this.dateRange.dateEnd)) {
            return new Date(this.dateRange.dateEnd).getTime() < time.getTime() || new Date().getTime() < time.getTime()
          } else {
            return new Date().getTime() < time.getTime()
          }
        }
      },
      endDatePicker: {
        disabledDate: time => {
          if (!this.verifyIsBlank(this.dateRange.dateStart)) {
            return new Date(this.dateRange.dateStart).getTime() - 86400000 > time.getTime() || new Date().getTime() < time.getTime()
          } else {
            return new Date().getTime() < time.getTime()
          }
        }
      }
    }
  },
  watch: {
    dateRange: {
      handler(v) {
        this.$emit('change', v)
      },
      deep: true
    },
    reduceDay: {
      handler(v) {
        if (this.reduceDay >= 0) {
          this.dateRange.dateEnd = this.$msSystem.formatDate(new Date(), 'YYYY-MM-DD')
          let dateStart = new Date(new Date().setDate(new Date().getDate() - this.reduceDay))
          this.dateRange.dateStart = this.$msSystem.formatDate(dateStart, 'YYYY-MM-DD')
        }
      },
      deep: true
    }
  },
  created() {
    if (this.reduceDay >= 0) {
      this.dateRange.dateEnd = this.$msSystem.formatDate(new Date(), 'YYYY-MM-DD')
      let dateStart = new Date(new Date().setDate(new Date().getDate() - this.reduceDay))
      this.dateRange.dateStart = this.$msSystem.formatDate(dateStart, 'YYYY-MM-DD')
    }
  },
  mounted() {},
  methods: {
    // 验证值是否为空
    verifyIsBlank: function(value) {
      if (value === undefined || value === null || value.length === 0 || typeof value === 'undefined') {
        return true
      }
      return false
    }
  }
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
