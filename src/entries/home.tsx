import { App } from '@/app/App'
import { mount } from '@/app/client'
import { Home } from '@/pages/Home'

mount(
  <App page="home">
    <Home />
  </App>,
)
