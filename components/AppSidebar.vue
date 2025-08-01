<script setup lang="ts">
import { 
  Settings, LogOut, LayoutDashboardIcon, FileInput, FileOutput, Reply, FileStack, Archive, FileCog,
  FileChartColumn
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
const auth = useAuthStore()
const router = useRouter()

// Menu items.
const items = [
  {
    title: "Dashboard",
    url: "#",
    icon: LayoutDashboardIcon,
  },
  {
    title: "Setting",
    url: "#",
    icon: Settings,
  },
  {
    title: "Template Naskah",
    url: "#",
    icon: FileStack,
  },
  {
    title: "Naskah Masuk",
    url: "#",
    icon: FileInput,
  },
  {
    title: "Naskah Keluar",
    url: "#",
    icon: FileOutput,
  },
  {
    title: "Disposisi",
    url: "#",
    icon: Reply,
  },
  {
    title: "Arsip",
    url: "#",
    icon: Archive,
  },
  {
    title: "Audit Trail",
    url: "#",
    icon: FileCog,
  },
  {
    title: "Laporan",
    url: "#",
    icon: FileChartColumn,
  },
  {
    title: "Logout",
    url: "#",
    icon: LogOut,
  },
];

const handleClick = (item: typeof items[number], event: Event) => {
  if (item.title === "Logout") {
    event.preventDefault()
    auth.logout()
    router.push(item.url)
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
        <SidebarGroupContent>
          <SidebarMenu>
              <SidebarMenuItem v-for="item in items" :key="item.title">
                <SidebarMenuButton asChild>
                    <a 
                        :href="item.url"
                        @click="handleClick(item, $event)">
                      <component :is="item.icon" />
                      <span>{{item.title}}</span>
                    </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </SidebarContent>
  </Sidebar>
</template>