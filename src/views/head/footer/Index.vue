<template>
  <div class="head-footer-index">
    <div class="head-footer-index-left">
      <div class="head-footer-index-left-item" v-for="(item, index) in leftList" :key="index">
        <span>{{ item.key }}：{{ item.value }}</span>
        <b class="head-footer-index-left-divider" />
      </div>
    </div>
    <div class="head-footer-index-right">
      <div class="head-footer-index-left-item" v-for="(item, index) in RightList" :key="index">
        <span>{{ item.key }}：{{ item.value }}</span>
        <b class="head-footer-index-left-divider" />
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'HeadFooterIndex',
  data() {
    return {
      users: this.$store.state.users,
      leftList: [
        {
          key: '体检机构',
          value: '--',
        },
        {
          key: '登录者',
          value: '',
        },
      ],
      RightList: [
        {
          key: '当前版本',
          value: process.env.VUE_APP_EDITION,
        },
      ],
    }
  },
  mounted() {
    this.leftList[0].value = (this.users.fkByUnitId && this.users.fkByUnitId.unitName) || '--'
    this.leftList[1].value = this.users.userName
  },
}
</script>

<style lang="less" scoped>
.head-footer-index {
  width: 100%;
  min-width: 600px;
  height: 28px;
  line-height: 28px;
  padding: 0 16px;
  box-sizing: border-box;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
  color: #000000;
  background: linear-gradient(180deg, #ffffff, #f3f3f6);
  box-shadow: 0px 1px 0px 0px #cfd7da inset;
  position: fixed;
  bottom: 0;
  &-left,
  &-right {
    display: flex;
    &-item {
      display: flex;
      align-items: center;
      &:last-of-type {
        .head-footer-index-left-divider {
          display: none;
        }
      }
    }
    &-divider {
      display: inline-block;
      margin: 0 9px;
      width: 1px;
      height: 12px;
      border: 1px solid #dcdcdc;
    }
  }
}
</style>

<style lang="less"></style>
