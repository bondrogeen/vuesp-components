<template>
  <Teleport to="body">
    <div class="pointer-events-none fixed right-4 top-20 z-[100] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2">
      <TransitionGroup
        tag="div"
        class="flex flex-col gap-2"
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="translate-x-4 opacity-0"
        enter-to-class="translate-x-0 opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="translate-x-0 opacity-100"
        leave-to-class="translate-x-4 opacity-0"
        move-class="transition duration-150 ease"
      >
        <VToast
          v-for="toast in toasts"
          :key="toast.id"
          :variant="toast.variant"
          :title="toast.title"
          :description="toast.description"
          :closable="toast.closable"
          @close="remove(toast.id)"
        >
          <template v-if="$slots.action" #action>
            <slot name="action" :toast="toast"></slot>
          </template>
        </VToast>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { useToast } from '@/components/ui/toast/useToast';
import VToast from '@/components/ui/toast/VToast.vue';

const { toasts, remove } = useToast();
</script>
