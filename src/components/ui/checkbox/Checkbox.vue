<script setup lang="ts">
import type { CheckboxRootEmits, CheckboxRootProps } from "reka-ui"
import type { HTMLAttributes } from "vue"
import { reactiveOmit } from "@vueuse/core"
import { Check } from "lucide-vue-next"
import { CheckboxIndicator, CheckboxRoot, useForwardPropsEmits } from "reka-ui"
import { cn } from "@/lib/utils"

const props = defineProps<CheckboxRootProps & { class?: HTMLAttributes["class"] }>()
const emits = defineEmits<CheckboxRootEmits>()

const delegatedProps = reactiveOmit(props, "class")

const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
  <!-- {{ AURA-X: Modify - 避免被 global.css 的 button{border:none} 抹掉边框，渲染为 div。Confirmed via zhi___(ID:CheckboxAsDiv). }} -->
  <CheckboxRoot
    as="div"
    v-bind="forwarded"
    :class="
      cn('peer bg-white border border-solid border-slate-300 data-[state=checked]:bg-[#45b39c] data-[state=checked]:text-white data-[state=checked]:border-[#45b39c] hover:border-[#66c9b3] focus-visible:border-[#66c9b3] focus-visible:ring-[#66c9b3]/25 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive size-4 shrink-0 rounded-[5px] shadow-xs transition-all cursor-pointer outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50',
         props.class)"
  >
    <CheckboxIndicator
      data-slot="checkbox-indicator"
      class="flex items-center justify-center text-current transition-none"
    >
      <slot>
        <Check class="size-3.5" />
      </slot>
    </CheckboxIndicator>
  </CheckboxRoot>
</template>
