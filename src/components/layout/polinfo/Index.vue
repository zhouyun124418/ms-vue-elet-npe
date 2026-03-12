<template>
  <!-- 单科人员信息 -->
  <div class="polinfo-index"></div>
</template>

<script>
export default {
  name: 'PolinfoIndex',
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
