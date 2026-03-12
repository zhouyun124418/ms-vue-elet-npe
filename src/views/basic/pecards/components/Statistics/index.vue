<template>
  <div class="statistics-index">
    <div class="statistics-index-row1">
      <div class="statistics-index-row1-bg">
        <img class="statistics-index-row1-bg-image" src="@/assets/ico/ic_card.svg" />
      </div>
      <div class="statistics-index-row1-cell">
        <div class="statistics-index-row1-cell-label">制卡总数</div>
        <div class="statistics-index-row1-cell-value">
          <span>{{ examCardCont.allCount }}</span>
          <span class="statistics-index-row1-cell-value-unit">张</span>
        </div>
      </div>
    </div>
    <div class="statistics-index-tip">使用情况</div>
    <div class="statistics-index-row2">
      <div class="statistics-index-row2-cell">
        <div class="statistics-index-row2-cell-value">
          <span>{{ examCardCont.noUseCard }}</span>
          <span class="statistics-index-row2-cell-value-unit">张</span>
        </div>
        <div class="statistics-index-row2-cell-label">未发卡</div>
      </div>
      <div class="statistics-index-row2-line"></div>
      <div class="statistics-index-row2-cell">
        <div class="statistics-index-row2-cell-value">
          <span>{{ examCardCont.forUseCount }}</span>
          <span class="statistics-index-row2-cell-value-unit">张</span>
        </div>
        <div class="statistics-index-row2-cell-label">未使用</div>
      </div>
      <div class="statistics-index-row2-line"></div>
      <div class="statistics-index-row2-cell">
        <div class="statistics-index-row2-cell-value">
          <span>{{ examCardCont.useCount }}</span>
          <span class="statistics-index-row2-cell-value-unit">张</span>
        </div>
        <div class="statistics-index-row2-cell-label">已使用</div>
      </div>
      <div class="statistics-index-row2-line"></div>
      <div class="statistics-index-row2-cell">
        <div class="statistics-index-row2-cell-value">
          <span>{{ examCardCont.cancelCount }}</span>
          <span class="statistics-index-row2-cell-value-unit">张</span>
        </div>
        <div class="statistics-index-row2-cell-label">已作废</div>
      </div>
    </div>
    <div class="statistics-index-tip">即将过期</div>
    <div class="statistics-index-row2">
      <div class="statistics-index-row2-cell">
        <div class="statistics-index-row2-cell-value">
          <span>{{ examCardCont.sevenCount }}</span>
          <span class="statistics-index-row2-cell-value-unit">张</span>
        </div>
        <div class="statistics-index-row2-cell-label">7天内</div>
      </div>
      <div class="statistics-index-row2-line"></div>
      <div class="statistics-index-row2-cell">
        <div class="statistics-index-row2-cell-value">
          <span>{{ examCardCont.thirtyCount }}</span>
          <span class="statistics-index-row2-cell-value-unit">张</span>
        </div>
        <div class="statistics-index-row2-cell-label">30天内</div>
      </div>
      <div class="statistics-index-row2-line"></div>
      <div class="statistics-index-row2-cell">
        <div class="statistics-index-row2-cell-value">
          <span>{{ examCardCont.ninetyCount }}</span>
          <span class="statistics-index-row2-cell-value-unit">张</span>
        </div>
        <div class="statistics-index-row2-cell-label">90天内</div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'StatisticsIndex',
  props: [],
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      examCardCont: {}
    }
  },
  computed: {},
  watch: {},
  created() {
    this.getExamCardCont()
  },
  mounted() {},
  methods: {
    getExamCardCont() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getExamCardCont-1', {}, true, true, data => {
        if (data.type === '00') {
          this.examCardCont = data.examCardCont || {}
        } else if (data.type === '99') {
          this.$router.push({ name: 'MsError', params: { mess: data.mess } })
        } else {
          this.$msSystem.message(`${data.mess}`, 'error')
        }
        this.$store.commit('ROUTER_LOADING', false)
      })
    }
  }
}
</script>

<style lang="less" scoped>
.statistics-index {
  padding: 20px;
  &-row1 {
    display: flex;
    align-items: center;
    &-bg {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 60px;
      height: 60px;
      background-color: #fff;
      border-radius: 12px;
      &-image {
        width: 30px;
        object-fit: contain;
      }
    }
    &-cell {
      margin-left: 15px;
      font-size: 12px;
      &-label {
        color: #14285d;
      }
      &-value {
        margin-top: 5px;
        color: #016bd7;
        &-unit {
          margin-left: 3px;
        }
      }
    }
  }
  &-tip {
    margin-top: 20px;
    font-size: 13px;
    color: #14285d;
  }
  &-row2 {
    display: flex;
    align-items: center;
    justify-content: space-evenly;
    padding: 5px 0;
    margin-top: 10px;
    background-color: #fff;
    border-radius: 4px;
    &-cell {
      font-size: 12px;
      text-align: center;
      &-value {
        color: #111;
        &-unit {
          margin-left: 3px;
        }
      }
      &-label {
        margin-top: 5px;
        color: #8c939b;
      }
    }
    &-line {
      width: 1px;
      height: 24px;
      background-color: #8c939b;
    }
  }
}
</style>
