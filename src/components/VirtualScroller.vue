<script setup lang="ts">
import { ref, onMounted, computed, watch, nextTick } from 'vue';
import { useVirtualScroll } from '@/composables/useVirtualScroll';

interface Product {
    id: number;
    thumbnail: string;
    title: string;
    price: number;
    discountPercentage: number;
    category: string;
    brand: string;
    description: string;
    rating: number
}

const items = ref<Product[]>([]);
const searchTerm = ref('');
const itemHeight = 200;
const containerHeight = 600

const scrollContainerRef = ref<HTMLElement | null>(null);

const filteredItems = computed(() => {
    if (!searchTerm.value) {
        return items.value;
    }
    const lowerCaseSearch = searchTerm.value.toLowerCase();
    return items.value.filter(item => {
        return (
            (item.title && item.title.toLowerCase().includes(lowerCaseSearch)) ||
            (item.brand && item.brand.toLowerCase().includes(lowerCaseSearch)) ||
            (item.description && item.description.toLowerCase().includes(lowerCaseSearch))
        )
    });
})

//import logic useVirtualScroll
const {
    visibleItems,
    totalHeight,
    offsetStyle,
    handleScroll,
    resetScrollTop
} = useVirtualScroll({
    itemHeight: itemHeight,
    containerHeight: containerHeight,
    data: filteredItems
});

watch(filteredItems, async () => {
    resetScrollTop();
    await nextTick();
    if (scrollContainerRef.value) {
        scrollContainerRef.value.scrollTop = 0;
    }
}, { immediate: false })


onMounted(async () => {
    try {
        const response = await fetch('https://dummyjson.com/products?limit=100');
        if (!response.ok) throw new Error('no Network');
        const data = await response.json()

        const result: Product[] = new Array(10000).fill(null).map((_, index) => {
            const originalProduct = data.products[index % 100];
            return {
                ...originalProduct,
                id: index,
            };
        });

        items.value = result;

    } catch (error) {
        console.error("failed to receive product", error);
    }
});

const getRatingStars = (rating: number) => {
    const roundedRating = Math.round(rating * 2) / 2;
    const fullStars = Math.floor(roundedRating);
    const hasHalfStar = roundedRating % 1 !== 0;
    let stars = '';

    for (let i = 0; i < fullStars; i++) {
        stars += '★';
    }
    if (hasHalfStar) {
        stars += '☆';
    }
    return stars;
};

const calculateDiscountedPrice = (price: number, discountPercentage: number) => {
    return (price * (1 - discountPercentage / 100)).toFixed(2);
}
</script>

<template>
    <div class="main-div">

        <div class="search-container">
            <input v-model="searchTerm" placeholder="Search-container" class="search-input" type="text" />
        </div>

        <div class="virtual-scroll-container" :style="{ height: `${containerHeight}px` }" @scroll="handleScroll"
            ref="scrollContainerRef">
            <div class="scroll-wrapper" :style="[{ height: `${totalHeight}px` }, offsetStyle]">

                <div v-if="visibleItems.length === 0 && items.length > 0 && searchTerm" class="no-results"
                    style="padding: 20px; text-align: center; color: #999;">
                    Ничего не найдено по "{{ searchTerm }}"
                </div>

                <div v-for="item in visibleItems" :key="item.id" class="list-item">
                    <div class="item-image-wrapper">
                        <img :src="item.thumbnail" :alt="item.title" class="item-thumbnail" />
                    </div>

                    <div class="item-details-content">
                        <div class="item-header">
                            <div class="item-title">{{ item.title || 'N/A' }} - 400 gm</div>
                            <div class="item-description">{{ item.description ? item.description.substring(0, 70) +
                                '...' : 'Product details...' }}</div>
                        </div>

                        <div class="item-middle-row">
                            <span class="discount-badge"> Discount {{ item.discountPercentage.toFixed(2) }} %</span>
                            <span class="brand-name">{{ item.brand || 'Unknown' }}</span>
                        </div>

                        <div class="item-bottom-row">
                            <div class="price-rating-group">
                                <span class="item-price">${{ calculateDiscountedPrice(item.price,
                                    item.discountPercentage) }}</span>

                                <span class="rating-stars" title="Rating">{{ getRatingStars(item.rating) }}</span>
                                <span class="item-rating-value">{{ item.rating.toFixed(2) }}</span>
                                <span class="category-tag">{{ item.category }}</span>

                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.main-div {
    background-color: #e0f2f1;
    padding: 40px 0;
}

.search-container {
    margin-bottom: 20px;
    width: 600px;
    margin-left: auto;
    margin-right: auto;
    background-color: white;
    padding: 5px;
    border-radius: 8px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1)
}

.search-input {
    width: 100%;
    padding: 10px;
    font-size: 1rem;
    box-sizing: border-box;
    border: none;
    outline: none
}

.virtual-scroll-container {
    overflow-y: auto;
    border: none;
    width: 600px;
    margin: 20px auto;
    background-color: #fff;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.scroll-wrapper {
    box-sizing: border-box;
    position: relative;
}

.list-item {
    height: v-bind('itemHeight + "px"');
    display: flex;
    align-items: stretch;
    padding: 10px;
    border-bottom: 1px solid #eee;
    background-color: white;
    box-sizing: border-box;
    overflow: hidden
}

.item-image-wrapper {
    flex-shrink: 0;
    width: 180px;
    margin-right: 15px;
    overflow: hidden;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #f7f7f7;
}

.item-thumbnail {
    width: 100%;
    height: 100%;
    object-fit: contain;
}

.item-details-content {
    flex-grow: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 5px 0;
}

.item-header {
    flex-shrink: 0;
    margin-bottom: 10px;
}

.item-title {
    font-weight: 700;
    font-size: 1.1rem;
    color: #333;
    white-space: normal;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
}

.item-description {
    font-size: 0.85rem;
    color: #666;
    margin-top: 5px;
    white-space: normal;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical
}

.item-middle-row {
    display: flex;
    align-items: center;
    margin-bottom: 10px;
}

.discount-badge {
    color: #e53935;
    font-weight: bold;
    font-size: 0.9rem;
    margin-right: 15px;
}

.brand-name {
    color: #00796b;
    font-size: 0.9rem;
    font-weight: 600;
}

.item-bottom-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-shrink: 0;
}

.price-rating-group {
    display: flex;
    align-items: center;
    gap: 8px;
}

.item-price {
    font-size: 1.2rem;
    font-weight: bold;
    color: #43a047;
}

.rating-stars {
    color: #ffb300;
    font-size: 1rem;
    letter-spacing: 2px
}

.item-rating-value {
    font-size: 0.8rem;
    color: #666
}

.category-tag {
    background-color: #43a047;
    color: white;
    padding: 3px 8px;
    border-radius: 4px;
    font-size: 0.75rem;
    font-weight: 500;
    text-transform: lowercase;
}
</style>