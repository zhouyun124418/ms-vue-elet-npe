<template>
  <!-- 单科查询条件 -->
  <div class="polling-index">
    <slot></slot>
  </div>
</template>

<script>
export default {
  name: 'PollingIndex',
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
    }
  },
  watch: {},
  created() {},
  mounted() {},
  computed: {
    skin() {
      return this.$store.state.skin
    },
  },
  methods: {},
  beforeDestroy() {},
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
