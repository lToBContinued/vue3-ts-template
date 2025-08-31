import type { App, Component } from 'vue'

const globalComponents: { [key: string]: Component } = {}

export default {
  install(app: App) {
    Object.keys(globalComponents).forEach((key: string) => {
      app.component(key, globalComponents[key])
    })
  },
}
