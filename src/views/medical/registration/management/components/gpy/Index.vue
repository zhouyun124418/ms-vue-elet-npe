<template>
  <div class="ms-Gpy">
    <jy-index ref="msGpyRef" v-bind="$attrs" @takePhotoSuccess="takePhotoSuccess" @connect="connect"></jy-index>
  </div>
</template>

<script>
import JyIndex from './jy/Index.vue'
export default {
  name: 'MedicalGpy',
  components: { JyIndex },
  props: {},
  data() {
    return {}
  },
  created() {},
  mounted() {},
  computed: {},
  methods: {
    // 打开高拍仪
    openGpy() {
      this.$refs['msGpyRef'].openGpy()
    },
    takePhotoSuccess(base64) {
      this.$emit('message', base64)
    },
    // 连接状态
    connect(value) {
      this.$emit('connect', value)
    }
  }
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
