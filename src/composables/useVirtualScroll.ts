import { ref, computed, type Ref } from 'vue';

interface VirtualScrollOptions<T> {
  itemHeight: number;
  containerHeight: number;
  data: Ref<T[]>; 
}

export function useVirtualScroll<T>(options: VirtualScrollOptions<T>) {
  const { itemHeight, containerHeight, data } = options;

  const scrollTop = ref(0);
  
  const totalItems = computed(() => data.value.length) ; 
  
  const totalHeight = computed(() => totalItems.value * itemHeight);
  
  const visibleCount = computed(() => Math.ceil(containerHeight / itemHeight) + 2);

  const startIndex = computed(() => 
    Math.floor(scrollTop.value / itemHeight)
  ) ;

  const endIndex = computed(() => 
    Math.min(startIndex.value + visibleCount.value, totalItems.value)
  );

  const visibleItems = computed(() => 
    data.value.slice(startIndex.value, endIndex.value)
  )

  const offsetStyle = computed(() => ({
    paddingTop: `${startIndex.value * itemHeight}px`,
    paddingBottom: `${(totalItems.value - endIndex.value) * itemHeight}px`,
  }));

  const handleScroll = (event: Event) => {
    scrollTop.value = (event.target as HTMLElement).scrollTop;
  };
  
  
  const resetScrollTop = () => {
      scrollTop.value = 0;
  }

  return {
    visibleItems,
    totalHeight, 
    offsetStyle,
    handleScroll,
    resetScrollTop, 
  };
}