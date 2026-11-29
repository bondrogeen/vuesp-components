<template>
  <Teleport to="body">
    <div
      class="pointer-events-none fixed inset-x-0 top-0 z-50 flex flex-col items-center gap-2 p-4 sm:inset-x-auto sm:right-4 sm:bottom-4 sm:top-auto sm:items-end"
    >
      <TransitionGroup
        tag="div"
        class="flex w-full max-w-sm flex-col gap-2"
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="translate-y-2 opacity-0 sm:translate-y-0 sm:translate-x-2"
        enter-to-class="translate-y-0 opacity-100 sm:translate-x-0"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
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
