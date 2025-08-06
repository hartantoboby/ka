<script setup lang="ts">
import { 
  Settings, LogOut, LayoutDashboardIcon, FileInput, FileOutput, Reply, FileStack, Archive, FileCog,
  FileChartColumn,
  Key
} from "lucide-vue-next"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { useAuthStore } from '~/stores/auth'
import { useLangStore } from '~/stores/lang'
import LanguageSwitcher from "./LanguageSwitcher.vue"
import { useI18n } from 'vue-i18n'

const auth = useAuthStore()
const langStore = useLangStore()
const router = useRouter()
const { t } = useI18n()
const { locale } = useI18n()

// ✅ Make menu items reactive to language changes
const items = computed(() => [
  { title: t('change_password'), url: "change-password", icon: Key },
  { title: t('dashboard'), url: "dashboard", icon: LayoutDashboardIcon },
  { title: t('setting'), url: "setting", icon: Settings },
  { title: t('script_template'), url: "script-template", icon: FileStack },
  { title: t('incoming_script'), url: "incoming-script", icon: FileInput },
  { title: t('outgoing_script'), url: "outgoing-script", icon: FileOutput },
  { title: t('disposition'), url: "disposition", icon: Reply },
  { title: t('archive'), url: "archive", icon: Archive },
  { title: t('audit_trail'), url: "audit-trail", icon: FileCog },
  { title: t('report'), url: "report", icon: FileChartColumn },
  { title: t('logout'), url: "logout", icon: LogOut },
])

const handleClick = (item: typeof items.value[number]) => {
  if (item.url && item.url !== '#') {
    var prefix = locale.value == 'en' ? '' : `/${locale.value}`
    router.push(`${prefix}/${item.url}`) // optional: locale prefix
  }
}
</script>

<template>
  <Sidebar>
    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupLabel class="py-10">
          <img src="../assets/images/klikarsip-logo.png" alt="Logo" class="mx-auto w-1/2" />
        </SidebarGroupLabel>
        <SidebarGroupLabel class="py-8">
          <div class="font-bold text-lg">Hi, {{ auth.name }}</div>
        </SidebarGroupLabel>

        <!-- 🌐 Language Switcher -->
        <SidebarGroupLabel class="pb-4 px-4">
          <LanguageSwitcher />
        </SidebarGroupLabel>

        <SidebarGroupContent>
          <SidebarMenu>
              <SidebarMenuItem v-for="item in items" :key="item.title">
                <SidebarMenuButton asChild>
                  <SidebarMenuButton @click="handleClick(item)">
                    <component :is="item.icon" />
                    <span>{{ item.title }}</span>
                  </SidebarMenuButton>
                </SidebarMenuButton>
              </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </SidebarContent>
  </Sidebar>
</template>