export default {
  methods: {
    getUserFastkeyList() {
      this.$msSystem.get(this.api + '/npe/getUserFastkeyList-1', {}, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type === '00') {
          this.sbkeys = _.filter(data.fastkeyList, ['fastType', 3])[0]
            ?.fastKey.split('+')
            .map(item => item.toLowerCase())
            .filter(b => b)
        }
      })
    }
  },
  mounted() {
    this.getUserFastkeyList()
  },
  data() {
    return {
      sbkeys: []
    }
  }
}
