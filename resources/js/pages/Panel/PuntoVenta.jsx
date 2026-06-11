import React, { useEffect, useMemo, useRef, useState } from 'react';
import Swal from 'sweetalert2';
import { FileText, ShoppingCart } from 'lucide-react';
import DraggableFloatingPanel from '../../components/common/DraggableFloatingPanel';
import ProductCatalog from '../../components/pointOfSale/ProductCatalog';
import SaleCart from '../../components/pointOfSale/SaleCart';
import SaleForm from '../../components/pointOfSale/SaleForm';
import { showSaleConfirmAlert } from '../../components/pointOfSale/saleConfirmAlert';
import { categoryService } from '../../services/categoryService';
import { pointOfSaleService } from '../../services/pointOfSaleService';
import { consumePointOfSaleDirty } from '../../services/productService';
import { calculateDiscount, calculateSaleTotal, calculateSubtotal } from '../../utils/calculateTotal';

const emptySaleData = {
    customerName: '',
    customerCI: '',
    customerPhone: '',
    paymentMethod: 'QR',
    discount: '',
    observation: '',
};

const errorMessage = (error, fallback) => {
    const errors = error.response?.data?.errors;

    if (errors) {
        return Object.values(errors).flat()[0] || fallback;
    }

    return error.response?.data?.message || fallback;
};

export default function PuntoVenta() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [cartItems, setCartItems] = useState([]);
    const [saleData, setSaleData] = useState(emptySaleData);
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [advancedFiltersOpen, setAdvancedFiltersOpen] = useState(false);
    const [advancedFilters, setAdvancedFilters] = useState({
        section: '',
        color: '',
        size: '',
        brand: '',
        material: '',
    });
    const [sort, setSort] = useState('relevance');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [panelsOpen, setPanelsOpen] = useState({
        cart: false,
        saleData: false,
    });
    const lastProductsRequestRef = useRef('');

    const loadProducts = async (force = false) => {
        const params = {
            search: debouncedSearch,
            category_id: categoryFilter,
        };
        const requestKey = JSON.stringify(params);

        if (!force && lastProductsRequestRef.current === requestKey) {
            return;
        }

        lastProductsRequestRef.current = requestKey;

        try {
            setLoading(true);
            const response = await pointOfSaleService.products(params, force);

            setProducts(response.data ?? []);
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'No se pudieron cargar productos',
                text: errorMessage(error, 'Intenta nuevamente.'),
                confirmButtonColor: '#007979',
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        categoryService.list()
            .then(setCategories)
            .catch(() => setCategories([]));
    }, []);

    useEffect(() => {
        const timeoutId = window.setTimeout(() => setDebouncedSearch(search), 350);

        return () => window.clearTimeout(timeoutId);
    }, [search]);

    useEffect(() => {
        loadProducts(consumePointOfSaleDirty());
    }, [debouncedSearch, categoryFilter]);

    useEffect(() => {
        const openCart = () => setPanelsOpen((current) => ({ ...current, cart: true }));
        const openSaleData = () => setPanelsOpen((current) => ({ ...current, saleData: true }));

        window.addEventListener('point-of-sale:open-cart', openCart);
        window.addEventListener('point-of-sale:open-sale-data', openSaleData);

        return () => {
            window.removeEventListener('point-of-sale:open-cart', openCart);
            window.removeEventListener('point-of-sale:open-sale-data', openSaleData);
        };
    }, []);

    const advancedFilterOptions = useMemo(() => {
        const unique = (key) => [...new Set(products.map((product) => product[key]).filter(Boolean))]
            .sort((a, b) => String(a).localeCompare(String(b)));

        return {
            sections: unique('section'),
            colors: unique('color'),
            sizes: unique('variant_value'),
            brands: unique('brand'),
            materials: unique('material'),
        };
    }, [products]);

    const filteredProducts = useMemo(() => products.filter((product) => (
        (!advancedFilters.section || product.section === advancedFilters.section)
        && (!advancedFilters.color || product.color === advancedFilters.color)
        && (!advancedFilters.size || product.variant_value === advancedFilters.size)
        && (!advancedFilters.brand || product.brand === advancedFilters.brand)
        && (!advancedFilters.material || product.material === advancedFilters.material)
    )), [products, advancedFilters]);

    const sortedProducts = useMemo(() => {
        const list = [...filteredProducts];

        if (sort === 'name') {
            return list.sort((a, b) => String(a.product).localeCompare(String(b.product)));
        }

        if (sort === 'price_asc') {
            return list.sort((a, b) => Number(a.sale_price) - Number(b.sale_price));
        }

        if (sort === 'price_desc') {
            return list.sort((a, b) => Number(b.sale_price) - Number(a.sale_price));
        }

        return list;
    }, [filteredProducts, sort]);

    const subtotal = useMemo(() => calculateSubtotal(cartItems), [cartItems]);
    const discount = calculateDiscount(saleData.discount, subtotal);
    const total = calculateSaleTotal(subtotal, discount);

    const handleAddToCart = (product) => {
        if (product.stock_actual <= 0) {
            return;
        }

        setCartItems((currentItems) => {
            const existing = currentItems.find((item) => item.id === product.id);

            if (!existing) {
                return [...currentItems, { ...product, quantity: 1 }];
            }

            return currentItems.map((item) => (
                item.id === product.id
                    ? { ...item, quantity: Math.min(item.quantity + 1, item.stock_actual) }
                    : item
            ));
        });

        // Open cart panel automatically when adding a product
        setPanelsOpen((current) => ({ ...current, cart: true }));
    };

    const handleQuantityChange = (id, quantity) => {
        setCartItems((currentItems) => currentItems
            .map((item) => (
                item.id === id
                    ? { ...item, quantity: Math.min(Math.max(quantity, 1), item.stock_actual) }
                    : item
            )));
    };

    const clearFilters = () => {
        setSearch('');
        setCategoryFilter('');
        setAdvancedFilters({ section: '', color: '', size: '', brand: '', material: '' });
    };

    const resetSale = () => {
        setCartItems([]);
        setSaleData(emptySaleData);
    };

    const handleConfirmSale = async () => {
        if (cartItems.length === 0) {
            return;
        }

        const result = await showSaleConfirmAlert({
            items: cartItems,
            saleData,
            subtotal,
            discount,
            total,
        });

        if (!result.isConfirmed) {
            return;
        }

        setSubmitting(true);

        try {
            await pointOfSaleService.confirmSale({
                customer_name: saleData.customerName,
                customer_ci: saleData.customerCI,
                customer_phone: saleData.customerPhone,
                payment_method: saleData.paymentMethod,
                discount,
                observation: saleData.observation,
                items: cartItems.map((item) => ({
                    product_variant_id: item.id,
                    quantity: item.quantity,
                    unit_price: Number(item.sale_price),
                })),
            });

            resetSale();
            await loadProducts(true);

            Swal.fire({
                icon: 'success',
                title: 'Venta confirmada',
                text: 'La venta fue registrada y el stock fue descontado correctamente.',
                confirmButtonText: 'Aceptar',
                confirmButtonColor: '#16A34A',
            });
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'No se pudo confirmar la venta',
                text: errorMessage(error, 'Revisa el carrito e intenta nuevamente.'),
                confirmButtonColor: '#007979',
            });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="text-[#0F1F3D]">
            <ProductCatalog
                products={sortedProducts}
                categories={categories}
                search={search}
                categoryFilter={categoryFilter}
                advancedFiltersOpen={advancedFiltersOpen}
                advancedFilters={advancedFilters}
                advancedFilterOptions={advancedFilterOptions}
                sort={sort}
                loading={loading}
                onSearchChange={setSearch}
                onCategoryChange={setCategoryFilter}
                onToggleFilters={() => setAdvancedFiltersOpen((open) => !open)}
                onAdvancedFilterChange={(field, value) => setAdvancedFilters((current) => ({ ...current, [field]: value }))}
                onSortChange={setSort}
                onAddToCart={handleAddToCart}
                onClearFilters={clearFilters}
            />

            {panelsOpen.cart && (
                <DraggableFloatingPanel
                    title="Carrito de venta"
                    icon={ShoppingCart}
                    showTitle={false}
                    initialPosition={{ x: 0, y: 80 }}
                    width={420}
                    onClose={() => setPanelsOpen((current) => ({ ...current, cart: false }))}
                >
                    <SaleCart
                        items={cartItems}
                        subtotal={subtotal}
                        discount={discount}
                        total={total}
                        onQuantityChange={handleQuantityChange}
                        onRemove={(id) => setCartItems((items) => items.filter((item) => item.id !== id))}
                        onClear={() => setCartItems([])}
                        onCheckout={() => setPanelsOpen((current) => ({ ...current, saleData: true }))}
                    />
                </DraggableFloatingPanel>
            )}

            {panelsOpen.saleData && (
                <DraggableFloatingPanel
                    title="Datos de la venta"
                    icon={FileText}
                    initialPosition={{ x: 0, y: 130 }}
                    width={360}
                    onClose={() => setPanelsOpen((current) => ({ ...current, saleData: false }))}
                >
                    <SaleForm
                        saleData={saleData}
                        cartEmpty={cartItems.length === 0}
                        submitting={submitting}
                        onChange={(field, value) => setSaleData((current) => ({ ...current, [field]: value }))}
                        onConfirm={handleConfirmSale}
                        onCancel={resetSale}
                    />
                </DraggableFloatingPanel>
            )}
        </div>
    );
}
