<template>
  <div class="main-action-bar-index">
    <div class="main-action-bar-index-left">
      <slot />
    </div>
    <message-prompt-index :messageList="messageList" :btnShowList="btnShowList" @clear="$emit('clear')" @exit="$emit('exit')"></message-prompt-index>
  </div>
</template>

<script>
import MessagePromptIndex from '@/components/system/message/prompt/Index.vue'
export default {
  name: 'MainActionBarIndex',
  components: { MessagePromptIndex },
  props: {
    messageList: {
      type: Array,
      default: () => [],
    },
    btnShowList: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {}
  },
}
</script>

<style lang="less" scoped>
.main-action-bar-index {
  width: 100%;
  height: 48px !important;
  padding-left: 12px;
  box-sizing: border-box;
  background: #f2f7f9 !important;
  box-shadow: 0px 1px 3px 0px rgba(0, 0, 0, 0.2), 0px -1px 0px 0px #dbe0e2 inset;
  //box-shadow: 0px -2px 3px 0px rgba(0, 0, 0, 0.2) inset, 0px -1px 0px 0px #dbe0e2 inset;
  display: flex;
  justify-content: space-between;
  align-items: center;
  &-left {
    flex: 1;
  }
}
</style>

<style lang="less"></style>
